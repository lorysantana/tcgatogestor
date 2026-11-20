import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { Icon } from './Icon';

const iconButtonVariants = cva('inline-flex shrink-0 items-center justify-center border-none p-0 font-icon', {
  variants: {
    variant: {
      /** Branco com borda (voltar). */
      outline: 'border border-solid border-border bg-white text-ink',
      /** Rosa (exportar CSV no celular). */
      primary: 'bg-pink text-white',
      /** Branco sem borda (sair, na sidebar). */
      white: 'bg-white text-pink-ink',
      /** Fundo do app (fechar modal). */
      subtle: 'bg-surface text-ink',
      /** Sem fundo (setas do seletor de mês). */
      ghost: 'bg-transparent text-ink',
    },
    size: {
      34: 'size-[34px] rounded-[10px] text-[20px]',
      36: 'size-[36px] rounded-[10px] text-[22px]',
      44: 'size-[44px] rounded-[14px] text-[24px]',
    },
  },
  defaultVariants: { variant: 'outline', size: 44 },
});

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>,
    VariantProps<typeof iconButtonVariants> {
  /** Nome do ícone (Material Symbols). */
  icon: string;
  /** Texto para leitores de tela (o botão só mostra o ícone). */
  label: string;
  /** Tamanho do ícone em px, quando difere do padrão do tamanho. */
  iconSize?: number;
}

export function IconButton({ icon, label, iconSize, variant, size, className, style, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(iconButtonVariants({ variant, size }), className)}
      style={iconSize ? { fontSize: iconSize, ...style } : style}
      {...rest}
    >
      <Icon name={icon} />
    </button>
  );
}
