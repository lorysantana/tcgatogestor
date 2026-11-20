import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

const SIZES = {
  /** "G" do botão Entrar com Google (web). */
  28: 'size-[28px] text-[16px]',
  /** "G" do botão Entrar com Google (celular). */
  30: 'size-[30px] text-[17px]',
  /** Sidebar web e lista de contas web. */
  38: 'size-[38px]',
  /** Lista de contas no celular. */
  42: 'size-[42px] text-[17px]',
  /** Botão de perfil no Início (celular). */
  46: 'size-[46px] text-[18px]',
  /** Cabeçalho da folha de perfil. */
  52: 'size-[52px] text-[20px]',
} as const;

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  /** Nome da pessoa; mostra a inicial. */
  name: string;
  size?: keyof typeof SIZES;
  /** Cor de fundo (padrão rosa claro, como a conta da Beatriz). */
  color?: string;
}

/** Círculo com a inicial do nome. */
export function Avatar({ name, size = 38, color = '#ffb9dc', className, style, ...rest }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn('flex shrink-0 items-center justify-center rounded-full font-black', SIZES[size], className)}
      style={{ background: color, ...style }}
      {...rest}
    >
      {name.charAt(0)}
    </span>
  );
}
