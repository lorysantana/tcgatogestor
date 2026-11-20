import { cn } from '@/lib/cn';
import { Icon } from './Icon';

const SIZE = {
  /** Hoje / Novembro na lista de vendas (celular). */
  md: { box: 'rounded-[14px] bg-track', item: 'h-[38px] flex-1 rounded-[11px] text-[14px]', icon: 20 },
  /** Correios / Compra de cartas (celular). */
  lg: { box: 'rounded-[16px] bg-track', item: 'h-[44px] flex-1 rounded-[12px] text-[15px] gap-[6px]', icon: 20 },
  /** Correios / Compra de cartas (web). */
  web: { box: 'rounded-[14px] bg-track', item: 'h-[40px] flex-1 rounded-[11px] text-[14px] gap-[6px]', icon: 19 },
  /** Todas / Vendas / Gastos nos relatórios (celular). */
  sm: { box: 'rounded-[14px] bg-track', item: 'h-[36px] flex-1 rounded-[11px] text-[14px]', icon: 18 },
  /** Todas / Vendas / Gastos nos relatórios (web), compacto e sem esticar. */
  compact: { box: 'rounded-[12px] bg-surface', item: 'h-[32px] px-[14px] rounded-[9px] text-[13px]', icon: 16 },
} as const;

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: string;
}

export interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: keyof typeof SIZE;
  /** Nome do grupo para leitores de tela. */
  label?: string;
  className?: string;
}

/** Abas de filtro: o item ativo fica branco com sombra sobre um trilho cinza. */
export function SegmentedControl<T extends string>({ options, value, onChange, size = 'md', label, className }: SegmentedControlProps<T>) {
  const s = SIZE[size];
  return (
    <div role="radiogroup" aria-label={label} className={cn('flex gap-[4px] p-[4px]', s.box, className)}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cn(
              'flex items-center justify-center border-none font-extrabold',
              s.item,
              on ? 'bg-white text-ink shadow-segment' : 'bg-transparent text-muted shadow-none',
            )}
          >
            {o.icon && <Icon name={o.icon} size={s.icon} />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
