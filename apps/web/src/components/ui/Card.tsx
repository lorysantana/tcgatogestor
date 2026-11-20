import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Raio da borda usado no protótipo: 18, 20, 22 ou 24 px. */
  radius?: 18 | 20 | 22 | 24;
}

const RADIUS = { 18: 'rounded-[18px]', 20: 'rounded-[20px]', 22: 'rounded-[22px]', 24: 'rounded-[24px]' } as const;

/** Cartão branco com borda #f1eaee. O espaçamento interno muda de tela para tela e vem por className. */
export function Card({ radius = 22, className, ...rest }: CardProps) {
  return <div className={cn('border border-solid border-line bg-white', RADIUS[radius], className)} {...rest} />;
}

/** Lista dentro de cartão (celular): fundo branco, raio 22, padding 4 × 14. */
export function ListCard({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <Card radius={22} className={cn('px-[14px] py-[4px]', className)} {...rest} />;
}

/** Mensagem de lista vazia ("Nenhuma venda ainda."). */
export function EmptyState({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('py-[20px] text-center text-[15px] font-bold text-muted', className)} {...rest} />;
}
