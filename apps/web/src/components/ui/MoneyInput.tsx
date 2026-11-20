import type { InputHTMLAttributes, SyntheticEvent } from 'react';
import { cn } from '@/lib/cn';
import { formatBRL, parseCents } from '@/lib/format';
import type { Cents } from '@/lib/types';

const TONE = { pink: 'border-pink-light', teal: 'border-teal', amber: 'border-amber-light' } as const;
const SIZE = {
  /** Valor pago (Correios e compra) no celular. */
  62: 'h-[62px] rounded-[18px] px-[16px] text-[28px]',
  /** Valor total, nova venda na web. */
  56: 'h-[56px] rounded-[14px] px-[14px] text-[26px]',
  /** Valor pago (Correios e compra) na web. */
  54: 'h-[54px] rounded-[14px] px-[14px] text-[24px]',
} as const;

/**
 * Mantém o cursor no fim: os dígitos sempre entram pela direita, como numa calculadora.
 * Sem isso, clicar no meio de "R$ 0,00" faz os números seguintes entrarem fora de ordem.
 * Seleções (ex.: selecionar tudo para substituir) continuam funcionando.
 */
function caretToEnd(e: SyntheticEvent<HTMLInputElement>) {
  const el = e.currentTarget;
  const end = el.value.length;
  if (el.selectionStart === el.selectionEnd && el.selectionStart !== end) el.setSelectionRange(end, end);
}

export interface MoneyInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'size'> {
  /** Valor em centavos. */
  value: Cents;
  onValueChange: (cents: Cents) => void;
  tone?: keyof typeof TONE;
  size?: keyof typeof SIZE;
  /** Algarismos de largura fixa. O protótipo não usa no valor dos Correios da web. */
  tabular?: boolean;
}

/**
 * Campo de dinheiro: a pessoa digita só os números e os centavos entram sozinhos
 * (digitar 1, 2, 5, 0 mostra R$ 12,50).
 */
export function MoneyInput({ value, onValueChange, tone = 'pink', size = 62, tabular = true, className, ...rest }: MoneyInputProps) {
  return (
    <input
      inputMode="numeric"
      value={formatBRL(value)}
      onChange={(e) => onValueChange(parseCents(e.target.value))}
      onSelect={caretToEnd}
      className={cn(
        'w-full border-2 border-solid bg-white font-display font-semibold text-ink',
        TONE[tone],
        SIZE[size],
        tabular && 'tabular-nums',
        className,
      )}
      {...rest}
    />
  );
}

export interface MoneyHeroInputProps extends Omit<MoneyInputProps, 'tone' | 'size' | 'tabular'> {
  /** Dica abaixo do valor (ex.: "R$ 29,90 por unidade"). */
  hint?: string;
}

/** Valor total em destaque da nova venda no celular: cartão com borda rosa e número de 40 px. */
export function MoneyHeroInput({ value, onValueChange, hint, className, ...rest }: MoneyHeroInputProps) {
  return (
    <div className={cn('flex flex-col gap-[2px] rounded-[22px] border-2 border-solid border-pink-light bg-white px-[18px] py-[14px]', className)}>
      <input
        inputMode="numeric"
        value={formatBRL(value)}
        onChange={(e) => onValueChange(parseCents(e.target.value))}
        onSelect={caretToEnd}
        className="w-full border-none bg-transparent p-0 font-display text-[40px] font-semibold text-ink tabular-nums"
        {...rest}
      />
      {hint && <span className="text-[13px] text-muted">{hint}</span>}
    </div>
  );
}
