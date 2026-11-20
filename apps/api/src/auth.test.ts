import { eq } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import { sessions, users } from './db/schema.ts';
import { APP_URL, ORIGIN, setup } from './testing.ts';

type Env = Awaited<ReturnType<typeof setup>>;
let env: Env;
afterEach(() => env?.close());

const DAY = 24 * 60 * 60 * 1000;
const advance = (days: number) => (env.clock.now = new Date(env.clock.now.getTime() + days * DAY));

describe('login com Google (RN01)', () => {
  it('redireciona para o Google com state e PKCE, e sugere a conta pedida', async () => {
    env = await setup();
    const res = await env.app.request('/api/auth/google?hint=pedro@tcgato.com.br');
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toContain('login_hint=pedro@tcgato.com.br');
    const cookies = res.headers.getSetCookie().join('\n');
    expect(cookies).toMatch(/tcgato_oauth_state=.+HttpOnly/);
    expect(cookies).toMatch(/tcgato_oauth_verifier=.+HttpOnly/);
  });

  it('abre sessão para conta autorizada e manda para o Início', async () => {
    env = await setup();
    const res = await env.loginWithGoogle('Beatriz@TCGato.com.br');
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe(`${APP_URL}/`);
    const cookie = res.headers.get('set-cookie')!;
    expect(cookie).toContain('Max-Age=34560000');
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/Secure/);
    expect(cookie).toMatch(/SameSite=Lax/);

    const session = await env.request('/api/session');
    expect(await session.json()).toEqual({
      account: { name: 'Beatriz', email: 'beatriz@tcgato.com.br', bg: '#ffb9dc' },
      today: '2026-11-11',
      firstMonth: '2026-10',
    });
  });

  it('recusa conta fora da lista, sem abrir sessão', async () => {
    env = await setup();
    const res = await env.loginWithGoogle('alguem@gmail.com');
    expect(res.headers.get('location')).toBe(`${APP_URL}/entrar?erro=nao-autorizado`);
    expect(env.cookie).toBe('');
    expect((await env.request('/api/session')).status).toBe(401);
  });

  it('recusa e-mail não verificado pelo Google', async () => {
    env = await setup();
    const res = await env.loginWithGoogle('beatriz@tcgato.com.br', false);
    expect(res.headers.get('location')).toBe(`${APP_URL}/entrar?erro=nao-autorizado`);
  });

  it('recusa callback com state diferente (proteção contra CSRF no login)', async () => {
    env = await setup();
    await env.app.request('/api/auth/google');
    const res = await env.request('/api/auth/google/callback?code=ok&state=outro', { headers: { Cookie: 'tcgato_oauth_state=meu; tcgato_oauth_verifier=v' } });
    expect(res.headers.get('location')).toBe(`${APP_URL}/entrar?erro=falha-no-login`);
    expect(env.cookie).toBe('');
  });

  it('recusa conta desativada', async () => {
    env = await setup();
    await env.db.update(users).set({ active: false }).where(eq(users.email, 'pedro@tcgato.com.br'));
    const res = await env.loginWithGoogle('pedro@tcgato.com.br');
    expect(res.headers.get('location')).toBe(`${APP_URL}/entrar?erro=nao-autorizado`);
  });
});

describe('sessão lembrada', () => {
  it('guarda só o hash do token no banco', async () => {
    env = await setup();
    await env.loginWithGoogle();
    const token = env.cookie.split('=')[1];
    const rows = await env.db.select().from(sessions);
    expect(rows).toHaveLength(1);
    expect(rows[0].id).not.toBe(token);
    expect(rows[0].id).toMatch(/^[0-9a-f]{64}$/);
  });

  it('renova a validade por mais 400 dias a cada dia de uso', async () => {
    env = await setup();
    await env.loginWithGoogle();

    advance(0.5);
    const sameDay = await env.request('/api/session');
    expect(sameDay.headers.get('set-cookie')).toBeNull();

    advance(300);
    const later = await env.request('/api/session');
    expect(later.status).toBe(200);
    expect(later.headers.get('set-cookie')).toContain('Max-Age=34560000');
    const [row] = await env.db.select().from(sessions);
    expect(row.expiresAt.getTime()).toBe(env.clock.now.getTime() + 400 * DAY);

    // Mais 399 dias sem abrir: ainda dentro do prazo renovado.
    advance(399);
    expect((await env.request('/api/session')).status).toBe(200);
  });

  it('expira depois de 400 dias sem uso', async () => {
    env = await setup();
    await env.loginWithGoogle();
    advance(401);
    const res = await env.request('/api/session');
    expect(res.status).toBe(401);
    expect(await env.db.select().from(sessions)).toHaveLength(0);
  });

  it('corta o acesso na hora ao desativar o usuário', async () => {
    env = await setup();
    await env.loginWithGoogle();
    await env.db.update(users).set({ active: false }).where(eq(users.email, 'beatriz@tcgato.com.br'));
    expect((await env.request('/api/session')).status).toBe(401);
  });

  it('trocar de conta encerra a sessão anterior', async () => {
    env = await setup();
    await env.loginWithGoogle('beatriz@tcgato.com.br');
    await env.loginWithGoogle('pedro@tcgato.com.br');
    const rows = await env.db.select().from(sessions);
    expect(rows).toHaveLength(1);
    expect((await (await env.request('/api/session')).json()).account.name).toBe('Pedro');
  });

  it('sair apaga a sessão', async () => {
    env = await setup();
    await env.loginWithGoogle();
    const res = await env.request('/api/auth/logout', { method: 'POST', headers: ORIGIN });
    expect(res.status).toBe(204);
    expect(env.cookie).toBe('');
    expect(await env.db.select().from(sessions)).toHaveLength(0);
  });
});

describe('login de desenvolvimento', () => {
  it('existe fora de produção', async () => {
    env = await setup();
    const res = await env.json('/api/auth/dev-login', 'POST', { email: 'pedro@tcgato.com.br' });
    expect(res.status).toBe(200);
    expect((await (await env.request('/api/session')).json()).account.name).toBe('Pedro');
    expect((await env.json('/api/auth/dev-login', 'POST', { email: 'x@gmail.com' })).status).toBe(403);
  });

  it('sem Google configurado, mostra as contas e entra pela escolhida', async () => {
    env = await setup({ google: false });
    const page = await env.request('/api/auth/google');
    expect(page.headers.get('content-type')).toContain('text/html');
    expect(await page.text()).toContain('?hint=pedro%40tcgato.com.br');
    const res = await env.request('/api/auth/google?hint=pedro@tcgato.com.br');
    expect(res.headers.get('location')).toBe('https://tcgato.test/');
    expect((await (await env.request('/api/session')).json()).account.name).toBe('Pedro');
    expect((await env.request('/api/auth/google?hint=x@gmail.com')).headers.get('location')).toContain('erro=nao-autorizado');
  });

  it('não existe em produção', async () => {
    env = await setup({ env: 'production' });
    const res = await env.json('/api/auth/dev-login', 'POST', { email: 'pedro@tcgato.com.br' });
    expect(res.status).toBe(404);
  });
});
