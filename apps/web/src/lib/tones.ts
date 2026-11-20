import { MODALIDADE_DEFAULT as DEF } from '@tcgato/shared';
import type { Modalidade, TxKind } from './types';

/** Cores e ícone de cada tipo de lançamento (rosa = venda, azul = Correios, âmbar = compra). */
export const KIND_TONE: Record<TxKind, { bg: string; fg: string; icon: string; label: string }> = {
  Venda: { bg: '#ffe2eb', fg: '#c42f78', icon: 'sell', label: 'Venda' },
  Envio: { bg: '#e3f7fa', fg: '#1f7480', icon: 'local_shipping', label: 'Correios' },
  Compra: { bg: '#fff1d6', fg: '#8a5a00', icon: 'style', label: 'Compra' },
};

/** Modalidades dos Correios com preço de referência (centavos) e cor do gráfico. */
export const MODALIDADES: Record<Modalidade, { hint: string; def: number; color: string }> = {
  'Carta registrada': { hint: '~R$ 13,90', def: DEF['Carta registrada'], color: '#fb5fa3' },
  'Impresso módico': { hint: '~R$ 5,40', def: DEF['Impresso módico'], color: '#ff92b2' },
  PAC: { hint: '~R$ 24,00', def: DEF.PAC, color: '#77cfd9' },
  SEDEX: { hint: '~R$ 39,00', def: DEF.SEDEX, color: '#2f9aa8' },
};
