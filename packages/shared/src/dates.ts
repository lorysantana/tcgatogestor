import type { IsoDate, YearMonth } from './types.ts';

/** Fuso da TCGato Store (Maringá/PR). */
export const STORE_TIME_ZONE = 'America/Sao_Paulo';

const pad = (n: number) => String(n).padStart(2, '0');
const parse = (d: IsoDate) => new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));

/** Data local do objeto Date, no formato AAAA-MM-DD. */
export const toIsoDate = (dt: Date): IsoDate => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;

/**
 * Dia atual num fuso horário, independente do fuso de quem executa (o servidor roda em UTC).
 * Ex.: 2026-11-12T02:30Z ainda é 2026-11-11 em São Paulo.
 */
export function todayIn(timeZone = STORE_TIME_ZONE, now: Date = new Date()): IsoDate {
  // en-CA formata como AAAA-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function addDays(d: IsoDate, n: number): IsoDate {
  const dt = parse(d);
  dt.setDate(dt.getDate() + n);
  return toIsoDate(dt);
}

export const monthOf = (d: IsoDate): YearMonth => d.slice(0, 7);
export const addMonths = (m: YearMonth, n: number): YearMonth => toIsoDate(new Date(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1)).slice(0, 7);
export const daysInMonth = (m: YearMonth) => new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate();
export const isYearMonth = (v: string | null | undefined): v is YearMonth => !!v && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);

/** AAAA-MM-DD que existe no calendário (recusa 2026-02-30). */
export function isIsoDate(v: string | null | undefined): v is IsoDate {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  return toIsoDate(parse(v)) === v;
}
