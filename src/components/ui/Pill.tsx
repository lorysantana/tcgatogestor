import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { KIND_TONE } from '@/lib/tones';
import type { TxKind } from '@/lib/types';

const pillVariants = cva('rounded-full', {
  variants: {
    variant: {
      /** Selo "Gestor" do login (grande). */
      brand: 'bg-pink-soft px-[18px] py-[6px] font-display text-[18px] font-semibold text-pink-ink',
      /** Selo "Gestor" da sidebar (pequeno). */
      'brand-sm': 'bg-pink-soft px-[10px] py-[2px] font-display text-[13px] font-semibold text-pink-ink',
      /** Contador sobre o banner azul de gastos ("2 despachos"). */
      count: 'bg-white px-[12px] py-[4px] text-[13px] font-extrabold',
      /** Contador âmbar ("1 compra"). */
      'count-amber': 'bg-amber-soft px-[12px] py-[4px] text-[13px] font-extrabold text-ink',
    },
  },
  defaultVariants: { variant: 'brand' },
});

export interface PillProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof pillVariants> {}

export function Pill({ variant, className, ...rest }: PillProps) {
  return <span className={cn(pillVariants({ variant }), className)} {...rest} />;
}

export interface KindPillProps extends HTMLAttributes<HTMLSpanElement> {
  kind: TxKind;
  /** md = detalhe do lançamento (26 px); sm = tabela da web (24 px). */
  size?: 'md' | 'sm';
}

/** Etiqueta colorida do tipo de lançamento: Venda, Correios ou Compra. */
export function KindPill({ kind, size = 'md', className, style, ...rest }: KindPillProps) {
  const tone = KIND_TONE[kind];
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-extrabold',
        size === 'md' ? 'h-[26px] px-[12px] text-[13px]' : 'h-[24px] px-[10px] text-[12px]',
        className,
      )}
      style={{ background: tone.bg, color: tone.fg, ...style }}
      {...rest}
    >
      {tone.label}
    </span>
  );
}
