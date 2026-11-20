import { generateCodeVerifier, generateState } from 'arctic';
import { asc, eq } from 'drizzle-orm';
import { type Context, Hono } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { z } from 'zod';
import { createSession, deleteSession, findActiveUser, SESSION_COOKIE } from '../auth/session.ts';
import { clearSessionCookie, type Deps, setSessionCookie } from '../context.ts';
import { users } from '../db/schema.ts';
import { isDev } from '../env.ts';
import { fail, validate } from '../http.ts';

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (ch) => ESCAPES[ch]);

const STATE_COOKIE = 'tcgato_oauth_state';
const VERIFIER_COOKIE = 'tcgato_oauth_verifier';
/** Cookies do fluxo OAuth: válidos por 10 min e só nas rotas de login. */
const OAUTH_COOKIE_PATH = '/api/auth';

/** Para onde o callback manda o navegador. A tela de login lê `?erro=`. */
const LOGIN_ERROR = (deps: Deps, code: string) => new URL(`/entrar?erro=${code}`, deps.config.APP_URL).toString();

export function authRoutes(deps: Deps) {
  const app = new Hono();

  /**
   * Dev local sem GOOGLE_CLIENT_ID: faz o papel do seletor do Google. Com `hint` (ou "Trocar conta"),
   * entra direto nessa conta; sem, lista as contas cadastradas. Nunca existe em produção.
   */
  async function devGoogle(c: Context, hint: string | undefined) {
    if (hint) {
      const user = await findActiveUser(deps.db, hint);
      if (!user) return c.redirect(LOGIN_ERROR(deps, 'nao-autorizado'));
      const previous = getCookie(c, SESSION_COOKIE);
      if (previous) await deleteSession(deps.db, previous);
      setSessionCookie(c, deps, await createSession(deps.db, user.id, c.req.header('user-agent'), deps.now()));
      return c.redirect(new URL('/', deps.config.APP_URL).toString());
    }
    const list = await deps.db.select().from(users).where(eq(users.active, true)).orderBy(asc(users.id));
    const items = list.map((u) => `<li><a href="?hint=${encodeURIComponent(u.email)}">${escapeHtml(u.name)} &lt;${escapeHtml(u.email)}&gt;</a></li>`).join('');
    return c.html(
      `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Login de desenvolvimento</title>` +
        `<body style="font-family:system-ui;padding:24px"><h1>Login de desenvolvimento</h1>` +
        `<p>O Google não está configurado (GOOGLE_CLIENT_ID). Escolha uma conta cadastrada:</p><ul>${items || '<li>Nenhuma. Rode <code>npm run db:seed</code>.</li>'}</ul></body>`,
    );
  }
  const secure = deps.config.APP_URL.startsWith('https://');
  const oauthCookie = { httpOnly: true, secure, sameSite: 'Lax' as const, path: OAUTH_COOKIE_PATH, maxAge: 600 };

  /** Começa o login: redireciona para o seletor de contas do Google. */
  app.get('/google', validate('query', z.object({ hint: z.email().optional() })), async (c) => {
    if (!deps.oauth) {
      if (isDev(deps.config)) return devGoogle(c, c.req.valid('query').hint);
      return fail(503, 'google_not_configured', 'Login com Google não configurado neste ambiente');
    }
    const state = generateState();
    const verifier = generateCodeVerifier();
    setCookie(c, STATE_COOKIE, state, oauthCookie);
    setCookie(c, VERIFIER_COOKIE, verifier, oauthCookie);
    return c.redirect(deps.oauth.authorizationUrl(state, verifier, c.req.valid('query').hint).toString());
  });

  /** Volta do Google. Só abre sessão para e-mail verificado e autorizado (RN01). */
  app.get('/google/callback', async (c) => {
    const { code, state } = c.req.query();
    const savedState = getCookie(c, STATE_COOKIE);
    const verifier = getCookie(c, VERIFIER_COOKIE);
    deleteCookie(c, STATE_COOKIE, { path: OAUTH_COOKIE_PATH });
    deleteCookie(c, VERIFIER_COOKIE, { path: OAUTH_COOKIE_PATH });
    // Usuário cancelou no Google, link antigo ou adulterado: volta para o login sem detalhes.
    if (!deps.oauth || !code || !state || !savedState || !verifier || state !== savedState) return c.redirect(LOGIN_ERROR(deps, 'falha-no-login'));

    let identity: { email: string; emailVerified: boolean };
    try {
      identity = await deps.oauth.exchange(code, verifier);
    } catch {
      return c.redirect(LOGIN_ERROR(deps, 'falha-no-login'));
    }
    const user = identity.emailVerified ? await findActiveUser(deps.db, identity.email) : null;
    if (!user) return c.redirect(LOGIN_ERROR(deps, 'nao-autorizado'));

    // Trocar de conta: a sessão anterior deste navegador deixa de existir.
    const previous = getCookie(c, SESSION_COOKIE);
    if (previous) await deleteSession(deps.db, previous);
    const token = await createSession(deps.db, user.id, c.req.header('user-agent'), deps.now());
    setSessionCookie(c, deps, token);
    return c.redirect(new URL('/', deps.config.APP_URL).toString());
  });

  app.post('/logout', async (c) => {
    const token = getCookie(c, SESSION_COOKIE);
    if (token) await deleteSession(deps.db, token);
    clearSessionCookie(c);
    return c.body(null, 204);
  });

  /** Só fora de produção: entra como um usuário cadastrado sem passar pelo Google (dev local e testes). */
  if (isDev(deps.config)) {
    app.post('/dev-login', validate('json', z.object({ email: z.email() })), async (c) => {
      const user = await findActiveUser(deps.db, c.req.valid('json').email);
      if (!user) return fail(403, 'not_allowed', 'Esta conta não tem acesso ao TCGato Gestor');
      setSessionCookie(c, deps, await createSession(deps.db, user.id, c.req.header('user-agent'), deps.now()));
      return c.json({ name: user.name, email: user.email, bg: user.avatarBg });
    });
  }

  return app;
}
