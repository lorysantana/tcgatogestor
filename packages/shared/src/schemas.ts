import { z } from 'zod';
import { isIsoDate, isYearMonth } from './dates.ts';
import { MODALIDADE_LIST } from './modalities.ts';
import type { IsoDate } from './types.ts';

/*
 * Regras de validação dos lançamentos (RN02, RN03, RN04, RN06), usadas pela API ao receber
 * cada requisição e disponíveis para o frontend. Mensagens em português, como aparecem ao usuário.
 */

/** Limite de valor de um lançamento: R$ 1.000.000,00. */
export const MAX_CENTS = 100_000_000;
export const MAX_QTY = 999;
export const MAX_PRODUCT = 120;
export const MAX_OBS = 500;

export const isoDateSchema = z.string().refine(isIsoDate, 'Data inválida (use AAAA-MM-DD)');
export const yearMonthSchema = z.string().refine(isYearMonth, 'Mês inválido (use AAAA-MM)');

const cents = z.number('Informe o valor').int('O valor deve estar em centavos').positive('O valor deve ser maior que zero').max(MAX_CENTS, 'Valor acima do limite');

/** Venda física e compra de cartas têm os mesmos campos (RN02, RN03). */
const itemFields = {
  date: isoDateSchema,
  product: z.string().trim().min(1, 'Informe o produto').max(MAX_PRODUCT, `Produto com mais de ${MAX_PRODUCT} caracteres`),
  qty: z.number('Informe a quantidade').int('Quantidade inteira').min(1, 'Quantidade mínima é 1').max(MAX_QTY, `Quantidade máxima é ${MAX_QTY}`),
  total: cents,
  obs: z.string().trim().max(MAX_OBS, `Observações com mais de ${MAX_OBS} caracteres`).default(''),
};

export const newSaleSchema = z.object(itemFields);
export const newBuySchema = z.object(itemFields);
/** Despacho nos Correios: só modalidade e valor pago (RN06, simplificado após o feedback). */
export const newShipSchema = z.object({
  date: isoDateSchema,
  mod: z.enum(MODALIDADE_LIST, 'Modalidade inválida'),
  cost: cents,
});

/** RN04: a data pode ser alterada para lançar depois, mas nunca para um dia que ainda não chegou. */
export const notInFuture = (today: IsoDate) => (input: { date: IsoDate }) => input.date <= today;
export const FUTURE_DATE_MESSAGE = 'A data não pode ser depois de hoje';
