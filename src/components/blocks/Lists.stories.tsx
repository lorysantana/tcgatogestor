import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { EmptyState, ListCard } from '@/components/ui/Card';
import { SearchField } from '@/components/ui/SearchField';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { TitleCount } from '@/components/ui/Typography';
import { Button } from '@/components/ui/Button';
import { dateLabel, formatBRL, plural } from '@/lib/format';
import { NOV, TODAY_TX, sum } from '@/mocks/derived';
import { TODAY, YESTERDAY } from '@/mocks/seed';
import { txView } from '@/mocks/transactions';
import { TABLE_COLUMNS } from './constants';
import { Cell, KindIcon, TableCard, TableFooter, TableHeader, TableRow, TableTitleBar, type Density } from './DataTable';
import { KindPill } from '@/components/ui/Pill';
import { TransactionRow } from './TransactionRow';

const meta = {
  title: 'Blocos/Listas e tabelas',
  parameters: { layout: 'centered' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const today = TODAY_TX.map(txView);

export const AtividadeCelular: Story = {
  name: 'TransactionRow (celular)',
  render: () => (
    <div className="flex w-[350px] flex-col gap-[16px]">
      <ListCard>
        {today.slice(0, 4).map((t) => (
          <TransactionRow key={t.id} kind={t.kind} title={t.desc} subtitle={`${t.typeLabel} · ${t.detail}`} amount={t.amount} mutedAmount={!t.positive} onClick={fn()} />
        ))}
      </ListCard>
      <ListCard>
        {today
          .filter((t) => t.kind !== 'Venda')
          .map((t) => (
            <TransactionRow key={t.id} size="md" kind={t.kind} title={t.desc} subtitle={`${t.typeLabel} · ${t.detail}`} amount={t.amount} onClick={fn()} />
          ))}
      </ListCard>
      <ListCard>
        {NOV.tx.slice(0, 4).map(txView).map((t) => (
          <TransactionRow key={t.id} size="sm" kind={t.kind} title={t.desc} subtitle={`${t.dateLabel} · ${t.typeLabel}`} amount={t.amount} mutedAmount={!t.positive} onClick={fn()} />
        ))}
      </ListCard>
      <ListCard>
        <EmptyState>Nenhuma venda ainda.</EmptyState>
      </ListCard>
    </div>
  ),
};

export const GastosWeb: Story = {
  name: 'TransactionRow (web)',
  render: () => (
    <div className="w-[480px] rounded-[22px] border border-solid border-line bg-white p-[18px]">
      {today
        .filter((t) => t.kind !== 'Venda')
        .map((t) => (
          <TransactionRow key={t.id} size="web" kind={t.kind} title={t.desc} subtitle={`${t.typeLabel} · ${t.detail}`} amount={t.amount} onClick={fn()} />
        ))}
    </div>
  ),
};

export const AtividadeWeb: Story = {
  name: 'Atividade de hoje (web)',
  render: () => (
    <TableCard className="w-[660px] rounded-[20px]">
      <TableTitleBar
        variant="atividade"
        title="Atividade de hoje"
        actions={
          <Button variant="link" size="auto" className="px-[6px] py-[1px] text-[14px]">
            Ver relatório do mês
          </Button>
        }
      />
      {today.map((t) => (
        <TableRow key={t.id} columns={TABLE_COLUMNS.atividade} density="atividade" onClick={fn()}>
          <KindIcon kind={t.kind} />
          <Cell variant="strong">{t.desc}</Cell>
          <Cell variant="muted">{t.detail}</Cell>
          <Cell variant="amount" className={t.positive ? undefined : 'text-muted'}>
            {t.amount}
          </Cell>
        </TableRow>
      ))}
    </TableCard>
  ),
};

function SalesTableDemo({ density }: { density: Density }) {
  const [q, setQ] = useState('');
  const rows = NOV.sales
    .filter((x) => !q || x.product.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id));
  return (
    <TableCard className="h-[726px] w-[640px] rounded-[22px]">
      <TableTitleBar
        title={
          <>
            Vendas de novembro <TitleCount>· {plural(rows.length, 'venda', 'vendas')}</TitleCount>
          </>
        }
        actions={<SearchField value={q} onChange={(e) => setQ(e.target.value)} />}
      />
      <TableHeader columns={TABLE_COLUMNS.vendas} labels={['Data', 'Produto', 'Qtd.', 'Observação', 'Valor']} />
      <div className="flex-1 overflow-y-auto">
        {rows.map((x) => (
          <TableRow key={x.id} columns={TABLE_COLUMNS.vendas} density={density} onClick={fn()}>
            <Cell variant="date">{dateLabel(x.date, TODAY, YESTERDAY)}</Cell>
            <Cell variant="strong">{x.product}</Cell>
            <Cell>{x.qty}</Cell>
            <Cell variant="muted">{x.obs || '—'}</Cell>
            <Cell variant="amount">{formatBRL(x.total)}</Cell>
          </TableRow>
        ))}
      </div>
      <TableFooter label="Total do mês" value={formatBRL(sum(rows))} />
    </TableCard>
  );
}

export const VendasDoMes: Story = { name: 'Tabela de vendas (web)', render: () => <SalesTableDemo density="confortavel" /> };
export const VendasCompacta: Story = { name: 'Tabela de vendas (compacta)', render: () => <SalesTableDemo density="compacta" /> };

function TxTableDemo() {
  const [filter, setFilter] = useState<'todas' | 'vendas' | 'gastos'>('todas');
  const rows = NOV.tx.filter((t) => filter === 'todas' || (filter === 'vendas' ? t.kind === 'Venda' : t.kind !== 'Venda')).map(txView);
  return (
    <TableCard className="h-[480px] w-[1056px] rounded-[20px]">
      <TableTitleBar
        variant="transacoes"
        title={
          <>
            Transações <TitleCount>· {plural(rows.length, 'registro', 'registros')}</TitleCount>
          </>
        }
        actions={
          <SegmentedControl
            label="Filtro"
            size="compact"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'todas', label: 'Todas' },
              { value: 'vendas', label: 'Vendas' },
              { value: 'gastos', label: 'Gastos' },
            ]}
          />
        }
      />
      <TableHeader columns={TABLE_COLUMNS.transacoes} labels={['Data', 'Tipo', 'Descrição', 'Detalhe', 'Valor']} />
      <div className="flex-1 overflow-y-auto">
        {rows.map((t) => (
          <TableRow key={t.id} columns={TABLE_COLUMNS.transacoes} onClick={fn()}>
            <Cell variant="date">{t.dateLabel}</Cell>
            <span>
              <KindPill kind={t.kind} size="sm" />
            </span>
            <Cell variant="strong">{t.desc}</Cell>
            <Cell variant="muted">{t.detail}</Cell>
            <Cell variant="amount" className={t.positive ? undefined : 'text-muted'}>
              {t.amount}
            </Cell>
          </TableRow>
        ))}
      </div>
    </TableCard>
  );
}

export const Transacoes: Story = { name: 'Tabela de transações (web)', render: () => <TxTableDemo /> };
