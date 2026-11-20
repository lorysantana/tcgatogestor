import type { HTMLAttributes, LabelHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface FieldLabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  /** md = 14 px (nova venda no celular); sm = 13 px (demais formulários). */
  size?: 'md' | 'sm';
  /** Mostra "(opcional)" depois do texto. */
  optional?: boolean;
}

/** Rótulo de campo, em negrito 800. */
export function FieldLabel({ size = 'sm', optional, className, children, ...rest }: FieldLabelProps) {
  return (
    <label className={cn('font-extrabold', size === 'md' ? 'text-[14px]' : 'text-[13px]', className)} {...rest}>
      {children}
      {optional && (
        <>
          {' '}
          <span className="font-semibold text-muted">(opcional)</span>
        </>
      )}
    </label>
  );
}

export interface FieldProps extends HTMLAttributes<HTMLDivElement> {
  /** Espaço entre rótulo e campo: 8 px (padrão) ou 6 px (formulários de gasto). */
  gap?: 6 | 8;
}

/** Coluna rótulo + campo + dica. */
export function Field({ gap = 8, className, ...rest }: FieldProps) {
  return <div className={cn('flex flex-col', gap === 8 ? 'gap-[8px]' : 'gap-[6px]', className)} {...rest} />;
}

/** Texto de apoio abaixo do campo (12 ou 13 px, cinza). */
export function FieldHint({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn('text-[12px] text-muted', className)} {...rest} />;
}
