import { useState } from 'react';
import { useNavigate } from 'react-router';
import { today } from '@/api';
import { useAccount, useAccounts, useMonthLedger, useSignIn, useSignOut } from '@/api/hooks';
import { openTx } from '@/app/feedback';
import { AccountPicker, ProfileSheet } from '@/components/blocks/Auth';
import { KPI_TONES, TABLE_COLUMNS } from '@/components/blocks/constants';
import { ActionCard, BalanceCard, DaySummaryCard, ExpenseMonthCard, KpiCard } from '@/components/blocks/Dashboard';
import { Cell, KindIcon, TableCard, TableRow, TableTitleBar } from '@/components/blocks/DataTable';
import { Greeting } from '@/components/blocks/Greeting';
import { BottomSheet } from '@/components/blocks/Overlay';
import { TransactionRow } from '@/components/blocks/TransactionRow';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { ListCard } from '@/components/ui/Card';
import { SectionTitle } from '@/components/ui/Typography';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { monthName, monthOf, weekdayDate } from '@/lib/dates';
import { formatBRL, plural } from '@/lib/format';
import { kindLabel, onDay, signedAmount, toTransactions, totals } from '@/lib/ledger';

function useHome() {
  const day = today();
  const month = monthOf(day);
  const ledger = useMonthLedger(month);
  const todayLedger = onDay(ledger, day);
  return {
    account: useAccount(),
    date: weekdayDate(day),
    monthName: monthName(month),
    today: todayLedger,
    dayTotals: totals(todayLedger),
    monthTotals: totals(ledger),
    activity: toTransactions(todayLedger).slice(0, 8),
  };
}

type HomeData = ReturnType<typeof useHome>;

export function HomeScreen() {
  const data = useHome();
  return useIsDesktop() ? <HomeWeb {...data} /> : <HomeMobile {...data} />;
}

function HomeMobile({ account, date, today: t, dayTotals, activity }: HomeData) {
  const navigate = useNavigate();
  const accounts = useAccounts();
  const signIn = useSignIn();
  const signOut = useSignOut();
  const [sheet, setSheet] = useState<'profile' | 'accounts' | null>(null);
  const close = () => setSheet(null);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-[18px] overflow-x-hidden overflow-y-auto px-[20px] pt-[8px] pb-[24px]">
      <div className="flex items-center justify-between">
        <Greeting name={account.name} date={date} />
        <button type="button" aria-label="Perfil" onClick={() => setSheet('profile')} className="rounded-full border-none bg-transparent p-0 text-ink">
          <Avatar name={account.name} size={46} />
        </button>
      </div>
      <DaySummaryCard
        sales={{ value: formatBRL(dayTotals.sales), sub: plural(t.sales.length, 'venda', 'vendas'), onClick: () => navigate('/vendas') }}
        expenses={{ value: formatBRL(dayTotals.spent), sub: plural(t.ships.length + t.buys.length, 'lançamento', 'lançamentos'), onClick: () => navigate('/gastos') }}
        net={formatBRL(dayTotals.net)}
      />
      <ActionCard tone="pink" icon="point_of_sale" title="Nova venda física" description="Produto, qtd. e valor em segundos" onClick={() => navigate('/vendas/nova')} />
      <ActionCard tone="teal" icon="payments" title="Registrar gasto" description="Correios ou compra de cartas" onClick={() => navigate('/gastos')} />
      <div className="flex flex-col gap-[10px]">
        <div className="flex items-baseline justify-between">
          <SectionTitle>Atividade de hoje</SectionTitle>
          <Button variant="link" size="auto" className="text-[14px]" onClick={() => navigate('/relatorios')}>
            Ver relatório
          </Button>
        </div>
        <ListCard>
          {activity.map((tx) => (
            <TransactionRow
              key={tx.kind + tx.id}
              kind={tx.kind}
              title={tx.desc}
              subtitle={`${kindLabel(tx)} · ${tx.detail}`}
              amount={signedAmount(tx)}
              mutedAmount={tx.kind !== 'Venda'}
              onClick={() => openTx(tx)}
            />
          ))}
        </ListCard>
      </div>

      <BottomSheet open={sheet === 'profile'} onClose={close} label="Perfil">
        <ProfileSheet account={account} onSwitchAccount={() => setSheet('accounts')} onLogout={() => signOut.mutate()} />
      </BottomSheet>
      <BottomSheet open={sheet === 'accounts'} onClose={close} label="Escolha uma conta">
        <AccountPicker accounts={accounts} onSelect={(a) => signIn.mutate(a.email, { onSuccess: close })} />
      </BottomSheet>
    </div>
  );
}

function HomeWeb({ account, date, monthName, today: t, dayTotals, monthTotals, activity }: HomeData) {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-[22px] overflow-y-auto px-[32px] py-[28px]">
      <div className="flex items-center gap-[16px]">
        <Greeting size="web" name={account.name} date={date} className="flex-1" />
        <Button size="h50" variant="teal" icon="payments" onClick={() => navigate('/gastos')}>
          Registrar gasto
        </Button>
        <Button size="h50" shadow="cta-sm" icon="point_of_sale" className="hover:bg-pink-hover" onClick={() => navigate('/vendas/nova')}>
          Nova venda física
        </Button>
      </div>
      <div className="grid grid-cols-4 gap-[16px]">
        <KpiCard tone={KPI_TONES.vendas} label="Vendas hoje" value={formatBRL(dayTotals.sales)} sub={plural(t.sales.length, 'venda', 'vendas')} onClick={() => navigate('/vendas')} />
        <KpiCard tone={KPI_TONES.correios} label="Correios hoje" value={formatBRL(dayTotals.ship)} sub={plural(t.ships.length, 'despacho', 'despachos')} onClick={() => navigate('/gastos')} />
        <KpiCard tone={KPI_TONES.compras} label="Compras hoje" value={formatBRL(dayTotals.buy)} sub={plural(t.buys.length, 'compra', 'compras')} onClick={() => navigate('/gastos?tipo=compra')} />
        <KpiCard tone={KPI_TONES.saldo} label="Saldo de hoje" value={formatBRL(dayTotals.net)} sub="Vendas − gastos" onClick={() => navigate('/relatorios')} />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_380px] items-start gap-[16px]">
        <TableCard className="rounded-[20px]">
          <TableTitleBar
            variant="atividade"
            title="Atividade de hoje"
            actions={
              <Button variant="link" size="auto" className="px-[6px] py-[1px] text-[14px]" onClick={() => navigate('/relatorios')}>
                Ver relatório do mês
              </Button>
            }
          />
          {activity.map((tx) => (
            <TableRow key={tx.kind + tx.id} columns={TABLE_COLUMNS.atividade} density="atividade" onClick={() => openTx(tx)}>
              <KindIcon kind={tx.kind} />
              <Cell variant="strong">{tx.desc}</Cell>
              <Cell variant="muted">{tx.detail}</Cell>
              <Cell variant="amount" className={tx.kind === 'Venda' ? undefined : 'text-muted'}>
                {signedAmount(tx)}
              </Cell>
            </TableRow>
          ))}
        </TableCard>
        <div className="flex flex-col gap-[16px]">
          <ExpenseMonthCard month={monthName} ship={formatBRL(monthTotals.ship)} buy={formatBRL(monthTotals.buy)} onClick={() => navigate('/gastos')} />
          <BalanceCard label={`Saldo do balcão em ${monthName}`} value={formatBRL(monthTotals.net)} onClick={() => navigate('/relatorios')} />
        </div>
      </div>
    </div>
  );
}
