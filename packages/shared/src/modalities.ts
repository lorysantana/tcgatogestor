import type { Cents, Modalidade } from './types.ts';

/** Modalidades dos Correios, na ordem em que aparecem nas telas. */
export const MODALIDADE_LIST = ['Carta registrada', 'Impresso módico', 'PAC', 'SEDEX'] as const satisfies readonly Modalidade[];

/** Preço de referência de cada modalidade (centavos), confirmado por Beatriz como próximo do que a loja paga. */
export const MODALIDADE_DEFAULT: Record<Modalidade, Cents> = {
  'Carta registrada': 1390,
  'Impresso módico': 540,
  PAC: 2400,
  SEDEX: 3900,
};
