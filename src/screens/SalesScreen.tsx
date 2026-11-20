import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { relativeDay, today, yesterday } from '@/api';
import { useMonthLedger, useRecentProducts } from '@/api/hooks';
import { openTx, showToast } from '@/app/feedback';
import { TABLE_COLUMNS } from '@/components/blocks/constants';
import { SalesTotalBanner } from '@/components/blocks/Dashboard';
import { Cell, TableCard, TableFooter, TableHeader, TableRow, TableTitleBar } from '@/components/blocks/DataTable';
import { MobileTopBar } from '@/components/blocks/Navigation';
import { ProductSuggestions } from '@/components/blocks/ProductSuggestions';
import { SaleSuccess } from '@/components/blocks/SuccessState';
import { TransactionRow } from '@/components/blocks/TransactionRow';
import { Button } from '@/components/ui/Button';
import { Card, EmptyState, ListCard } from '@/components/ui/Card';
import { DateQuickPick } from '@/components/ui/DateQuickPick';
import { Field, FieldHint, FieldLabel } from '@/components/ui/Field';
import { MoneyHeroInput, MoneyInput } from '@/components/ui/MoneyInput';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { SearchField } from '@/components/ui/SearchField';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Textarea } from '@/components/ui/Textarea';
import { TextInput } from '@/components/ui/TextInput';
import { PageHeader, SectionTitle, TitleCount } from '@/components/ui/Typography';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { capitalize, monthName, monthOf } from '@/lib/dates';
import { formatBRL, plural } from '@/lib/format';
import { newestFirst, saleTx, signedAmount, sumBy } from '@/lib/ledger';
import type { Sale } from '@/lib/types';
import { useSaleDraft } from './drafts';

/** Estado de navegação: a web foca o produto ao chegar por "Nova venda física". */
interface SalesNavState {
  focusProduct?: boolean;
  sale?: Sale;
}

const focus = (el: HTMLInputElement | null) => el?.focus({ preventScroll: true });

/* ---------- /vendas ---------- */

export function SalesScreen() {
  return useIsDesktop() ? <SalesWeb /> : <SalesMobile />;
}

function SalesMobile() {
  const navigate = useNavigate();
  const day = today();
  const month = monthOf(day);
  const ledger = useMonthLedger(month);
  const [scope, setScope] = useState<'hoje' | 'mes'>('hoje');
  const sales = (scope === 'hoje' ? ledger.sales.filter((x) => x.date === day) : ledger.sales).toSorted(newestFirst);
  const name = monthName(month);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 flex-col gap-[16px] overflow-x-hidden overflow-y-auto px-[20px] pt-[4px] pb-[20px]">
        <PageHeader eyebrow="Vendas físicas" title="Vendas" />
        <SegmentedControl
          label="Período"
          value={scope}
          onChange={setScope}
          options={[
            { value: 'hoje', label: 'Hoje' },
            { value: 'mes', label: capitalize(name) },
          ]}
        />
        <SalesTotalBanner
          label={scope === 'hoje' ? 'Total de hoje' : `Total de ${name}`}
          total={formatBRL(sumBy(sales, (x) => x.total))}
          count={plural(sales.length, 'venda', 'vendas')}
          items={sumBy(sales, (x) => x.qty) + ' itens'}
        />
        <ListCard>
          {sales.length === 0 && <EmptyState>Nenhuma venda ainda.</EmptyState>}
          {sales.map(saleTx).map((tx) => (
            <TransactionRow key={tx.id} kind="Venda" title={tx.desc} subtitle={`${relativeDay(tx.date)} · ${tx.detail}`} amount={signedAmount(tx)} onClick={() => openTx(tx)} />
          ))}
        </ListCard>
      </div>
      <div className="shrink-0 px-[20px] pt-[10px] pb-[12px]">
        <Button size="h58" block shadow="cta" icon="add" onClick={() => navigate('/vendas/nova')}>
          Nova venda física
        </Button>
      </div>
    </div>
  );
}

function SalesWeb() {
  const month = monthOf(today());
  const ledger = useMonthLedger(month);
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const sales = ledger.sales.filter((x) => !q || x.product.toLowerCase().includes(q)).toSorted(newestFirst);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-[20px] px-[32px] py-[28px]">
      <PageHeader size="web" eyebrow="Balcão da loja física" title="Vendas" />
      <div className="grid min-h-0 flex-1 grid-cols-[400px_minmax(0,1fr)] gap-[16px]">
        <SaleFormWeb />
        <TableCard className="min-h-0 rounded-[22px]">
          <TableTitleBar
            title={
              <>
                Vendas de {monthName(month)} <TitleCount>· {plural(sales.length, 'venda', 'vendas')}</TitleCount>
              </>
            }
            actions={<SearchField value={query} onChange={(e) => setQuery(e.target.value)} />}
          />
          <TableHeader columns={TABLE_COLUMNS.vendas} labels={['Data', 'Produto', 'Qtd.', 'Observação', 'Valor']} />
          <div className="flex-1 overflow-y-auto">
            {sales.map((x) => (
              <TableRow key={x.id} columns={TABLE_COLUMNS.vendas} onClick={() => openTx(saleTx(x))}>
                <Cell variant="date">{relativeDay(x.date)}</Cell>
                <Cell variant="strong">{x.product}</Cell>
                <Cell>{x.qty}</Cell>
                <Cell variant="muted">{x.obs || '—'}</Cell>
                <Cell variant="amount">{formatBRL(x.total)}</Cell>
              </TableRow>
            ))}
          </div>
          <TableFooter label="Total do mês" value={formatBRL(sumBy(sales, (x) => x.total))} />
        </TableCard>
      </div>
    </div>
  );
}

function SaleFormWeb() {
  const { draft, set, ready, unitHint, submitLabel, submit } = useSaleDraft();
  const recent = useRecentProducts();
  const productRef = useRef<HTMLInputElement>(null);
  const { state } = useLocation() as { state: SalesNavState | null };
  const id = useId();

  useEffect(() => {
    if (state?.focusProduct) focus(productRef.current);
  }, [state]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const sale = await submit();
    if (!sale) return;
    showToast(`Venda registrada · ${formatBRL(sale.total)}`);
    focus(productRef.current);
  };

  return (
    <Card radius={22} className="flex flex-col gap-[16px] overflow-y-auto p-[20px]">
      <form noValidate onSubmit={onSubmit} className="contents">
        <SectionTitle size={19}>Nova venda física</SectionTitle>
        <Field>
          <FieldLabel htmlFor={`${id}-product`}>Produto / carta</FieldLabel>
          <TextInput ref={productRef} id={`${id}-product`} size={50} placeholder="Ex.: Booster, Pikachu ex SIR…" value={draft.product} onChange={(e) => set({ product: e.target.value })} />
          <ProductSuggestions size="web" products={recent} selected={draft.product} onPick={(product) => set({ product })} />
        </Field>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-[12px]">
          <Field className="min-w-0">
            <FieldLabel htmlFor={`${id}-value`}>Valor total</FieldLabel>
            <MoneyInput id={`${id}-value`} size={56} value={draft.cents} onValueChange={(cents) => set({ cents })} />
          </Field>
          <Field>
            <FieldLabel>Quantidade</FieldLabel>
            <QuantityStepper size="sm" value={draft.qty} onChange={(qty) => set({ qty })} />
          </Field>
        </div>
        <FieldHint className="mt-[-8px]">{unitHint}</FieldHint>
        <Field>
          <FieldLabel>Data</FieldLabel>
          <DateQuickPick size="sm" value={draft.date} onChange={(date) => set({ date })} today={today()} yesterday={yesterday()} />
        </Field>
        <Field>
          <FieldLabel optional htmlFor={`${id}-obs`}>
            Observações
          </FieldLabel>
          <Textarea id={`${id}-obs`} size="sm" placeholder="Ex.: pagou no Pix, cliente fiel…" value={draft.obs} onChange={(e) => set({ obs: e.target.value })} />
        </Field>
        <Button type="submit" size="h56" block icon="check_circle" disabled={!ready} className="mt-auto">
          {submitLabel}
        </Button>
      </form>
    </Card>
  );
}

/* ---------- /vendas/nova (celular; na web vira o formulário da tela de vendas) ---------- */

export function NewSaleScreen() {
  const desktop = useIsDesktop();
  if (desktop) return <Navigate to="/vendas" replace state={{ focusProduct: true } satisfies SalesNavState} />;
  return <NewSaleMobile />;
}

function NewSaleMobile() {
  const navigate = useNavigate();
  const location = useLocation();
  const { draft, set, ready, unitHint, submitLabel, submit } = useSaleDraft();
  const recent = useRecentProducts();
  const [obsOpen, setObsOpen] = useState(false);
  const productRef = useRef<HTMLInputElement>(null);
  const id = useId();

  useEffect(() => focus(productRef.current), []);

  // Volta para a tela anterior do app; se a pessoa abriu o link direto, vai para o Início.
  const back = () => (location.key === 'default' ? navigate('/') : navigate(-1));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const sale = await submit();
    if (sale) navigate('/vendas/registrada', { replace: true, state: { sale } satisfies SalesNavState });
  };

  return (
    <form noValidate onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
      <MobileTopBar title="Nova venda física" onBack={back} />
      <div className="flex min-h-0 flex-1 flex-col gap-[20px] overflow-x-hidden overflow-y-auto px-[20px] pt-[8px] pb-[20px]">
        <Field>
          <FieldLabel size="md" htmlFor={`${id}-product`}>
            Produto / carta
          </FieldLabel>
          <TextInput ref={productRef} id={`${id}-product`} placeholder="Ex.: Booster, Pikachu ex SIR…" value={draft.product} onChange={(e) => set({ product: e.target.value })} />
          <ProductSuggestions products={recent} selected={draft.product} onPick={(product) => set({ product })} />
        </Field>
        <Field>
          <FieldLabel size="md" htmlFor={`${id}-value`}>
            Valor total
          </FieldLabel>
          <MoneyHeroInput id={`${id}-value`} value={draft.cents} onValueChange={(cents) => set({ cents })} hint={unitHint} />
        </Field>
        <div className="flex items-center justify-between gap-[12px]">
          <FieldLabel size="md">Quantidade</FieldLabel>
          <QuantityStepper value={draft.qty} onChange={(qty) => set({ qty })} />
        </div>
        <Field>
          <FieldLabel size="md">Data</FieldLabel>
          <DateQuickPick value={draft.date} onChange={(date) => set({ date })} today={today()} yesterday={yesterday()} />
        </Field>
        {obsOpen ? (
          <Field>
            <FieldLabel size="md" optional htmlFor={`${id}-obs`}>
              Observações
            </FieldLabel>
            <Textarea id={`${id}-obs`} placeholder="Ex.: pagou no Pix, cliente fiel…" value={draft.obs} onChange={(e) => set({ obs: e.target.value })} />
          </Field>
        ) : (
          <Button variant="link" size="auto" icon="add_circle" className="gap-[6px] self-start text-[15px]" onClick={() => setObsOpen(true)}>
            Adicionar observação
          </Button>
        )}
      </div>
      <div className="shrink-0 border-t border-solid border-line bg-surface px-[20px] pt-[12px] pb-[30px]">
        <Button type="submit" size="h64" block shadow="cta" icon="check_circle" disabled={!ready}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

/* ---------- /vendas/registrada (celular) ---------- */

export function SaleSuccessScreen() {
  const navigate = useNavigate();
  const sale = (useLocation().state as SalesNavState | null)?.sale;
  const desktop = useIsDesktop();
  if (desktop) return <Navigate to="/vendas" replace />;
  if (!sale) return <Navigate to="/vendas/nova" replace />;
  return (
    <SaleSuccess
      total={formatBRL(sale.total)}
      description={`${sale.product} · ${sale.qty} un.`}
      onNewSale={() => navigate('/vendas/nova', { replace: true })}
      onSeeSales={() => navigate('/vendas')}
      onHome={() => navigate('/')}
    />
  );
}
