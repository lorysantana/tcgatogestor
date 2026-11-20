import { type Account, type Buy, daysInMonth, type Ledger, monthOf, type Sale, type Session, type Ship } from '@tcgato/shared';
import { FUTURE_DATE_MESSAGE, newBuySchema, newSaleSchema, newShipSchema, notInFuture, yearMonthSchema } from '@tcgato/shared/schemas';
import { and, asc, between, desc, eq, isNull, max, min, sql } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import type { User } from '../auth/session.ts';
import { type AppEnv, type Deps, requireUser, storeToday } from '../context.ts';
import { buys, sales, ships, users } from '../db/schema.ts';
import { fail, validate } from '../http.ts';

const toAccount = (u: User): Account => ({ name: u.name, email: u.email, bg: u.avatarBg });

/** Colunas no formato dos tipos do frontend (`Sale`, `Buy`, `Ship`), com o nome de quem registrou. */
const itemFields = (t: typeof sales | typeof buys) => ({
  id: t.id,
  date: t.date,
  product: t.product,
  qty: t.qty,
  total: t.totalCents,
  obs: t.obs,
  createdBy: users.name,
});
const shipFields = { id: ships.id, date: ships.date, mod: ships.modality, cost: ships.costCents, createdBy: users.name };

const TABLES = { sales, ships, buys } as const;
type Kind = keyof typeof TABLES;

export function ledgerRoutes(deps: Deps) {
  const { db } = deps;
  const app = new Hono<AppEnv>();
  /** Todas as rotas daqui exigem sessão (aplicado rota a rota para não alcançar as rotas públicas de login). */
  const auth = requireUser(deps);

  /** Mês do lançamento mais antigo, ou o mês atual com o banco vazio. */
  async function firstMonth(today: string): Promise<string> {
    const firsts = await Promise.all(
      Object.values(TABLES).map((t) =>
        db
          .select({ d: min(t.date) })
          .from(t)
          .where(isNull(t.deletedAt))
          .then((r) => r[0]?.d),
      ),
    );
    const dates = firsts.filter((d): d is string => !!d);
    return monthOf(dates.length ? dates.sort()[0] : today);
  }

  /** Quem está logado, o dia atual e o primeiro mês (substituem as constantes do mock). */
  app.get('/session', auth, async (c) => {
    const today = storeToday(deps);
    const session: Session = { account: toAccount(c.var.user), today, firstMonth: await firstMonth(today) };
    return c.json(session);
  });

  /** Contas autorizadas, para "Trocar conta". Só para quem já está logado. */
  app.get('/accounts', auth, async (c) => {
    const rows = await db.select().from(users).where(eq(users.active, true)).orderBy(asc(users.id));
    return c.json(rows.map(toAccount));
  });

  /** Lançamentos de um mês (RN07), na ordem em que foram lançados. */
  app.get('/ledger', auth, validate('query', z.object({ month: yearMonthSchema })), async (c) => {
    const { month } = c.req.valid('query');
    const range = [`${month}-01`, `${month}-${String(daysInMonth(month)).padStart(2, '0')}`] as const;
    const live = (t: typeof sales | typeof ships | typeof buys) => and(isNull(t.deletedAt), between(t.date, ...range));
    const [s, sh, b] = await Promise.all([
      db.select(itemFields(sales)).from(sales).innerJoin(users, eq(users.id, sales.createdBy)).where(live(sales)).orderBy(asc(sales.id)),
      db.select(shipFields).from(ships).innerJoin(users, eq(users.id, ships.createdBy)).where(live(ships)).orderBy(asc(ships.id)),
      db.select(itemFields(buys)).from(buys).innerJoin(users, eq(users.id, buys.createdBy)).where(live(buys)).orderBy(asc(buys.id)),
    ]);
    const ledger: Ledger = { sales: s, ships: sh, buys: b };
    return c.json(ledger);
  });

  /** Últimos produtos vendidos, sem repetir (sugestões da nova venda). */
  app.get('/products/recent', auth, validate('query', z.object({ limit: z.coerce.number().int().min(1).max(20).default(6) })), async (c) => {
    const rows = await db
      .select({ product: sales.product, last: max(sales.id) })
      .from(sales)
      .where(isNull(sales.deletedAt))
      .groupBy(sales.product)
      .orderBy(desc(max(sales.id)))
      .limit(c.req.valid('query').limit);
    return c.json(rows.map((r) => r.product));
  });

  /** RN04: o dia pode ser trocado para lançar depois, mas não para o futuro. */
  const checkDate = (date: string) => {
    if (!notInFuture(storeToday(deps))({ date })) fail(400, 'future_date', FUTURE_DATE_MESSAGE);
  };

  app.post('/sales', auth, validate('json', newSaleSchema), async (c) => {
    const input = c.req.valid('json');
    checkDate(input.date);
    const [row] = await db
      .insert(sales)
      .values({ date: input.date, product: input.product, qty: input.qty, totalCents: input.total, obs: input.obs, createdBy: c.var.user.id })
      .returning({ id: sales.id });
    const sale: Sale = { ...input, id: row.id, createdBy: c.var.user.name };
    return c.json(sale, 201);
  });

  app.post('/buys', auth, validate('json', newBuySchema), async (c) => {
    const input = c.req.valid('json');
    checkDate(input.date);
    const [row] = await db
      .insert(buys)
      .values({ date: input.date, product: input.product, qty: input.qty, totalCents: input.total, obs: input.obs, createdBy: c.var.user.id })
      .returning({ id: buys.id });
    const buy: Buy = { ...input, id: row.id, createdBy: c.var.user.name };
    return c.json(buy, 201);
  });

  app.post('/ships', auth, validate('json', newShipSchema), async (c) => {
    const input = c.req.valid('json');
    checkDate(input.date);
    const [row] = await db.insert(ships).values({ date: input.date, modality: input.mod, costCents: input.cost, createdBy: c.var.user.id }).returning({ id: ships.id });
    const ship: Ship = { ...input, id: row.id, createdBy: c.var.user.name };
    return c.json(ship, 201);
  });

  /** Exclusão lógica: some das telas e dos relatórios, mas fica registrado quem excluiu. */
  app.delete('/:kind{sales|ships|buys}/:id{[0-9]+}', auth, async (c) => {
    const t = TABLES[c.req.param('kind') as Kind];
    const id = Number(c.req.param('id'));
    const done = await db
      .update(t)
      .set({ deletedAt: sql`now()`, deletedBy: c.var.user.id })
      .where(and(eq(t.id, id), isNull(t.deletedAt)))
      .returning({ id: t.id });
    if (!done.length) return fail(404, 'not_found', 'Lançamento não encontrado');
    return c.body(null, 204);
  });

  return app;
}
