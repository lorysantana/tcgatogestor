import { recentProducts, sampleLedger } from '@tcgato/shared';
import { afterEach, describe, expect, it } from 'vitest';
import { users } from './db/schema.ts';
import { setup } from './testing.ts';

type Env = Awaited<ReturnType<typeof setup>>;
let env: Env;
afterEach(() => env?.close());

async function loggedIn(opts?: Parameters<typeof setup>[0]) {
  env = await setup(opts);
  await env.json('/api/auth/dev-login', 'POST', { email: 'beatriz@tcgato.com.br' });
  return env;
}

describe('dia atual (RN04)', () => {
  it('usa o fuso de São Paulo, não o do servidor', async () => {
    // 02:30 UTC do dia 12 ainda é 23:30 do dia 11 em São Paulo.
    await loggedIn({ now: '2026-11-12T02:30:00Z' });
    expect((await (await env.request('/api/session')).json()).today).toBe('2026-11-11');
    expect((await (await env.request('/api/health')).json()).today).toBe('2026-11-11');
  });

  it('primeiro mês é o mês atual com o banco vazio, e acompanha o lançamento mais antigo', async () => {
    env = await setup({ sample: false, now: '2026-12-05T12:00:00Z' });
    await env.db.insert(users).values({ email: 'bia@gmail.com', name: 'Beatriz', avatarBg: '#ffb9dc' });
    await env.json('/api/auth/dev-login', 'POST', { email: 'bia@gmail.com' });
    expect((await (await env.request('/api/session')).json()).firstMonth).toBe('2026-12');
    await env.json('/api/buys', 'POST', { date: '2026-10-20', product: 'Lote', qty: 1, total: 1000 });
    expect((await (await env.request('/api/session')).json()).firstMonth).toBe('2026-10');
  });
});

describe('lançamentos do mês (RN07)', () => {
  it('devolve os dados do protótipo, iguais aos do mock do frontend', async () => {
    await loggedIn();
    const res = await env.request('/api/ledger?month=2026-11');
    const body = await res.json();
    const sample = sampleLedger();
    const nov = (xs: { date: string }[]) => xs.filter((x) => x.date.startsWith('2026-11'));
    // Os dados do protótipo não têm autor; compara o resto campo a campo.
    const withoutAuthor = (xs: object[]) => xs.map((x) => Object.fromEntries(Object.entries(x).filter(([k]) => k !== 'createdBy')));
    expect(withoutAuthor(body.sales)).toEqual(nov(sample.sales));
    expect(withoutAuthor(body.ships)).toEqual(nov(sample.ships));
    expect(withoutAuthor(body.buys)).toEqual(nov(sample.buys));
    expect(body.sales[0].createdBy).toMatch(/Beatriz|Pedro/);
    expect(res.headers.get('cache-control')).toBe('no-store');
  });

  it('recusa mês inválido', async () => {
    await loggedIn();
    const res = await env.request('/api/ledger?month=2026-13');
    expect(res.status).toBe(400);
    expect((await res.json()).error.code).toBe('invalid_input');
  });

  it('exige sessão', async () => {
    env = await setup();
    expect((await env.request('/api/ledger?month=2026-11')).status).toBe(401);
    expect((await env.request('/api/products/recent')).status).toBe(401);
    expect((await env.json('/api/sales', 'POST', {})).status).toBe(401);
  });
});

describe('registrar e excluir', () => {
  it('registra venda, despacho e compra com o nome de quem lançou', async () => {
    await loggedIn();
    const sale = await env.json('/api/sales', 'POST', { date: '2026-11-11', product: ' Mew ex ', qty: 2, total: 5980, obs: '' });
    expect(sale.status).toBe(201);
    const s = await sale.json();
    expect(s).toMatchObject({ date: '2026-11-11', product: 'Mew ex', qty: 2, total: 5980, obs: '', createdBy: 'Beatriz' });

    const ship = await (await env.json('/api/ships', 'POST', { date: '2026-11-11', mod: 'PAC', cost: 2400 })).json();
    const buy = await (await env.json('/api/buys', 'POST', { date: '2026-11-10', product: 'Lote', qty: 1, total: 3000, obs: 'Pix' })).json();
    // Uma sequência só: o que foi lançado depois tem id maior, qualquer que seja o tipo.
    expect(ship.id).toBe(s.id + 1);
    expect(buy.id).toBe(ship.id + 1);

    const month = await (await env.request('/api/ledger?month=2026-11')).json();
    expect(month.sales.at(-1)).toEqual(s);
    expect(month.ships.at(-1)).toEqual({ id: ship.id, date: '2026-11-11', mod: 'PAC', cost: 2400, createdBy: 'Beatriz' });
    expect(month.buys.at(-1).obs).toBe('Pix');
  });

  it('valida os campos obrigatórios (RN03)', async () => {
    await loggedIn();
    const res = await env.json('/api/sales', 'POST', { date: '2026-11-11', product: '', qty: 1, total: 100 });
    expect(res.status).toBe(400);
    expect((await res.json()).error.message).toBe('Informe o produto');
    expect((await env.json('/api/sales', 'POST', { date: '2026-11-11', product: 'X', qty: 1, total: 0 })).status).toBe(400);
    expect((await env.json('/api/ships', 'POST', { date: '2026-11-11', mod: 'Jadlog', cost: 100 })).status).toBe(400);
  });

  it('aceita dia passado e recusa dia futuro (RN04)', async () => {
    await loggedIn({ now: '2026-11-12T02:30:00Z' });
    expect((await env.json('/api/sales', 'POST', { date: '2026-11-01', product: 'X', qty: 1, total: 100 })).status).toBe(201);
    expect((await env.json('/api/sales', 'POST', { date: '2026-11-11', product: 'X', qty: 1, total: 100 })).status).toBe(201);
    const res = await env.json('/api/sales', 'POST', { date: '2026-11-12', product: 'X', qty: 1, total: 100 });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toEqual({ code: 'future_date', message: 'A data não pode ser depois de hoje' });
  });

  it('exclui (exclusão lógica) e some do mês e das sugestões', async () => {
    await loggedIn();
    const s = await (await env.json('/api/sales', 'POST', { date: '2026-11-11', product: 'Produto novo', qty: 1, total: 100 })).json();
    expect((await (await env.request('/api/products/recent?limit=1')).json())).toEqual(['Produto novo']);

    expect((await env.request(`/api/ships/${s.id}`, { method: 'DELETE', headers: { Origin: 'https://tcgato.test' } })).status).toBe(404);
    expect((await env.request(`/api/sales/${s.id}`, { method: 'DELETE', headers: { Origin: 'https://tcgato.test' } })).status).toBe(204);
    expect((await env.request(`/api/sales/${s.id}`, { method: 'DELETE', headers: { Origin: 'https://tcgato.test' } })).status).toBe(404);

    const month = await (await env.request('/api/ledger?month=2026-11')).json();
    expect(month.sales.some((x: { id: number }) => x.id === s.id)).toBe(false);
    expect((await (await env.request('/api/products/recent?limit=1')).json())).not.toEqual(['Produto novo']);
  });

  it('recusa mutação vinda de outro site', async () => {
    await loggedIn();
    const res = await env.request('/api/sales', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: 'https://site-malicioso.test' },
      body: 'product=x',
    });
    expect(res.status).toBe(403);
  });
});

describe('sugestões da nova venda', () => {
  it('seguem a mesma regra do frontend (últimos vendidos, sem repetir)', async () => {
    await loggedIn();
    const res = await env.request('/api/products/recent?limit=6');
    expect(await res.json()).toEqual(recentProducts(sampleLedger().sales, 6));
  });
});
