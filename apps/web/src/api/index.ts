import { addDays, monthOf, todayIn } from '@tcgato/shared';
import { dateLabel } from '@/lib/format';
import type { IsoDate, Session, YearMonth } from '@/lib/types';
import { httpApi } from './http';
import type { Api } from './types';

export type * from './types';

/**
 * Implementação em uso. `npm run dev` e o build usam a API real; `npm run dev:mock` usa o mock
 * em memória. O Vite troca MODE por uma constante e o mock só é importado nesse modo, então o
 * build de produção não leva o mock nem os dados fictícios.
 */
export const api: Api = import.meta.env.MODE === 'mock' ? (await import('./mock')).mockApi : httpApi;

/*
 * "Hoje" e o primeiro mês com lançamentos vêm do servidor junto com a sessão (fuso de São Paulo).
 * Antes da sessão chegar, valem o relógio do aparelho e o mês atual.
 */
let clock = { today: todayIn(), firstMonth: monthOf(todayIn()) };

/** Chamado pelos hooks sempre que a sessão é carregada (inclusive ao voltar para a aba). */
export function syncClock(session: Session) {
  clock = { today: session.today, firstMonth: session.firstMonth };
}

/** "Hoje" do sistema (RN04). */
export const today = (): IsoDate => clock.today;
export const yesterday = (): IsoDate => addDays(today(), -1);
/** "Hoje", "Ontem" ou "dd/mm". */
export const relativeDay = (d: IsoDate) => dateLabel(d, today(), yesterday());

/** Primeiro mês com lançamentos: limite da seta "mês anterior" nos relatórios. */
export const firstMonth = (): YearMonth => clock.firstMonth;
