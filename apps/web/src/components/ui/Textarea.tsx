import { cva, type VariantProps } from 'class-variance-authority';
import type { TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

const textareaVariants = cva('w-full resize-none border-2 border-solid border-border bg-white text-ink', {
  variants: {
    size: {
      /** Observações, nova venda no celular. */
      lg: 'rounded-[18px] px-[16px] py-[12px] text-[16px]',
      /** Observações, compra no celular. */
      md: 'rounded-[16px] px-[14px] py-[10px] text-[15px]',
      /** Observações, nova venda na web. */
      sm: 'rounded-[14px] px-[14px] py-[10px] text-[15px]',
      /** Observações, compra na web. */
      xs: 'rounded-[12px] px-[12px] py-[10px] text-[14px]',
    },
  },
  defaultVariants: { size: 'lg' },
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, VariantProps<typeof textareaVariants> {}

export function Textarea({ size, rows = 2, className, ...rest }: TextareaProps) {
  return <textarea rows={rows} className={cn(textareaVariants({ size }), className)} {...rest} />;
}
