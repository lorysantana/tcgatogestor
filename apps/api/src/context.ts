import { STORE_TIME_ZONE, todayIn } from '@tcgato/shared';
import type { Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { createMiddleware } from 'hono/factory';
import { SESSION_COOKIE, SESSION_MAX_AGE, type User, validateSession } from './auth/session.ts';
import type { OAuthProvider } from './auth/google.ts';
import type { Db } from './db/client.ts';
import type { Config } from './env.ts';
import { errorBody } from './http.ts';

/** Dependências do app, injetadas para que os testes usem banco em memória, relógio fixo e Google falso. */
export interface Deps {
  db: Db;
  config: Config;
  /** null quando GOOGLE_CLIENT_ID/SECRET não estão configurados (dev só com login de desenvolvimento). */
  oauth: OAuthProvider | null;
  now: () => Date;
}

export type AppEnv = { Variables: { user: User } };

/** Dia atual da loja (America/Sao_Paulo), que vale para RN04 e para o "Hoje" das telas. */
export const storeToday = (deps: Deps) => todayIn(STORE_TIME_ZONE, deps.now());

const secure = (deps: Deps) => deps.config.APP_URL.startsWith('https://');

export function setSessionCookie(c: Context, deps: Deps, token: string) {
  setCookie(c, SESSION_COOKIE, token, { httpOnly: true, secure: secure(deps), sameSite: 'Lax', path: '/', maxAge: SESSION_MAX_AGE });
}

export const clearSessionCookie = (c: Context) => deleteCookie(c, SESSION_COOKIE, { path: '/' });

/** Exige sessão válida; põe o usuário em `c.var.user` e renova o cookie quando a validade é estendida. */
export const requireUser = (deps: Deps) =>
  createMiddleware<AppEnv>(async (c, next) => {
    const token = getCookie(c, SESSION_COOKIE);
    const result = token ? await validateSession(deps.db, token, deps.now()) : null;
    if (!result) {
      if (token) clearSessionCookie(c);
      return c.json(errorBody('unauthenticated', 'Entre com sua conta para continuar'), 401);
    }
    if (result.renewed && token) setSessionCookie(c, deps, token);
    c.set('user', result.user);
    await next();
  });
