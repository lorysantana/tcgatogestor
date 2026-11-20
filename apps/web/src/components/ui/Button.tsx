import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { Icon } from './Icon';

/*
 * Botão de texto do protótipo. As alturas são as usadas nas telas (38 a 64 px); cada uma
 * vem com o raio, a fonte e o espaçamento mais comuns. Usos que diferem no protótipo
 * (ex.: raio 16 em vez de 18) passam className, e as stories mostram cada caso.
 */
const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap border-none',
  {
    variants: {
      variant: {
        /** Rosa, ação principal. */
        primary: 'bg-pink text-white font-black disabled:bg-pink-disabled',
        /** Âmbar, compra de cartas. */
        amber: 'bg-amber text-white font-black disabled:bg-amber-disabled',
        /** Azul claro com borda, ação de gasto na web. */
        teal: 'border-2 border-solid border-teal-light bg-teal-soft text-teal-ink font-black',
        /** Branco com borda neutra. */
        outline: 'border-[1.5px] border-solid border-border bg-white text-ink font-extrabold',
        /** Branco com borda rosa (excluir). */
        danger: 'border-[1.5px] border-solid border-pink-light bg-white text-pink-ink font-extrabold',
        /** Escuro (fechar). */
        dark: 'bg-ink text-white font-extrabold',
        /** Rosa suave (sair). */
        soft: 'bg-pink-soft text-pink-ink font-extrabold',
        /** Só texto rosa. */
        link: 'bg-transparent text-pink-ink font-extrabold',
      },
      size: {
        auto: 'p-0',
        h38: 'h-[38px] px-[14px] rounded-[11px] text-[14px] gap-[6px]',
        h44: 'h-[44px] rounded-[14px] text-[15px] gap-[6px]',
        h46: 'h-[46px] px-[16px] rounded-[14px] text-[15px] gap-[6px]',
        h50: 'h-[50px] px-[20px] rounded-[16px] text-[15px] gap-[8px]',
        h54: 'h-[54px] px-[16px] rounded-[18px] text-[16px] gap-[6px]',
        h56: 'h-[56px] rounded-[16px] text-[17px] gap-[8px]',
        h58: 'h-[58px] rounded-[20px] text-[18px] gap-[8px]',
        h60: 'h-[60px] rounded-[20px] text-[18px] gap-[8px]',
        h62: 'h-[62px] rounded-[22px] text-[18px] gap-[8px]',
        h64: 'h-[64px] rounded-[22px] text-[19px] gap-[10px]',
      },
      block: { true: 'w-full', false: '' },
      shadow: {
        none: '',
        cta: 'shadow-cta',
        'cta-lg': 'shadow-cta-lg',
        'cta-sm': 'shadow-cta-sm',
      },
    },
    defaultVariants: { variant: 'primary', size: 'h54', block: false, shadow: 'none' },
  },
);

const ICON_SIZE: Record<string, number> = { auto: 20, h38: 18, h44: 20, h46: 20, h50: 22, h54: 20, h56: 22, h58: 24, h60: 24, h62: 24, h64: 24 };

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  /** Ícone à esquerda (Material Symbols). */
  icon?: string;
  /** Tamanho do ícone em px. O padrão depende da altura do botão. */
  iconSize?: number;
}

export function Button({ variant, size, block, shadow, icon, iconSize, className, children, type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} className={cn(buttonVariants({ variant, size, block, shadow }), className)} {...rest}>
      {icon && <Icon name={icon} size={iconSize ?? ICON_SIZE[size ?? 'h54']} />}
      {children}
    </button>
  );
}
