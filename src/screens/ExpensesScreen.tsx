import { useId, type FormEvent } from 'react';
import { useSearchParams } from 'react-router';
import { today, yesterday } from '@/api';
import { useMonthLedger } from '@/api/hooks';
import { openTx, showToast } from '@/app/feedback';
import { ExpenseTodayBanner, MiniStat } from '@/components/blocks/Dashboard';
import { ModalityBreakdown, ModalityPicker } from '@/components/blocks/Report';
import { TransactionRow } from '@/components/blocks/TransactionRow';
import { Button, type ButtonProps } from '@/components/ui/Button';
import { Card, EmptyState, ListCard } from '@/components/ui/Card';
import { DateQuickPick } from '@/components/ui/DateQuickPick';
import { Field, FieldHint, FieldLabel } from '@/components/ui/Field';
import { MoneyInput } from '@/components/ui/MoneyInput';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { SegmentedControl, type SegmentedOption } from '@/components/ui/SegmentedControl';
import { Textarea } from '@/components/ui/Textarea';
import { TextInput } from '@/components/ui/TextInput';
import { PageHeader, SectionTitle } from '@/components/ui/Typography';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { dayMonth, monthOf } from '@/lib/dates';
import { formatBRL, plural } from '@/lib/format';
import { kindLabel, modalityTotals, onDay, signedAmount, toTransactions, totals } from '@/lib/ledger';
import { useBuyDraft, useShipDraft, type BuyDraft, type ShipDraft } from './drafts';

type ExpenseKind = 'correios' | 'compra';

const KINDS: SegmentedOption<ExpenseKind>[] = [
  { value: 'correios', label: 'Correios', icon: 'local_shipping' },
  { value: 'compra', label: 'Compra de cartas', icon: 'style' },
];

function useExpenses() {
  // O tipo fica na URL (/gastos?tipo=compra) para os atalhos do Início abrirem a aba certa.
  const [params, setParams] = useSearchParams();
  const day = today();
  const ledger = useMonthLedger(monthOf(day));
  const todayLedger = onDay(ledger, day);
  return {
    kind: (params.get('tipo') === 'compra' ? 'compra' : 'correios') as ExpenseKind,
    setKind: (k: ExpenseKind) => setParams(k === 'compra' ? { tipo: k } : {}, { replace: true }),
    day,
    today: todayLedger,
    dayTotals: totals(todayLedger),
    monthTotals: totals(ledger),
    rows: toTransactions({ ...todayLedger, sales: [] }),
    modalities: modalityTotals(ledger.ships),
    // Os rascunhos ficam aqui para sobreviver à troca entre Correios e Compra de cartas.
    ship: useShipDraft(),
    buy: useBuyDraft(),
  };
}

type ExpensesData = ReturnType<typeof useExpenses>;

export function ExpensesScreen() {
  const data = useExpenses();
  return useIsDesktop() ? <ExpensesWeb {...data} /> : <ExpensesMobile {...data} />;
}

function ExpensesMobile({ kind, setKind, day, today: t, dayTotals, rows, ship, buy }: ExpensesData) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-[18px] overflow-x-hidden overflow-y-auto px-[20px] pt-[4px] pb-[24px]">
      <PageHeader eyebrow={`Gastos de hoje · ${dayMonth(day)}`} title="Gastos" />
      <ExpenseTodayBanner total={formatBRL(dayTotals.spent)} shipLabel={plural(t.ships.length, 'despacho', 'despachos')} buyLabel={plural(t.buys.length, 'compra', 'compras')} />
      <SegmentedControl label="Tipo de gasto" size="lg" options={KINDS} value={kind} onChange={setKind} />
      <Card radius={24} className="flex flex-col gap-[14px] p-[16px]">
        {kind === 'correios' ? <ShipForm form={ship} /> : <BuyForm form={buy} />}
      </Card>
      <div className="flex flex-col gap-[10px]">
        <SectionTitle>Lançados hoje</SectionTitle>
        <ListCard>
          {rows.length === 0 && <EmptyState className="py-[16px] text-[14px]">Nenhum gasto lançado hoje.</EmptyState>}
          {rows.map((tx) => (
            <TransactionRow key={tx.kind + tx.id} size="md" kind={tx.kind} title={tx.desc} subtitle={`${kindLabel(tx)} · ${tx.detail}`} amount={signedAmount(tx)} onClick={() => openTx(tx)} />
          ))}
        </ListCard>
      </div>
    </div>
  );
}

function ExpensesWeb({ kind, setKind, day, dayTotals, monthTotals, rows, modalities, ship, buy }: ExpensesData) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-[20px] px-[32px] py-[28px]">
      <div className="flex items-end gap-[16px]">
        <PageHeader size="web" className="flex-1" eyebrow={`Correios e compras de cartas · ${dayMonth(day)}`} title="Gastos" />
        <div className="flex gap-[10px]">
          <MiniStat tone="teal" label="Gasto hoje" value={formatBRL(dayTotals.spent)} />
          <MiniStat tone="teal-soft" label="Correios no mês" value={formatBRL(monthTotals.ship)} />
          <MiniStat tone="amber" label="Compras no mês" value={formatBRL(monthTotals.buy)} />
        </div>
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-[16px]">
        <Card radius={22} className="flex flex-col gap-[14px] overflow-y-auto p-[18px]">
          <SegmentedControl label="Tipo de gasto" size="web" options={KINDS} value={kind} onChange={setKind} />
          <div className="flex flex-col gap-[14px]">{kind === 'correios' ? <ShipForm web form={ship} /> : <BuyForm web form={buy} />}</div>
        </Card>
        <div className="flex min-h-0 flex-col gap-[16px]">
          <Card radius={22} className="flex min-h-0 flex-1 flex-col gap-[6px] overflow-y-auto p-[18px]">
            <SectionTitle>Lançados hoje</SectionTitle>
            {rows.length === 0 && <EmptyState className="py-[12px] text-left text-[14px]">Nenhum gasto lançado hoje.</EmptyState>}
            {rows.map((tx) => (
              <TransactionRow key={tx.kind + tx.id} size="web" kind={tx.kind} title={tx.desc} subtitle={`${kindLabel(tx)} · ${tx.detail}`} amount={signedAmount(tx)} onClick={() => openTx(tx)} />
            ))}
          </Card>
          <Card radius={22} className="flex flex-col gap-[12px] p-[18px]">
            <SectionTitle>Correios no mês, por modalidade</SectionTitle>
            <ModalityBreakdown size="gastos" data={modalities} />
          </Card>
        </div>
      </div>
    </div>
  );
}

interface FormProps<D> {
  form: D;
  web?: boolean;
}

/** Botão de envio: na web tem raio 16, ícone 22 e espaço 8 (h54); no celular, h60. */
const submitProps = (web?: boolean): ButtonProps => (web ? { size: 'h54', iconSize: 22, className: 'gap-[8px] rounded-[16px]' } : { size: 'h60' });

function ShipForm({ form, web }: FormProps<ShipDraft>) {
  const { draft, set, ready, submitLabel, submit } = form;
  const id = useId();
  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const ship = await submit();
    if (ship) showToast(`Despacho registrado · ${formatBRL(ship.cost)}`);
  };
  return (
    <form noValidate onSubmit={onSubmit} className="contents">
      <SectionTitle>Registrar despacho do dia</SectionTitle>
      <ModalityPicker size={web ? 'web' : 'mobile'} value={draft.mod} onChange={(mod, cents) => set({ mod, cents })} />
      <Field gap={6}>
        <FieldLabel htmlFor={id}>Valor pago na agência</FieldLabel>
        <MoneyInput id={id} tone="teal" size={web ? 54 : 62} tabular={!web} value={draft.cents} onValueChange={(cents) => set({ cents })} />
      </Field>
      <Button type="submit" block icon="local_post_office" disabled={!ready} {...submitProps(web)}>
        {submitLabel}
      </Button>
    </form>
  );
}

function BuyForm({ form, web }: FormProps<BuyDraft>) {
  const { draft, set, ready, unitHint, submitLabel, submit } = form;
  const id = useId();
  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const buy = await submit();
    if (buy) showToast(`Compra registrada · ${formatBRL(buy.total)}`);
  };
  const value = <MoneyInput id={`${id}-value`} tone="amber" size={web ? 54 : 62} value={draft.cents} onValueChange={(cents) => set({ cents })} />;
  const qty = <QuantityStepper size={web ? 'xs' : 'md'} tone="amber" max={999} value={draft.qty} onChange={(q) => set({ qty: q })} />;

  return (
    <form noValidate onSubmit={onSubmit} className="contents">
      <SectionTitle>Registrar compra de cartas</SectionTitle>
      <Field gap={6}>
        <FieldLabel htmlFor={`${id}-product`}>Carta</FieldLabel>
        <TextInput id={`${id}-product`} size={web ? 48 : 54} tone="amber" placeholder="Ex.: Charizard ex, lote de comuns…" value={draft.product} onChange={(e) => set({ product: e.target.value })} />
      </Field>
      {web ? (
        <>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-[12px]">
            <Field gap={6} className="min-w-0">
              <FieldLabel htmlFor={`${id}-value`}>Valor pago</FieldLabel>
              {value}
            </Field>
            <Field gap={6}>
              <FieldLabel>Quantidade</FieldLabel>
              {qty}
            </Field>
          </div>
          <FieldHint className="mt-[-8px]">{unitHint}</FieldHint>
        </>
      ) : (
        <>
          <Field gap={6}>
            <FieldLabel htmlFor={`${id}-value`}>Valor pago</FieldLabel>
            {value}
            <FieldHint>{unitHint}</FieldHint>
          </Field>
          <div className="flex items-center justify-between gap-[12px]">
            <FieldLabel>Quantidade</FieldLabel>
            {qty}
          </div>
        </>
      )}
      <Field gap={6}>
        <FieldLabel>Data</FieldLabel>
        <DateQuickPick size={web ? 'xs' : 'md'} tone="amber" value={draft.date} onChange={(date) => set({ date })} today={today()} yesterday={yesterday()} />
      </Field>
      <Field gap={6}>
        <FieldLabel optional htmlFor={`${id}-obs`}>
          Observações
        </FieldLabel>
        <Textarea id={`${id}-obs`} size={web ? 'xs' : 'md'} placeholder="Ex.: comprada de cliente no balcão" value={draft.obs} onChange={(e) => set({ obs: e.target.value })} />
      </Field>
      <Button type="submit" variant="amber" block icon="style" disabled={!ready} {...submitProps(web)}>
        {submitLabel}
      </Button>
    </form>
  );
}
