import cat from '@/assets/tcgato-cat.png';
import { cn } from '@/lib/cn';

export interface GreetingProps {
  name: string;
  /** Data por extenso (ex.: "Quarta, 11 de novembro"). */
  date: string;
  /** mobile = título 28 px; web = 30 px. */
  size?: 'mobile' | 'web';
  className?: string;
}

/** "Oi, Beatriz!" com o gatinho da TCGato e a data acima. */
export function Greeting({ name, date, size = 'mobile', className }: GreetingProps) {
  const web = size === 'web';
  return (
    <div className={cn('flex flex-col gap-[2px]', className)}>
      <div className="text-[14px] font-bold text-muted">{date}</div>
      <div className={cn('flex items-center font-display font-semibold', web ? 'gap-[10px] text-[30px]' : 'gap-[8px] text-[28px]')}>
        <span>Oi, {name}!</span>
        <img src={cat} alt="" className={cn('w-auto', web ? 'h-[30px]' : 'h-[28px]')} />
      </div>
    </div>
  );
}
