import type { IsoDate } from './types.ts';

/** Mais recente primeiro; no mesmo dia, o último lançado primeiro. */
export const newestFirst = <T extends { date: IsoDate; id: number }>(a: T, b: T) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id);

/** Os últimos produtos vendidos, do mais recente para o mais antigo, sem repetir. `sales` em ordem de lançamento. */
export function recentProducts(sales: readonly { product: string }[], limit = 6): string[] {
  return [...new Set(sales.map((s) => s.product).reverse())].slice(0, limit);
}
