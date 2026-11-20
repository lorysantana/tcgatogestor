import type { CSSProperties, HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface IconProps extends HTMLAttributes<HTMLSpanElement> {
  /** Nome do ícone no Material Symbols Rounded (ex.: "point_of_sale"). */
  name: string;
  /** Tamanho em px (font-size). Sem valor, herda do pai. */
  size?: number;
  /** Ícone preenchido (FILL 1), como nos itens ativos da navegação. */
  fill?: boolean;
}

/**
 * Ícone do Material Symbols Rounded, igual ao protótipo (fonte estática peso 500).
 * O nome vai num ::before (e não como texto) para que leitores de tela e o axe não
 * confundam a ligadura ("chevron_left") com o texto visível do botão.
 */
export function Icon({ name, size, fill, className, style, ...rest }: IconProps) {
  const css: CSSProperties = { ...style };
  if (size) css.fontSize = size;
  if (fill !== undefined) css.fontVariationSettings = `'FILL' ${fill ? 1 : 0}`;
  return (
    <span
      aria-hidden="true"
      translate="no"
      data-icon={name}
      className={cn('font-icon select-none before:content-[attr(data-icon)]', className)}
      style={css}
      {...rest}
    />
  );
}
