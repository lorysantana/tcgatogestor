import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { firstMonth, relativeDay, today } from '@/api';
import { useMonthLedger } from '@/api/hooks';
import { openTx } from '@/app/feedback';
import { KPI_TONES, TABLE_COLUMNS } from '@/components/blocks/constants';
import { KpiCard, type KpiCardProps } from '@/components/blocks/Dashboard';
import { Cell, TableCard, TableHeader, TableRow, TableTitleBar } from '@/components/blocks/DataTable';
import { DailyMovementCard, ModalityBreakdown, MonthSwitcher, type MonthSwitcherProps } from '@/components/blocks/Report';
import { TransactionRow } from '@/components/blocks/TransactionRow';
import { Button } from '@/components/ui/Button';
import { Card, ListCard } from '@/components/ui/Card';
import { IconButton } from '@/components/ui/IconButton';
import { KindPill } from '@/components/ui/Pill';
import { SegmentedControl, type SegmentedOption } from '@/components/ui/SegmentedControl';
import { PageHeader, SectionTitle, TitleCount } from '@/components/ui/Typography';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { downloadText } from '@/lib/download';
import { addMonths, dayMonth, daysInMonth, isYearMonth, monthLabel, monthName, monthOf } from '@/lib/dates';
import { formatBRL, plural } from '@/lib/format';
import { dailySeries, kindLabel, modalityTotals, signedAmount, sumBy, toTransactions, totals, transactionsCsv } from '@/lib/ledger';
import type { YearMonth } from '@/lib/types';

type Filter = 'todas' | 'vendas' | 'gastos';

const FILTERS: SegmentedOption<Filter>[] = [
  { value: 'todas', label: 'Todas' },
  { value: 'vendas', label: 'Vendas' },
  { value: 'gastos', label: 'Gastos' },
];

function useReport() {
  // O mês fica na URL (/relatorios?mes=2026-10) para dar para compartilhar o fechamento.
  const [params, setParams] = useSearchParams();
  const current = monthOf(today());
  const asked = params.get('mes');
  const month: YearMonth = isYearMonth(asked) && asked >= firstMonth() && asked <= current ? asked : current;
  const goTo = (m: YearMonth) => setParams(m === current ? {} : { mes: m }, { replace: true });
  const [filter, setFilter] = useState<Filter>('todas');

  const ledger = useMonthLedger(month);
  const isCurrent = month === current;
  const t = totals(ledger);
  const all = toTransactions(ledger);

  const kpis: Omit<KpiCardProps, 'size'>[] = [
    { tone: KPI_TONES.vendas, label: 'Vendas físicas', value: formatBRL(t.sales), sub: `${plural(ledger.sales.length, 'venda', 'vendas')} · ${sumBy(ledger.sales, (x) => x.qty)} itens` },
    { tone: KPI_TONES.correios, label: 'Gastos com Correios', value: formatBRL(t.ship), sub: plural(ledger.ships.length, 'despacho', 'despachos') },
    { tone: KPI_TONES.compras, label: 'Compras de cartas', value: formatBRL(t.buy), sub: plural(ledger.buys.length, 'compra', 'compras') },
    { tone: KPI_TONES.saldo, label: 'Saldo do balcão', value: formatBRL(t.net), sub: 'Vendas físicas − gastos' },
  ];
  const canPrev = month > firstMonth();
  const switcher: Omit<MonthSwitcherProps, 'size'> = {
    label: monthLabel(month),
    canPrev,
    canNext: !isCurrent,
    onPrev: () => canPrev && goTo(addMonths(month, -1)),
    onNext: () => !isCurrent && goTo(addMonths(month, 1)),
  };

  return {
    monthName: monthName(month),
    subtitle: isCurrent ? `Fechamento parcial até ${dayMonth(today())}` : 'Mês fechado',
    switcher,
    kpis,
    // No mês corrente o gráfico vai até hoje.
    days: dailySeries(ledger, month, isCurrent ? +today().slice(8, 10) : daysInMonth(month)),
    modalities: modalityTotals(ledger.ships),
    filter,
    setFilter,
    tx: all.filter((x) => filter === 'todas' || (filter === 'vendas') === (x.kind === 'Venda')),
    exportCsv: () => downloadText(`tcgato-${month}.csv`, transactionsCsv(all)),
  };
}

type ReportData = ReturnType<typeof useReport>;

export function ReportsScreen() {
  const data = useReport();
  return useIsDesktop() ? <ReportsWeb {...data} /> : <ReportsMobile {...data} />;
}

function ReportsMobile({ subtitle, switcher, kpis, days, modalities, filter, setFilter, tx, exportCsv }: ReportData) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-[16px] overflow-x-hidden overflow-y-auto px-[20px] pt-[4px] pb-[24px]">
      <div className="flex items-end gap-[10px]">
        <PageHeader className="flex-1" eyebrow={subtitle} title="Relatórios" />
        <IconButton icon="download" label="Exportar CSV" variant="primary" iconSize={22} onClick={exportCsv} />
      </div>
      <MonthSwitcher {...switcher} />
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-[10px]">
        {kpis.map((k) => (
          <KpiCard key={k.label} size="mobile" {...k} />
        ))}
      </div>
      <DailyMovementCard days={days} today={today()} />
      <Card radius={20} className="flex flex-col gap-[12px] p-[16px]">
        <SectionTitle size={17}>Envios por modalidade</SectionTitle>
        <ModalityBreakdown data={modalities} />
      </Card>
      <div className="flex flex-col gap-[10px]">
        <div className="flex items-baseline justify-between">
          <SectionTitle>Transações</SectionTitle>
          <span className="text-[13px] font-bold text-muted">{plural(tx.length, 'registro', 'registros')}</span>
        </div>
        <SegmentedControl label="Filtro" size="sm" options={FILTERS} value={filter} onChange={setFilter} />
        <ListCard>
          {tx.map((t) => (
            <TransactionRow
              key={t.kind + t.id}
              size="sm"
              kind={t.kind}
              title={t.desc}
              subtitle={`${relativeDay(t.date)} · ${kindLabel(t)}`}
              amount={signedAmount(t)}
              mutedAmount={t.kind !== 'Venda'}
              onClick={() => openTx(t)}
            />
          ))}
        </ListCard>
      </div>
    </div>
  );
}

function ReportsWeb({ monthName, subtitle, switcher, kpis, days, modalities, filter, setFilter, tx, exportCsv }: ReportData) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-[22px] px-[32px] py-[28px]">
      <div className="flex items-center gap-[16px]">
        <PageHeader size="web" className="flex-1" eyebrow={subtitle} title={`Relatório de ${monthName}`} />
        <MonthSwitcher size="web" {...switcher} />
        <Button size="h46" icon="download" className="gap-[8px] px-[18px] hover:bg-pink-hover" onClick={exportCsv}>
          Exportar CSV
        </Button>
      </div>
      <div className="grid grid-cols-4 gap-[16px]">
        {kpis.map((k) => (
          <KpiCard key={k.label} {...k} />
        ))}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_320px] gap-[16px]">
        <DailyMovementCard size="web" days={days} today={today()} />
        <Card radius={20} className="flex flex-col gap-[14px] px-[20px] py-[18px]">
          <SectionTitle size={17}>Envios por modalidade</SectionTitle>
          <ModalityBreakdown size="web" data={modalities} />
        </Card>
      </div>
      <TableCard className="min-h-0 flex-1 rounded-[20px]">
        <TableTitleBar
          variant="transacoes"
          title={
            <>
              Transações <TitleCount>· {plural(tx.length, 'registro', 'registros')}</TitleCount>
            </>
          }
          actions={<SegmentedControl label="Filtro" size="compact" options={FILTERS} value={filter} onChange={setFilter} />}
        />
        <TableHeader columns={TABLE_COLUMNS.transacoes} labels={['Data', 'Tipo', 'Descrição', 'Detalhe', 'Valor']} />
        <div className="flex-1 overflow-y-auto">
          {tx.map((t) => (
            <TableRow key={t.kind + t.id} columns={TABLE_COLUMNS.transacoes} onClick={() => openTx(t)}>
              <Cell variant="date">{relativeDay(t.date)}</Cell>
              <span>
                <KindPill kind={t.kind} size="sm" />
              </span>
              <Cell variant="strong">{t.desc}</Cell>
              <Cell variant="muted">{t.detail}</Cell>
              <Cell variant="amount" className={t.kind === 'Venda' ? undefined : 'text-muted'}>
                {signedAmount(t)}
              </Cell>
            </TableRow>
          ))}
        </div>
      </TableCard>
    </div>
  );
}
