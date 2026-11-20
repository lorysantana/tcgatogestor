import { MODALIDADE_LIST } from '@tcgato/shared';
import { sql } from 'drizzle-orm';
import { boolean, date, index, integer, pgEnum, pgSequence, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

/*
 * Modelo do banco. Espelha os tipos de `@tcgato/shared` (Sale, Ship, Buy, Account).
 * Valores em centavos inteiros; datas dos lançamentos como `date` (dia da loja, sem hora).
 */

const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();

/** Contas autorizadas (RN01). Só quem está aqui e ativo consegue entrar. */
export const users = pgTable('users', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  /** Cor de fundo do avatar. */
  avatarBg: text('avatar_bg').notNull(),
  active: boolean('active').notNull().default(true),
  createdAt: createdAt(),
});

/** Sessões de login. O id é o hash SHA-256 do token do cookie; o token em si nunca é gravado. */
export const sessions = pgTable(
  'sessions',
  {
    id: text('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: createdAt(),
    /** Última renovação da validade (renovação deslizante). */
    renewedAt: timestamp('renewed_at', { withTimezone: true }).notNull().defaultNow(),
    userAgent: text('user_agent'),
  },
  (t) => [index('sessions_user_idx').on(t.userId)],
);

/**
 * Uma sequência para os três tipos de lançamento: o id cresce na ordem em que tudo foi lançado,
 * e as telas usam isso para mostrar "o último lançado primeiro" no mesmo dia.
 */
export const ledgerId = pgSequence('ledger_id_seq');

const ledgerColumns = () => ({
  id: integer('id')
    .primaryKey()
    .default(sql`nextval('ledger_id_seq')`),
  date: date('date', { mode: 'string' }).notNull(),
  createdBy: integer('created_by')
    .notNull()
    .references(() => users.id),
  createdAt: createdAt(),
  /** Exclusão lógica: some das telas, mas fica registrado quem excluiu e quando. */
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
  deletedBy: integer('deleted_by').references(() => users.id),
});

const itemColumns = () => ({
  ...ledgerColumns(),
  product: text('product').notNull(),
  qty: integer('qty').notNull(),
  totalCents: integer('total_cents').notNull(),
  obs: text('obs').notNull().default(''),
});

/** Vendas físicas no balcão (RN02). */
export const sales = pgTable('sales', itemColumns(), (t) => [index('sales_date_idx').on(t.date)]);

export const modalidade = pgEnum('modalidade', MODALIDADE_LIST);

/** Despachos nos Correios: modalidade e valor pago (RN06). */
export const ships = pgTable(
  'ships',
  {
    ...ledgerColumns(),
    modality: modalidade('modality').notNull(),
    costCents: integer('cost_cents').notNull(),
  },
  (t) => [index('ships_date_idx').on(t.date)],
);

/** Compras de cartas: o novo tipo de gasto pedido no feedback do protótipo. */
export const buys = pgTable('buys', itemColumns(), (t) => [index('buys_date_idx').on(t.date)]);
