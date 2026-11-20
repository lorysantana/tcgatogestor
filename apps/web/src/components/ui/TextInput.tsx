import { cva, type VariantProps } from 'class-variance-authority';
import type { InputHTMLAttributes, Ref } from 'react';
import { cn } from '@/lib/cn';

const textInputVariants = cva(
  'w-full border-2 border-solid border-border bg-white font-bold text-ink',
  {
    variants: {
      size: {
        /** Produto, nova venda no celular. */
        58: 'h-[58px] rounded-[18px] px-[16px] text-[17px]',
        /** Carta, compra no celular. */
        54: 'h-[54px] rounded-[16px] px-[14px] text-[16px]',
        /** Produto, nova venda na web. */
        50: 'h-[50px] rounded-[14px] px-[14px] text-[16px]',
        /** Carta, compra na web. */
        48: 'h-[48px] rounded-[12px] px-[12px] text-[15px]',
      },
      /** Cor da borda com foco: rosa (venda) ou âmbar (compra). */
      tone: { pink: 'focus:border-pink', amber: 'focus:border-amber' },
    },
    defaultVariants: { size: 58, tone: 'pink' },
  },
);

export interface TextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>, VariantProps<typeof textInputVariants> {
  ref?: Ref<HTMLInputElement>;
}

export function TextInput({ size, tone, className, ...rest }: TextInputProps) {
  return <input className={cn(textInputVariants({ size, tone }), className)} {...rest} />;
}
