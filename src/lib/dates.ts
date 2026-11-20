import { dateLong } from './format';
import type { IsoDate, YearMonth } from './types';

const pad = (n: number) => String(n).padStart(2, '0');
const parse = (d: IsoDate) => new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
const firstDay = (m: YearMonth) => new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, 1);

export const toIsoDate = (dt: Date): IsoDate => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;

export function addDays(d: IsoDate, n: number): IsoDate {
  const dt = parse(d);
  dt.setDate(dt.getDate() + n);
  return toIsoDate(dt);
}

export const monthOf = (d: IsoDate): YearMonth => d.slice(0, 7);
export const addMonths = (m: YearMonth, n: number): YearMonth => toIsoDate(new Date(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1)).slice(0, 7);
export const daysInMonth = (m: YearMonth) => new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate();
export const isYearMonth = (v: string | null): v is YearMonth => !!v && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "novembro". */
export const monthName = (m: YearMonth) => firstDay(m).toLocaleDateString('pt-BR', { month: 'long' });
/** "Novembro de 2026". */
export const monthLabel = (m: YearMonth) => capitalize(firstDay(m).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }));
/** "11/11". */
export const dayMonth = (d: IsoDate) => d.slice(8, 10) + '/' + d.slice(5, 7);
/** "Quarta, 11 de novembro" (saudação do Início). */
export const weekdayDate = (d: IsoDate) => dateLong(d).replace('-feira', '');
