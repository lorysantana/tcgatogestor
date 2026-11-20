import { createApp } from './app.ts';
import type { OAuthProvider } from './auth/google.ts';
import { openDatabase } from './db/client.ts';
import { loadSampleData } from './db/sample.ts';
import { loadConfig } from './env.ts';

/*
 * Ambiente de teste: PGlite em memória, relógio controlável e um "Google" falso que devolve
 * o e-mail escolhido pelo teste. As requisições passam pelo app inteiro (`app.request`).
 */

export const APP_URL = 'https://tcgato.test';
export const ORIGIN = { Origin: APP_URL };

/** Resposta de teste: `json()` sem tipo, para os testes compararem o corpo livremente. */
// oxlint-disable-next-line typescript/no-explicit-any
export type TestResponse = Omit<Response, 'json'> & { json(): Promise<any> };

export interface FakeGoogle extends OAuthProvider {
  /** Conta que o "Google" devolve no próximo callback. */
  next: { email: string; emailVerified: boolean };
}

export function fakeGoogle(): FakeGoogle {
  const g: FakeGoogle = {
    next: { email: 'beatriz@tcgato.com.br', emailVerified: true },
    authorizationUrl: (state, _verifier, hint) => new URL(`https://accounts.google.test/auth?state=${state}${hint ? `&login_hint=${hint}` : ''}`),
    exchange: async (code) => {
      if (code !== 'ok') throw new Error('código inválido');
      return g.next;
    },
  };
  return g;
}

export async function setup(opts: { now?: string; env?: 'development' | 'production'; sample?: boolean; google?: boolean } = {}) {
  const database = await openDatabase('memory://');
  await database.migrate();
  if (opts.sample !== false) await loadSampleData(database.db);
  const clock = { now: new Date(opts.now ?? '2026-11-11T15:00:00Z') };
  const config = loadConfig({
    NODE_ENV: opts.env ?? 'development',
    APP_URL,
    DATABASE_URL: opts.env === 'production' ? 'postgresql://x' : 'memory://',
    GOOGLE_CLIENT_ID: 'id',
    GOOGLE_CLIENT_SECRET: 'secret',
  });
  const google = fakeGoogle();
  const app = createApp({ db: database.db, config, oauth: opts.google === false ? null : google, now: () => clock.now });

  /** Cookie de sessão atual do "navegador" do teste. */
  let cookie = '';
  async function request(path: string, init: RequestInit = {}): Promise<TestResponse> {
    const headers = new Headers(init.headers);
    if (cookie) headers.set('Cookie', [headers.get('Cookie'), cookie].filter(Boolean).join('; '));
    const res: TestResponse = await app.request(path, { ...init, headers });
    const set = res.headers.get('set-cookie');
    const session = set?.match(/tcgato_session=([^;]*)/);
    if (session) cookie = session[1] ? `tcgato_session=${session[1]}` : '';
    return res;
  }
  const json = (path: string, method: string, body: unknown) =>
    request(path, { method, headers: { 'Content-Type': 'application/json', ...ORIGIN }, body: JSON.stringify(body) });

  /** Login completo pelo fluxo do Google (falso), como o navegador faria. */
  async function loginWithGoogle(email = 'beatriz@tcgato.com.br', emailVerified = true) {
    google.next = { email, emailVerified };
    const start = await app.request('/api/auth/google');
    const cookies = start.headers.getSetCookie().map((c) => c.split(';')[0]);
    const state = new URL(start.headers.get('location')!).searchParams.get('state');
    return request(`/api/auth/google/callback?code=ok&state=${state}`, { headers: { Cookie: cookies.join('; ') } });
  }

  return {
    app,
    db: database.db,
    clock,
    google,
    request,
    json,
    loginWithGoogle,
    get cookie() {
      return cookie;
    },
    set cookie(v: string) {
      cookie = v;
    },
    close: () => database.close(),
  };
}
