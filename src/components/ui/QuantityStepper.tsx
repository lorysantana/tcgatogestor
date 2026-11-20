import { cn } from '@/lib/cn';
import { Icon } from './Icon';

const SIZE = {
  /** Nova venda no celular. */
  lg: { box: 'gap-[6px] rounded-[20px] bg-white p-[4px]', btn: 'size-[52px] rounded-[16px] text-[26px]', val: 'w-[52px] text-[24px] tabular-nums' },
  /** Compra de cartas no celular. */
  md: { box: 'gap-[6px] rounded-[18px] bg-white p-[4px]', btn: 'size-[46px] rounded-[14px] text-[24px]', val: 'w-[46px] text-[22px] tabular-nums' },
  /** Nova venda na web. */
  sm: { box: 'h-[56px] gap-[4px] rounded-[14px] p-[3px]', btn: 'h-[44px] w-[42px] rounded-[11px] text-[22px]', val: 'w-[36px] text-[20px]' },
  /** Compra de cartas na web. */
  xs: { box: 'h-[54px] gap-[4px] rounded-[14px] p-[3px]', btn: 'h-[42px] w-[40px] rounded-[11px] text-[22px]', val: 'w-[34px] text-[20px]' },
} as const;

const TONE = {
  pink: { minus: 'bg-pink-soft text-pink-ink', plus: 'bg-pink text-white' },
  amber: { minus: 'bg-amber-soft text-amber-ink', plus: 'bg-amber text-white' },
} as const;

export interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  /** Venda: 99. Compra de cartas: 999. */
  max?: number;
  size?: keyof typeof SIZE;
  tone?: keyof typeof TONE;
  /** Nome do campo para leitores de tela. */
  label?: string;
  className?: string;
}

/** Quantidade com botões − e +. */
export function QuantityStepper({ value, onChange, min = 1, max = 99, size = 'lg', tone = 'pink', label = 'Quantidade', className }: QuantityStepperProps) {
  const s = SIZE[size];
  const t = TONE[tone];
  const btn = 'flex items-center justify-center border-none p-0 font-icon';
  return (
    <div role="group" aria-label={label} className={cn('flex items-center border-2 border-solid border-border', s.box, className)}>
      <button type="button" aria-label="Diminuir" onClick={() => onChange(Math.max(min, value - 1))} className={cn(btn, s.btn, t.minus)}>
        <Icon name="remove" />
      </button>
      <span aria-live="polite" className={cn('text-center font-display font-semibold', s.val)}>
        {value}
      </span>
      <button type="button" aria-label="Aumentar" onClick={() => onChange(Math.min(max, value + 1))} className={cn(btn, s.btn, t.plus)}>
        <Icon name="add" />
      </button>
    </div>
  );
}
