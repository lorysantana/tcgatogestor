import type { ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { Pill } from '@/components/ui/Pill';
import { cn } from '@/lib/cn';
import type { KpiTone } from './constants';

/* ---------- Início (celular) ---------- */

export interface StatTileProps {
  tone: 'pink' | 'teal';
  label: string;
  value: string;
  sub: string;
  onClick?: () => void;
}

/** Quadro "Vendas hoje" (rosa) ou "Gastos hoje" (azul) do Início no celular. */
export function StatTile({ tone, label, value, sub, onClick }: StatTileProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn('flex flex-col gap-[4px] rounded-[18px] border-none p-[14px] text-left text-ink', tone === 'pink' ? 'bg-pink-soft' : 'bg-teal-soft')}
    >
      <span className={cn('text-[13px] font-extrabold', tone === 'pink' ? 'text-pink-ink' : 'text-teal-ink')}>{label}</span>
      <span className="font-display text-[22px] font-semibold tabular-nums">{value}</span>
      <span className="text-[13px] text-muted">{sub}</span>
    </button>
  );
}

export interface DaySummaryCardProps {
  sales: Omit<StatTileProps, 'tone' | 'label'>;
  expenses: Omit<StatTileProps, 'tone' | 'label'>;
  /** Saldo do balcão já formatado. */
  net: string;
}

/** Resumo do dia no Início do celular: vendas, gastos e saldo do balcão. */
export function DaySummaryCard({ sales, expenses, net }: DaySummaryCardProps) {
  return (
    <div className="flex flex-col gap-[14px] rounded-[24px] border border-solid border-line bg-white p-[18px]">
      <div className="grid grid-cols-2 gap-[12px]">
        <StatTile tone="pink" label="Vendas hoje" {...sales} />
        <StatTile tone="teal" label="Gastos hoje" {...expenses} />
      </div>
      <div className="flex justify-between px-[4px] text-[15px]">
        <span className="font-bold text-muted">Saldo do balcão</span>
        <span className="font-black tabular-nums">{net}</span>
      </div>
    </div>
  );
}

export interface ActionCardProps {
  tone: 'pink' | 'teal';
  icon: string;
  title: string;
  description: string;
  onClick: () => void;
}

/** Atalho grande do Início no celular ("Nova venda física", "Registrar gasto"). */
export function ActionCard({ tone, icon, title, description, onClick }: ActionCardProps) {
  const pink = tone === 'pink';
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex items-center gap-[16px] rounded-[26px] text-left active:scale-[.98]',
        pink ? 'border-none bg-pink p-[20px] text-white shadow-cta-lg' : 'border-2 border-solid border-teal-light bg-teal-soft p-[18px] text-ink',
      )}
    >
      <span
        className={cn(
          'flex size-[60px] shrink-0 items-center justify-center rounded-[20px]',
          pink ? 'bg-[rgba(255,255,255,.22)]' : 'bg-teal text-white',
        )}
      >
        <Icon name={icon} size={pink ? 34 : 32} />
      </span>
      <span className="flex flex-1 flex-col gap-[2px]">
        <span className={cn('font-display font-semibold', pink ? 'text-[21px]' : 'text-[20px]')}>{title}</span>
        <span className={cn('text-[14px] font-semibold', !pink && 'text-teal-ink')}>{description}</span>
      </span>
      <Icon name="arrow_forward" size={28} className={pink ? undefined : 'text-teal-ink'} />
    </button>
  );
}

/* ---------- Indicadores ---------- */



export interface KpiCardProps {
  tone: KpiTone;
  label: string;
  value: string;
  /** Linha de apoio (só na web). */
  sub?: string;
  /** mobile = 2 colunas nos Relatórios do celular; web = 4 colunas. */
  size?: 'mobile' | 'web';
  /** Na web, o Início usa o indicador como botão (borda rosa no hover). */
  onClick?: () => void;
}

/** Indicador com ícone, rótulo e valor (vendas físicas, Correios, compras, saldo). */
export function KpiCard({ tone, label, value, sub, size = 'web', onClick }: KpiCardProps) {
  const badge = (px: number, fs: number) => (
    <span
      className="flex items-center justify-center rounded-[10px] font-icon"
      style={{ width: px, height: px, background: tone.bg, color: tone.fg, fontSize: fs }}
      aria-hidden="true"
    >
      <Icon name={tone.icon} />
    </span>
  );

  if (size === 'mobile') {
    return (
      <div className="flex min-w-0 flex-col gap-[6px] rounded-[18px] border border-solid border-line bg-white p-[14px]">
        {badge(30, 18)}
        <span className="text-[13px] font-extrabold text-muted">{label}</span>
        <span className="font-display text-[20px] font-semibold tabular-nums">{value}</span>
      </div>
    );
  }

  const body = (
    <>
      <span className="flex items-center gap-[8px]">
        {badge(32, 19)}
        <span className="text-[14px] font-extrabold text-muted">{label}</span>
      </span>
      <span className="font-display text-[28px] font-semibold tabular-nums">{value}</span>
      {sub && <span className="text-[13px] text-muted">{sub}</span>}
    </>
  );
  const box = 'flex flex-col gap-[8px] rounded-[20px] border border-solid border-line bg-white p-[18px] text-ink';
  return onClick ? (
    <button type="button" onClick={onClick} className={cn(box, 'text-left hover:border-pink-light')}>
      {body}
    </button>
  ) : (
    <div className={box}>{body}</div>
  );
}

/* ---------- Banners de total ---------- */

export interface SalesTotalBannerProps {
  label: string;
  total: string;
  count: string;
  items: string;
}

/** Faixa rosa com o total de vendas (lista de vendas do celular). */
export function SalesTotalBanner({ label, total, count, items }: SalesTotalBannerProps) {
  return (
    <div className="flex items-center gap-[12px] rounded-[22px] bg-pink-soft px-[18px] py-[16px]">
      <div className="flex flex-1 flex-col gap-[2px]">
        <span className="text-[13px] font-extrabold text-pink-ink">{label}</span>
        <span className="font-display text-[28px] font-semibold tabular-nums">{total}</span>
      </div>
      <div className="flex flex-col items-end gap-[2px] text-[13px] font-bold text-muted">
        <span>{count}</span>
        <span>{items}</span>
      </div>
    </div>
  );
}

export interface ExpenseTodayBannerProps {
  total: string;
  shipLabel: string;
  buyLabel: string;
}

/** Faixa azul "Gasto hoje" com contadores de despachos e compras (Gastos no celular). */
export function ExpenseTodayBanner({ total, shipLabel, buyLabel }: ExpenseTodayBannerProps) {
  return (
    <div className="flex items-center gap-[14px] rounded-[24px] bg-teal p-[18px] text-teal-deep">
      <div className="flex flex-1 flex-col gap-[2px]">
        <span className="text-[13px] font-extrabold">Gasto hoje</span>
        <span className="font-display text-[30px] font-semibold text-teal-night tabular-nums">{total}</span>
      </div>
      <div className="flex flex-col items-end gap-[6px]">
        <Pill variant="count">{shipLabel}</Pill>
        <Pill variant="count-amber">{buyLabel}</Pill>
      </div>
    </div>
  );
}

export interface MiniStatProps {
  tone: 'teal' | 'teal-soft' | 'amber';
  label: string;
  value: string;
}

const MINI = {
  teal: { box: 'bg-teal text-teal-deep', value: 'text-teal-night' },
  'teal-soft': { box: 'bg-teal-soft text-teal-ink', value: 'text-ink' },
  amber: { box: 'bg-amber-soft text-amber-ink', value: 'text-ink' },
} as const;

/** Mini indicador do cabeçalho de Gastos na web ("Gasto hoje", "Correios no mês", "Compras no mês"). */
export function MiniStat({ tone, label, value }: MiniStatProps) {
  return (
    <div className={cn('flex flex-col rounded-[16px] px-[16px] py-[10px]', MINI[tone].box)}>
      <span className="text-[12px] font-extrabold">{label}</span>
      <span className={cn('font-display text-[20px] font-semibold', MINI[tone].value)}>{value}</span>
    </div>
  );
}

/* ---------- Cartões laterais do Início (web) ---------- */

export interface ExpenseMonthCardProps {
  month: string;
  ship: string;
  buy: string;
  onClick: () => void;
}

function ExpenseLine({ icon, bg, fg, label, value, divider }: { icon: string; bg: string; fg: string; label: string; value: string; divider?: boolean }) {
  return (
    <div className={cn('flex items-center gap-[10px] py-[6px]', divider && 'border-b border-solid border-row')}>
      <span
        aria-hidden="true"
        className="flex size-[34px] shrink-0 items-center justify-center rounded-[11px] font-icon text-[19px]"
        style={{ background: bg, color: fg }}
      >
        <Icon name={icon} />
      </span>
      <span className="flex-1 text-[14px] font-extrabold">{label}</span>
      <span className="text-[14px] font-black tabular-nums">{value}</span>
    </div>
  );
}

/** "Gastos de novembro" com Correios e compras de cartas (Início web). */
export function ExpenseMonthCard({ month, ship, buy, onClick }: ExpenseMonthCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col gap-[10px] rounded-[20px] border border-solid border-line bg-white px-[18px] py-[16px] text-left text-ink hover:border-pink-light"
    >
      <div className="flex items-center">
        <div className="flex-1 font-display text-[18px] font-semibold">Gastos de {month}</div>
        <Icon name="arrow_forward" size={20} className="text-pink-ink" />
      </div>
      <ExpenseLine icon="local_shipping" bg="#e3f7fa" fg="#1f7480" label="Correios" value={ship} divider />
      <ExpenseLine icon="style" bg="#fff1d6" fg="#8a5a00" label="Compras de cartas" value={buy} />
    </button>
  );
}

export interface BalanceCardProps {
  label: ReactNode;
  value: string;
  onClick: () => void;
}

/** Cartão azul "Saldo do balcão em novembro" com atalho para o fechamento (Início web). */
export function BalanceCard({ label, value, onClick }: BalanceCardProps) {
  return (
    <button type="button" onClick={onClick} className="flex flex-col gap-[6px] rounded-[20px] border-none bg-teal p-[18px] text-left text-teal-night">
      <span className="text-[13px] font-extrabold text-teal-deep">{label}</span>
      <span className="font-display text-[30px] font-semibold tabular-nums">{value}</span>
      <span className="flex items-center gap-[4px] text-[14px] font-extrabold">
        Abrir fechamento
        <Icon name="arrow_forward" size={18} />
      </span>
    </button>
  );
}
