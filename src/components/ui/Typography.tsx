import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface PageHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Linha cinza acima do título (ex.: "Vendas físicas"). */
  eyebrow: ReactNode;
  title: ReactNode;
  /** mobile = título 28 px; web = 30 px. */
  size?: 'mobile' | 'web';
}

/** Cabeçalho de página: subtítulo cinza 14/700 e título Fredoka. */
export function PageHeader({ eyebrow, title, size = 'mobile', className, ...rest }: PageHeaderProps) {
  return (
    <div className={cn('flex flex-col gap-[2px]', className)} {...rest}>
      <div className="text-[14px] font-bold text-muted">{eyebrow}</div>
      <div className={cn('font-display font-semibold', size === 'mobile' ? 'text-[28px]' : 'text-[30px]')}>{title}</div>
    </div>
  );
}

export interface SectionTitleProps extends HTMLAttributes<HTMLDivElement> {
  /** 17, 18, 19 ou 21 px, conforme o lugar no protótipo. */
  size?: 17 | 18 | 19 | 21;
}

const SECTION = { 17: 'text-[17px]', 18: 'text-[18px]', 19: 'text-[19px]', 21: 'text-[21px]' } as const;

/** Título de seção em Fredoka 600 (ex.: "Atividade de hoje"). */
export function SectionTitle({ size = 18, className, ...rest }: SectionTitleProps) {
  return <div className={cn('font-display font-semibold', SECTION[size], className)} {...rest} />;
}

/** Contagem cinza ao lado de um título ("· 42 vendas"). */
export function TitleCount({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn('font-sans text-[14px] font-bold text-muted', className)} {...rest} />;
}
