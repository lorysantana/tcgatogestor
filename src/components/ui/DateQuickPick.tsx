import { cn } from '@/lib/cn';
import type { IsoDate } from '@/lib/types';

const SIZE = {
  /** Nova venda no celular. */
  lg: { row: 'gap-[8px]', chip: 'h-[48px] rounded-[16px] px-[18px] text-[15px]', input: 'h-[48px] rounded-[16px] text-[15px]' },
  /** Compra de cartas no celular. */
  md: { row: 'gap-[8px]', chip: 'h-[46px] rounded-[14px] px-[16px] text-[15px]', input: 'h-[46px] rounded-[14px] text-[15px]' },
  /** Nova venda na web. */
  sm: { row: 'gap-[6px]', chip: 'h-[44px] rounded-[12px] px-[14px] text-[14px]', input: 'h-[44px] rounded-[12px] text-[14px]' },
  /** Compra de cartas na web. */
  xs: { row: 'gap-[6px]', chip: 'h-[42px] rounded-[12px] px-[14px] text-[14px]', input: 'h-[42px] rounded-[12px] text-[14px]' },
} as const;

const TONE = {
  /** Venda: selecionado em azul. */
  teal: 'border-teal bg-teal-soft text-teal-ink',
  /** Compra: selecionado em âmbar. */
  amber: 'border-amber bg-amber-soft text-amber-ink',
} as const;

export interface DateQuickPickProps {
  value: IsoDate;
  onChange: (date: IsoDate) => void;
  today: IsoDate;
  yesterday: IsoDate;
  size?: keyof typeof SIZE;
  tone?: keyof typeof TONE;
  className?: string;
}

/** Atalhos "Hoje" e "Ontem" e um seletor de data. A data começa no dia atual (RN04). */
export function DateQuickPick({ value, onChange, today, yesterday, size = 'lg', tone = 'teal', className }: DateQuickPickProps) {
  const s = SIZE[size];
  const chips: [string, IsoDate][] = [
    ['Hoje', today],
    ['Ontem', yesterday],
  ];
  return (
    <div className={cn('flex', s.row, className)}>
      {chips.map(([label, date]) => {
        const on = value === date;
        return (
          <button
            key={label}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(date)}
            className={cn('border-2 border-solid font-extrabold', s.chip, on ? TONE[tone] : 'border-border bg-white text-ink')}
          >
            {label}
          </button>
        );
      })}
      <input
        type="date"
        aria-label="Data"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn('w-full min-w-0 flex-1 border-2 border-solid border-border bg-white px-[10px] font-bold text-ink', s.input)}
      />
    </div>
  );
}
