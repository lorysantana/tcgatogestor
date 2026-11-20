import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  /** md = celular (38 px); sm = web (30 px). */
  size?: 'md' | 'sm';
}

/** Sugestão de produto recente: pílula branca que fica rosa quando escolhida. */
export function Chip({ selected, size = 'md', className, type = 'button', ...rest }: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        'shrink-0 whitespace-nowrap rounded-full border-[1.5px] border-solid font-bold text-ink',
        size === 'md' ? 'h-[38px] px-[14px] text-[14px]' : 'h-[30px] px-[10px] text-[12px]',
        selected ? 'border-pink bg-pink-soft' : 'border-border bg-white',
        className,
      )}
      {...rest}
    />
  );
}
