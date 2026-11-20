import { SAMPLE_ACCOUNTS, sampleLedger } from '@tcgato/shared';
import { sql } from 'drizzle-orm';
import type { Db } from './client.ts';
import { buys, sales, ships, users } from './schema.ts';

/**
 * Carrega os dados fictícios do protótipo (out e nov de 2026, os mesmos do mock do frontend) e as
 * contas fictícias. Apaga os lançamentos existentes. Usado pelo `db:seed` (banco local) e pelos testes.
 */
export async function loadSampleData(db: Db) {
  await db.delete(sales);
  await db.delete(ships);
  await db.delete(buys);
  const accounts: number[] = [];
  for (const a of SAMPLE_ACCOUNTS) {
    const [row] = await db
      .insert(users)
      .values({ email: a.email, name: a.name, avatarBg: a.bg })
      .onConflictDoUpdate({ target: users.email, set: { name: a.name, avatarBg: a.bg, active: true } })
      .returning({ id: users.id });
    accounts.push(row.id);
  }
  // Os dados do protótipo não dizem quem registrou; alterna entre as contas.
  const by = (id: number) => accounts[id % accounts.length];

  const data = sampleLedger();
  // Mantém os ids do protótipo: a ordem "último lançado primeiro" depende deles.
  await db.insert(sales).values(data.sales.map((s) => ({ id: s.id, date: s.date, product: s.product, qty: s.qty, totalCents: s.total, obs: s.obs, createdBy: by(s.id) })));
  await db.insert(ships).values(data.ships.map((s) => ({ id: s.id, date: s.date, modality: s.mod, costCents: s.cost, createdBy: by(s.id) })));
  await db.insert(buys).values(data.buys.map((b) => ({ id: b.id, date: b.date, product: b.product, qty: b.qty, totalCents: b.total, obs: b.obs, createdBy: by(b.id) })));
  const maxId = Math.max(...[...data.sales, ...data.ships, ...data.buys].map((x) => x.id));
  await db.execute(sql`select setval('ledger_id_seq', ${maxId})`);
  return data;
}
