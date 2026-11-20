import { dateLabel } from '@/lib/format';
import { kindLabel, signedAmount, type Tx } from '@/lib/ledger';
import { TODAY, YESTERDAY } from './seed';

/** Dados prontos para exibir uma linha nas stories (como o row() do protótipo). */
export function txView(t: Tx) {
  return {
    ...t,
    dateLabel: dateLabel(t.date, TODAY, YESTERDAY),
    typeLabel: kindLabel(t),
    amount: signedAmount(t),
    positive: t.kind === 'Venda',
  };
}
