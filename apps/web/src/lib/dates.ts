import { dateLong } from './format';
import type { IsoDate, YearMonth } from './types';

export { addDays, addMonths, daysInMonth, isYearMonth, monthOf, toIsoDate } from '@tcgato/shared';

const firstDay = (m: YearMonth) => new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, 1);

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "novembro". */
export const monthName = (m: YearMonth) => firstDay(m).toLocaleDateString('pt-BR', { month: 'long' });
/** "Novembro de 2026". */
export const monthLabel = (m: YearMonth) => capitalize(firstDay(m).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }));
/** "11/11". */
export const dayMonth = (d: IsoDate) => d.slice(8, 10) + '/' + d.slice(5, 7);
/** "Quarta, 11 de novembro" (saudação do Início). */
export const weekdayDate = (d: IsoDate) => dateLong(d).replace('-feira', '');
