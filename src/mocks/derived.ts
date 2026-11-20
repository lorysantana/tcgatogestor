import { daysInMonth } from '@/lib/dates';
import { dailySeries, inMonth, modalityTotals, toTransactions } from '@/lib/ledger';
import { TODAY, seed } from './seed';

/** Dados prontos para as stories, calculados como no protótipo. */
export const DATA = seed();

export const sum = (xs: { total?: number; cost?: number }[]) => xs.reduce((a, x) => a + (x.total ?? x.cost ?? 0), 0);

export function monthData(month: string) {
  const l = inMonth(DATA, month);
  const shownDays = month === TODAY.slice(0, 7) ? +TODAY.slice(8, 10) : daysInMonth(month);
  return { ...l, days: dailySeries(l, month, shownDays), modalities: modalityTotals(l.ships), tx: toTransactions(l) };
}

export const NOV = monthData('2026-11');
export const TODAY_TX = NOV.tx.filter((t) => t.date === TODAY);
