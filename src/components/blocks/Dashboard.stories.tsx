import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { formatBRL, plural } from '@/lib/format';
import { DATA, NOV, sum } from '@/mocks/derived';
import { TODAY } from '@/mocks/seed';
import {
  ActionCard,
  BalanceCard,
  DaySummaryCard,
  ExpenseMonthCard,
  ExpenseTodayBanner,
  KpiCard,
  MiniStat,
  SalesTotalBanner,
} from './Dashboard';
import { KPI_TONES } from './constants';

const meta = {
  title: 'Blocos/Indicadores',
  parameters: { layout: 'centered' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const sToday = DATA.sales.filter((x) => x.date === TODAY);
const hToday = DATA.ships.filter((x) => x.date === TODAY);
const bToday = DATA.buys.filter((x) => x.date === TODAY);
const sT = sum(sToday);
const hT = sum(hToday);
const bT = sum(bToday);
const units = NOV.sales.reduce((a, x) => a + x.qty, 0);
const mST = sum(NOV.sales);
const mHT = sum(NOV.ships);
const mBT = sum(NOV.buys);

export const ResumoDoDia: Story = {
  name: 'DaySummaryCard',
  render: () => (
    <div className="w-[350px]">
      <DaySummaryCard
        sales={{ value: formatBRL(sT), sub: plural(sToday.length, 'venda', 'vendas'), onClick: fn() }}
        expenses={{ value: formatBRL(hT + bT), sub: plural(hToday.length + bToday.length, 'lançamento', 'lançamentos'), onClick: fn() }}
        net={formatBRL(sT - hT - bT)}
      />
    </div>
  ),
};

export const Atalhos: Story = {
  name: 'ActionCard',
  render: () => (
    <div className="flex w-[350px] flex-col gap-[18px]">
      <ActionCard tone="pink" icon="point_of_sale" title="Nova venda física" description="Produto, qtd. e valor em segundos" onClick={fn()} />
      <ActionCard tone="teal" icon="payments" title="Registrar gasto" description="Correios ou compra de cartas" onClick={fn()} />
    </div>
  ),
};

export const IndicadoresWeb: Story = {
  name: 'KpiCard (web)',
  render: () => (
    <div className="grid w-[1056px] grid-cols-4 gap-[16px]">
      <KpiCard tone={KPI_TONES.vendas} label="Vendas hoje" value={formatBRL(sT)} sub={plural(sToday.length, 'venda', 'vendas')} onClick={fn()} />
      <KpiCard tone={KPI_TONES.correios} label="Correios hoje" value={formatBRL(hT)} sub={plural(hToday.length, 'despacho', 'despachos')} onClick={fn()} />
      <KpiCard tone={KPI_TONES.compras} label="Compras hoje" value={formatBRL(bT)} sub={plural(bToday.length, 'compra', 'compras')} onClick={fn()} />
      <KpiCard tone={KPI_TONES.saldo} label="Saldo de hoje" value={formatBRL(sT - hT - bT)} sub="Vendas − gastos" onClick={fn()} />
      <KpiCard tone={KPI_TONES.vendas} label="Vendas físicas" value={formatBRL(mST)} sub={plural(NOV.sales.length, 'venda', 'vendas') + ' · ' + units + ' itens'} />
      <KpiCard tone={KPI_TONES.correios} label="Gastos com Correios" value={formatBRL(mHT)} sub={plural(NOV.ships.length, 'despacho', 'despachos')} />
      <KpiCard tone={KPI_TONES.compras} label="Compras de cartas" value={formatBRL(mBT)} sub={plural(NOV.buys.length, 'compra', 'compras')} />
      <KpiCard tone={KPI_TONES.saldo} label="Saldo do balcão" value={formatBRL(mST - mHT - mBT)} sub="Vendas físicas − gastos" />
    </div>
  ),
};

export const IndicadoresCelular: Story = {
  name: 'KpiCard (celular)',
  render: () => (
    <div className="grid w-[350px] grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-[10px]">
      <KpiCard size="mobile" tone={KPI_TONES.vendas} label="Vendas físicas" value={formatBRL(mST)} />
      <KpiCard size="mobile" tone={KPI_TONES.correios} label="Gastos com Correios" value={formatBRL(mHT)} />
      <KpiCard size="mobile" tone={KPI_TONES.compras} label="Compras de cartas" value={formatBRL(mBT)} />
      <KpiCard size="mobile" tone={KPI_TONES.saldo} label="Saldo do balcão" value={formatBRL(mST - mHT - mBT)} />
    </div>
  ),
};

export const Banners: Story = {
  name: 'SalesTotalBanner e ExpenseTodayBanner',
  render: () => (
    <div className="flex w-[350px] flex-col gap-[16px]">
      <SalesTotalBanner label="Total de hoje" total={formatBRL(sT)} count={plural(sToday.length, 'venda', 'vendas')} items={sToday.reduce((a, x) => a + x.qty, 0) + ' itens'} />
      <ExpenseTodayBanner total={formatBRL(hT + bT)} shipLabel={plural(hToday.length, 'despacho', 'despachos')} buyLabel={plural(bToday.length, 'compra', 'compras')} />
    </div>
  ),
};

export const MiniIndicadores: Story = {
  name: 'MiniStat',
  render: () => (
    <div className="flex gap-[10px]">
      <MiniStat tone="teal" label="Gasto hoje" value={formatBRL(hT + bT)} />
      <MiniStat tone="teal-soft" label="Correios no mês" value={formatBRL(mHT)} />
      <MiniStat tone="amber" label="Compras no mês" value={formatBRL(mBT)} />
    </div>
  ),
};

export const CartoesLaterais: Story = {
  name: 'ExpenseMonthCard e BalanceCard',
  render: () => (
    <div className="flex w-[380px] flex-col gap-[16px]">
      <ExpenseMonthCard month="novembro" ship={formatBRL(mHT)} buy={formatBRL(mBT)} onClick={fn()} />
      <BalanceCard label="Saldo do balcão em novembro" value={formatBRL(mST - mHT - mBT)} onClick={fn()} />
    </div>
  ),
};
