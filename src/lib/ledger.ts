import type { DailyPoint, ModalityTotal } from '@/components/blocks/Report';
import type { DetailRow } from '@/components/blocks/TransactionDetail';
import { formatBRL } from './format';
import { KIND_TONE, MODALIDADES } from './tones';
import type { Buy, Cents, IsoDate, Ledger, Modalidade, Sale, Ship, YearMonth } from './types';

/*
 * Regras de negócio sobre os lançamentos, sem React nem rede. Mesmos cálculos do protótipo.
 */

interface TxBase {
  id: number;
  date: IsoDate;
  desc: string;
  detail: string;
  /** Positivo para venda, negativo para gasto. */
  signed: Cents;
}

/** Lançamento unificado (venda, despacho ou compra) com o registro original. */
export type Tx = TxBase & ({ kind: 'Venda'; record: Sale } | { kind: 'Envio'; record: Ship } | { kind: 'Compra'; record: Buy });

const qtyDetail = (x: Sale | Buy) => x.qty + ' un.' + (x.obs ? ' · ' + x.obs : '');

export const saleTx = (x: Sale): Tx => ({ id: x.id, date: x.date, kind: 'Venda', record: x, desc: x.product, detail: qtyDetail(x), signed: x.total });
export const shipTx = (x: Ship): Tx => ({ id: x.id, date: x.date, kind: 'Envio', record: x, desc: 'Despacho · ' + x.mod, detail: 'Pago na agência', signed: -x.cost });
export const buyTx = (x: Buy): Tx => ({ id: x.id, date: x.date, kind: 'Compra', record: x, desc: x.product, detail: qtyDetail(x), signed: -x.total });

/** Mais recente primeiro; no mesmo dia, o último lançado primeiro. */
export const newestFirst = <T extends { date: IsoDate; id: number }>(a: T, b: T) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id);

export const toTransactions = ({ sales, ships, buys }: Ledger): Tx[] =>
  [...sales.map(saleTx), ...ships.map(shipTx), ...buys.map(buyTx)].sort(newestFirst);

export const filterLedger = (l: Ledger, keep: (date: IsoDate) => boolean): Ledger => ({
  sales: l.sales.filter((x) => keep(x.date)),
  ships: l.ships.filter((x) => keep(x.date)),
  buys: l.buys.filter((x) => keep(x.date)),
});
export const onDay = (l: Ledger, day: IsoDate) => filterLedger(l, (d) => d === day);
export const inMonth = (l: Ledger, month: YearMonth) => filterLedger(l, (d) => d.startsWith(month));

export const sumBy = <T>(xs: readonly T[], f: (x: T) => number) => xs.reduce((a, x) => a + f(x), 0);

export function totals({ sales, ships, buys }: Ledger) {
  const s = sumBy(sales, (x) => x.total);
  const ship = sumBy(ships, (x) => x.cost);
  const buy = sumBy(buys, (x) => x.total);
  return { sales: s, ship, buy, spent: ship + buy, net: s - ship - buy };
}

/** Um ponto por dia (1 até `days`) com os totais de vendas, Correios e compras. */
export function dailySeries(l: Ledger, month: YearMonth, days: number): DailyPoint[] {
  return Array.from({ length: days }, (_, i) => {
    const date = `${month}-${String(i + 1).padStart(2, '0')}`;
    const t = totals(onDay(l, date));
    return { date, sales: t.sales, ship: t.ship, buy: t.buy };
  });
}

export function modalityTotals(ships: Ship[]): ModalityTotal[] {
  return (Object.keys(MODALIDADES) as Modalidade[]).map((name) => {
    const l = ships.filter((x) => x.mod === name);
    return { name, count: l.length, total: sumBy(l, (x) => x.cost) };
  });
}

/** Os últimos produtos vendidos, do mais recente para o mais antigo, sem repetir. */
export function recentProducts(sales: { product: string }[], limit = 6): string[] {
  return [...new Set(sales.map((s) => s.product).reverse())].slice(0, limit);
}

/** "+R$ 29,90" para venda, "−R$ 13,90" para gasto. */
export const signedAmount = (t: Tx) => (t.kind === 'Venda' ? '+' : '−') + formatBRL(Math.abs(t.signed));
export const kindLabel = (t: Tx) => KIND_TONE[t.kind].label;

/** Título, valor e linhas do detalhe de um lançamento. */
export function txDetail(t: Tx, operator: string): { title: string; amount: string; rows: DetailRow[] } {
  const by = { k: 'Registrado por', v: t.record.createdBy ?? operator };
  if (t.kind === 'Envio') return { title: t.record.mod, amount: formatBRL(t.record.cost), rows: [{ k: 'Modalidade', v: t.record.mod }, by] };
  const r = t.record;
  return {
    title: r.product,
    amount: formatBRL(r.total),
    rows: [
      { k: 'Quantidade', v: r.qty + ' un.' },
      { k: 'Valor unitário', v: formatBRL(Math.round(r.total / r.qty)) },
      { k: 'Observações', v: r.obs || '—' },
      by,
    ],
  };
}

/** CSV do mês (separador ";", valores com sinal, como no protótipo). */
export function transactionsCsv(tx: Tx[]): string {
  const rows = [['data', 'tipo', 'descricao', 'detalhe', 'valor'], ...tx.map((t) => [t.date, t.kind, t.desc, t.detail, (t.signed / 100).toFixed(2)])];
  return rows.map((r) => r.map((x) => '"' + x.replace(/"/g, '""') + '"').join(';')).join('\n');
}
