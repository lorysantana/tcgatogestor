import { cn } from '@/lib/cn';

export interface ProgressBarProps {
  /** 0 a 100. */
  value: number;
  color: string;
  /** 8 px (celular e Gastos web) ou 10 px (Relatórios web). */
  height?: 8 | 10;
  className?: string;
}

/** Barra horizontal arredondada sobre trilho #f3eef0. */
export function ProgressBar({ value, color, height = 8, className }: ProgressBarProps) {
  return (
    <div className={cn('overflow-hidden rounded-[99px] bg-track', height === 8 ? 'h-[8px]' : 'h-[10px]', className)}>
      <div className="h-full rounded-[99px]" style={{ width: `${value}%`, background: color }} />
    </div>
  );
}

export interface LegendDotProps {
  color: string;
  label: string;
  /** sm = celular (10 px, texto 12); md = web (12 px, texto 13). */
  size?: 'sm' | 'md';
}

/** Item de legenda do gráfico. */
export function LegendDot({ color, label, size = 'sm' }: LegendDotProps) {
  return (
    <span className={cn('flex items-center gap-[6px] font-bold text-muted', size === 'sm' ? 'text-[12px]' : 'text-[13px]')}>
      <span className={size === 'sm' ? 'size-[10px] rounded-[3px]' : 'size-[12px] rounded-[4px]'} style={{ background: color }} />
      {label}
    </span>
  );
}
