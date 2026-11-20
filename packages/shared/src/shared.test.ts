import { describe, expect, it } from 'vitest';
import { isIsoDate, isYearMonth, todayIn } from './dates.ts';
import { recentProducts } from './ledger.ts';
import { newSaleSchema, newShipSchema, notInFuture } from './schemas.ts';
import { sampleLedger } from './seed.ts';

describe('todayIn', () => {
  it('usa o fuso de São Paulo mesmo quando já é outro dia em UTC', () => {
    expect(todayIn(undefined, new Date('2026-11-12T02:30:00Z'))).toBe('2026-11-11');
    expect(todayIn(undefined, new Date('2026-11-12T03:00:00Z'))).toBe('2026-11-12');
  });
  it('aceita outro fuso', () => {
    expect(todayIn('UTC', new Date('2026-11-12T02:30:00Z'))).toBe('2026-11-12');
  });
});

describe('validação de datas', () => {
  it('recusa datas que não existem', () => {
    expect(isIsoDate('2026-11-11')).toBe(true);
    expect(isIsoDate('2026-02-30')).toBe(false);
    expect(isIsoDate('2026-1-1')).toBe(false);
    expect(isYearMonth('2026-13')).toBe(false);
  });
});

describe('recentProducts', () => {
  it('traz os últimos vendidos sem repetir', () => {
    const sales = ['A', 'B', 'A', 'C', 'B'].map((product) => ({ product }));
    expect(recentProducts(sales, 2)).toEqual(['B', 'C']);
    expect(recentProducts(sales)).toEqual(['B', 'C', 'A']);
  });
});

describe('schemas', () => {
  it('limpa espaços e completa observações vazias', () => {
    const r = newSaleSchema.parse({ date: '2026-11-11', product: '  Pikachu ex  ', qty: 1, total: 18900 });
    expect(r).toEqual({ date: '2026-11-11', product: 'Pikachu ex', qty: 1, total: 18900, obs: '' });
  });
  it('exige produto, quantidade e valor (RN03)', () => {
    const r = newSaleSchema.safeParse({ date: '2026-11-11', product: ' ', qty: 0, total: 0 });
    expect(r.success).toBe(false);
    expect(r.error?.issues.map((i) => i.path[0]).sort()).toEqual(['product', 'qty', 'total']);
  });
  it('aceita só as quatro modalidades', () => {
    expect(newShipSchema.safeParse({ date: '2026-11-11', mod: 'PAC', cost: 2400 }).success).toBe(true);
    expect(newShipSchema.safeParse({ date: '2026-11-11', mod: 'Jadlog', cost: 2400 }).success).toBe(false);
  });
  it('recusa data futura (RN04)', () => {
    const ok = notInFuture('2026-11-11');
    expect(ok({ date: '2026-11-11' })).toBe(true);
    expect(ok({ date: '2026-11-12' })).toBe(false);
  });
});

describe('sampleLedger', () => {
  it('gera sempre os mesmos dados do protótipo', () => {
    const a = sampleLedger();
    const b = sampleLedger();
    expect(a).toEqual(b);
    expect(a.buys).toHaveLength(10);
    expect(a.sales.every((s) => s.date >= '2026-10-01' && s.date <= '2026-11-11')).toBe(true);
  });
});
