import { createHash, randomBytes } from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import type { Db } from '../db/client.ts';
import { sessions, users } from '../db/schema.ts';

/*
 * Sessões próprias do TCGato Gestor. Depois do login com Google, não dependemos mais dos tokens
 * do Google: o navegador guarda um token aleatório num cookie HttpOnly e o banco guarda só o hash.
 */

export const SESSION_COOKIE = 'tcgato_session';
/** 400 dias: o maior prazo que o Chrome aceita num cookie. */
export const SESSION_DAYS = 400;
export const SESSION_MAX_AGE = SESSION_DAYS * 24 * 60 * 60;
/** Renovação deslizante: no máximo uma escrita por dia por sessão. */
const RENEW_AFTER_MS = 24 * 60 * 60 * 1000;

const expiry = (now: Date) => new Date(now.getTime() + SESSION_MAX_AGE * 1000);
const hash = (token: string) => createHash('sha256').update(token).digest('hex');

export type User = typeof users.$inferSelect;

/** Abre uma sessão e devolve o token que vai no cookie. */
export async function createSession(db: Db, userId: number, userAgent: string | undefined, now: Date): Promise<string> {
  const token = randomBytes(32).toString('base64url');
  await db.insert(sessions).values({ id: hash(token), userId, expiresAt: expiry(now), createdAt: now, renewedAt: now, userAgent: userAgent?.slice(0, 300) });
  return token;
}

/**
 * Confere o token do cookie. Devolve o usuário se a sessão existe, não venceu e o usuário continua
 * ativo (desativar alguém corta o acesso na hora). `renewed` indica que a validade foi estendida
 * e o cookie deve ser reenviado com o novo prazo.
 */
export async function validateSession(db: Db, token: string, now: Date): Promise<{ user: User; renewed: boolean } | null> {
  const id = hash(token);
  const [row] = await db
    .select({ session: sessions, user: users })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(eq(sessions.id, id))
    .limit(1);
  if (!row) return null;
  if (row.session.expiresAt <= now || !row.user.active) {
    await db.delete(sessions).where(eq(sessions.id, id));
    return null;
  }
  if (now.getTime() - row.session.renewedAt.getTime() < RENEW_AFTER_MS) return { user: row.user, renewed: false };
  await db.update(sessions).set({ expiresAt: expiry(now), renewedAt: now }).where(eq(sessions.id, id));
  return { user: row.user, renewed: true };
}

export async function deleteSession(db: Db, token: string): Promise<void> {
  await db.delete(sessions).where(eq(sessions.id, hash(token)));
}

/** Usuário autorizado (RN01) pelo e-mail, ou null. */
export async function findActiveUser(db: Db, email: string): Promise<User | null> {
  const [user] = await db
    .select()
    .from(users)
    .where(and(eq(users.email, email.trim().toLowerCase()), eq(users.active, true)))
    .limit(1);
  return user ?? null;
}
