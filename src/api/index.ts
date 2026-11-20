import { addDays } from '@/lib/dates';
import { dateLabel } from '@/lib/format';
import type { IsoDate, YearMonth } from '@/lib/types';
import { TODAY } from '@/mocks/seed';
import { mockApi } from './mock';
import type { Api } from './types';

export type * from './types';

/**
 * Implementação em uso. Quando o backend existir, troque por um cliente HTTP que siga a
 * mesma interface `Api`; telas e hooks não mudam.
 */
export const api: Api = mockApi;

/**
 * "Hoje" do sistema. Com os dados fictícios fica preso em 11/11/2026, o dia do protótipo.
 * Com o backend: `() => toIsoDate(new Date())`.
 */
export const today = (): IsoDate => TODAY;
export const yesterday = (): IsoDate => addDays(today(), -1);
/** "Hoje", "Ontem" ou "dd/mm". */
export const relativeDay = (d: IsoDate) => dateLabel(d, today(), yesterday());

/** Primeiro mês com lançamentos: limite da seta "mês anterior" nos relatórios. */
export const FIRST_MONTH: YearMonth = '2026-10';
