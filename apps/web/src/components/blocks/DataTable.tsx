import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Icon } from '@/components/ui/Icon';
import { KIND_TONE } from '@/lib/tones';
import type { TxKind } from '@/lib/types';



export type Density = 'confortavel' | 'compacta';

/** Cartão branco que envolve uma tabela. */
export function TableCard({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col overflow-hidden border border-solid border-line bg-white', className)} {...rest} />;
}

export interface TableTitleBarProps {
  title: ReactNode;
  /** Conteúdo à direita (busca, filtros, link). */
  actions?: ReactNode;
  /** Vendas: 18 px e 14 px de respiro. Transações: 17 px e 12 px. Atividade de hoje: 18 px e 16 px. */
  variant?: 'vendas' | 'transacoes' | 'atividade';
  className?: string;
}

const TITLE_BAR = {
  vendas: { bar: 'gap-[12px] py-[14px]', title: 'text-[18px]' },
  transacoes: { bar: 'gap-[12px] py-[12px]', title: 'text-[17px]' },
  atividade: { bar: 'py-[16px]', title: 'text-[18px]' },
} as const;

/** Barra de título da tabela, com divisória embaixo. */
export function TableTitleBar({ title, actions, variant = 'vendas', className }: TableTitleBarProps) {
  const v = TITLE_BAR[variant];
  return (
    <div className={cn('flex items-center border-b border-solid border-line px-[20px]', v.bar, className)}>
      <div className={cn('flex-1 font-display font-semibold', v.title)}>{title}</div>
      {actions}
    </div>
  );
}

export interface TableHeaderProps {
  columns: string;
  labels: string[];
  /** Índices das colunas alinhadas à direita (ex.: Valor). */
  alignRight?: number[];
}

/** Cabeçalho em caixa alta, cinza, sobre fundo #fbf8f9. */
export function TableHeader({ columns, labels, alignRight = [labels.length - 1] }: TableHeaderProps) {
  return (
    <div
      className="grid gap-[12px] bg-surface px-[20px] py-[10px] text-[12px] font-extrabold tracking-[.06em] text-muted uppercase"
      style={{ gridTemplateColumns: columns }}
    >
      {labels.map((l, i) => (
        <span key={l} className={alignRight.includes(i) ? 'text-right' : undefined}>
          {l}
        </span>
      ))}
    </div>
  );
}

export interface TableRowProps {
  columns: string;
  children: ReactNode;
  onClick?: () => void;
  /** Confortável = 12 px de respiro vertical; compacta = 7 px. A Atividade de hoje usa 10 px. */
  density?: Density | 'atividade';
  style?: CSSProperties;
}

/** Linha clicável da tabela (abre o detalhe do lançamento). */
export function TableRow({ columns, children, onClick, density = 'confortavel', style }: TableRowProps) {
  const py = density === 'compacta' ? 'py-[7px]' : density === 'atividade' ? 'py-[10px]' : 'py-[12px]';
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn('grid w-full items-center gap-[12px] border-0 border-b border-solid border-row bg-white px-[20px] text-left text-[14px] text-ink hover:bg-pink-mist', py)}
      style={{ gridTemplateColumns: columns, ...style }}
    >
      {children}
    </button>
  );
}

/** Célula de texto: variantes usadas nas tabelas do protótipo. */
export function Cell({ variant = 'text', className, ...rest }: HTMLAttributes<HTMLSpanElement> & { variant?: 'date' | 'strong' | 'text' | 'muted' | 'amount' }) {
  const v = {
    date: 'font-bold text-muted',
    strong: 'truncate font-extrabold',
    text: 'font-bold',
    muted: 'truncate text-muted',
    amount: 'text-right font-black tabular-nums',
  }[variant];
  return <span className={cn(v, className)} {...rest} />;
}

/** Ícone colorido do tipo de lançamento usado na Atividade de hoje (web). */
export function KindIcon({ kind }: { kind: TxKind }) {
  const t = KIND_TONE[kind];
  return (
    <span
      aria-hidden="true"
      className="flex size-[36px] items-center justify-center rounded-[12px] font-icon text-[20px]"
      style={{ background: t.bg, color: t.fg }}
    >
      <Icon name={t.icon} />
    </span>
  );
}

export interface TableFooterProps {
  label: string;
  value: string;
}

/** Rodapé rosa com o total ("Total do mês"). */
export function TableFooter({ label, value }: TableFooterProps) {
  return (
    <div className="flex justify-between border-t border-solid border-line bg-pink-mist px-[20px] py-[14px] text-[15px]">
      <span className="font-extrabold text-pink-ink">{label}</span>
      <span className="font-display text-[18px] font-semibold tabular-nums">{value}</span>
    </div>
  );
}
