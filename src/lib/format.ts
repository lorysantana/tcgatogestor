import type { Cents, IsoDate } from './types';

/** R$ 1.234,56 a partir de centavos. */
export function formatBRL(cents: Cents): string {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/** Lê só os dígitos digitados e devolve centavos ("R$ 12,3" → 123). Limite de 9 dígitos. */
export function parseCents(value: string): Cents {
  return parseInt(String(value).replace(/\D/g, '').slice(0, 9) || '0', 10);
}

/** "Hoje", "Ontem" ou "dd/mm". */
export function dateLabel(date: IsoDate, today: IsoDate, yesterday: IsoDate): string {
  if (date === today) return 'Hoje';
  if (date === yesterday) return 'Ontem';
  return date.slice(8, 10) + '/' + date.slice(5, 7);
}

/** "Quarta-feira, 11 de novembro". */
export function dateLong(date: IsoDate): string {
  const dt = new Date(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10));
  const s = dt.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Plural simples: plural(1, 'venda', 'vendas') → "1 venda". */
export function plural(n: number, one: string, many: string): string {
  return n + ' ' + (n === 1 ? one : many);
}
