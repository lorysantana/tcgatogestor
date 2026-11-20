import { cn } from '@/lib/cn';
import { Icon } from '@/components/ui/Icon';
import { KIND_TONE } from '@/lib/tones';
import type { TxKind } from '@/lib/types';

const SIZE = {
  /** Atividade de hoje e lista de vendas (celular). */
  lg: { row: 'gap-[12px] py-[12px] border-divider', box: 'size-[40px] rounded-[14px] text-[22px]', title: 'text-[15px]', sub: 'text-[13px]', amount: 'text-[15px] tabular-nums' },
  /** Gastos lançados hoje (celular). */
  md: { row: 'gap-[12px] py-[12px] border-divider', box: 'size-[36px] rounded-[12px] text-[20px]', title: 'text-[15px]', sub: 'text-[12px]', amount: 'text-[15px] tabular-nums' },
  /** Transações do relatório (celular). */
  sm: { row: 'gap-[12px] py-[11px] border-divider', box: 'size-[36px] rounded-[12px] text-[20px]', title: 'text-[14px]', sub: 'text-[12px]', amount: 'text-[14px] tabular-nums' },
  /** Gastos lançados hoje (web), com hover. */
  web: { row: 'gap-[10px] py-[10px] border-row hover:bg-pink-mist', box: 'size-[32px] rounded-[10px] text-[18px]', title: 'text-[14px]', sub: 'text-[12px]', amount: 'text-[14px]' },
} as const;

export interface TransactionRowProps {
  kind: TxKind;
  title: string;
  subtitle: string;
  /** Valor já formatado, com sinal quando for o caso ("+R$ 29,90", "−R$ 13,90"). */
  amount: string;
  /** Valor em cinza (gastos nas listas mistas). */
  mutedAmount?: boolean;
  size?: keyof typeof SIZE;
  onClick?: () => void;
}

/** Linha de lançamento: ícone colorido pelo tipo, descrição, detalhe e valor. */
export function TransactionRow({ kind, title, subtitle, amount, mutedAmount, size = 'lg', onClick }: TransactionRowProps) {
  const s = SIZE[size];
  const tone = KIND_TONE[kind];
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn('flex w-full items-center border-0 border-b border-solid bg-transparent px-0 text-left text-ink', s.row)}
    >
      <span
        aria-hidden="true"
        className={cn('flex shrink-0 items-center justify-center font-icon', s.box)}
        style={{ background: tone.bg, color: tone.fg }}
      >
        <Icon name={tone.icon} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={cn('truncate font-extrabold', s.title)}>{title}</span>
        <span className={cn('truncate text-muted', s.sub)}>{subtitle}</span>
      </span>
      <span className={cn('font-black', s.amount, mutedAmount ? 'text-muted' : 'text-ink')}>{amount}</span>
    </button>
  );
}
