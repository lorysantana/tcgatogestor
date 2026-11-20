import { LegendDot, ProgressBar } from '@/components/ui/ProgressBar';
import { Icon } from '@/components/ui/Icon';
import { SectionTitle } from '@/components/ui/Typography';
import { cn } from '@/lib/cn';
import { formatBRL } from '@/lib/format';
import { MODALIDADES } from '@/lib/tones';
import type { Cents, IsoDate, Modalidade } from '@/lib/types';

/* ---------- Seletor de mês ---------- */

export interface MonthSwitcherProps {
  label: string;
  onPrev: () => void;
  onNext: () => void;
  canPrev: boolean;
  canNext: boolean;
  /** mobile = largura total e setas de 44 px; web = compacto, setas de 36 px. */
  size?: 'mobile' | 'web';
  className?: string;
}

/** Navegação entre meses do relatório. A seta sem destino fica clarinha. */
export function MonthSwitcher({ label, onPrev, onNext, canPrev, canNext, size = 'mobile', className }: MonthSwitcherProps) {
  const web = size === 'web';
  const arrow = cn('flex items-center justify-center border-none bg-transparent p-0 font-icon', web ? 'size-[36px] rounded-[10px] text-[22px]' : 'size-[44px] rounded-[12px] text-[24px]');
  return (
    <div className={cn('flex items-center border border-solid border-border bg-white p-[4px]', web ? 'gap-[4px] rounded-[14px]' : 'rounded-[16px]', className)}>
      <button type="button" aria-label="Mês anterior" onClick={onPrev} className={cn(arrow, canPrev ? 'text-ink' : 'text-faint')}>
        <Icon name="chevron_left" />
      </button>
      {web ? (
        // min-width 130 + padding 10 de cada lado (content-box no protótipo)
        <span className="min-w-[150px] px-[10px] text-center text-[15px] font-extrabold">{label}</span>
      ) : (
        <span className="flex-1 text-center font-display text-[17px] font-semibold">{label}</span>
      )}
      <button type="button" aria-label="Próximo mês" onClick={onNext} className={cn(arrow, canNext ? 'text-ink' : 'text-faint')}>
        <Icon name="chevron_right" />
      </button>
    </div>
  );
}

/* ---------- Modalidades dos Correios ---------- */

export interface ModalityPickerProps {
  value: Modalidade;
  /** Recebe a modalidade e o valor de referência dela, em centavos. */
  onChange: (mod: Modalidade, defaultCents: Cents) => void;
  /** mobile = raio 16; web = raio 14. */
  size?: 'mobile' | 'web';
}

/** Grade 2 × 2 com as modalidades e o preço de referência de cada uma. */
export function ModalityPicker({ value, onChange, size = 'mobile' }: ModalityPickerProps) {
  return (
    <div role="radiogroup" aria-label="Modalidade" className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-[8px]">
      {(Object.keys(MODALIDADES) as Modalidade[]).map((name) => {
        const on = name === value;
        return (
          <button
            key={name}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(name, MODALIDADES[name].def)}
            className={cn(
              'flex flex-col gap-[2px] border-2 border-solid px-[12px] py-[10px] text-left text-ink',
              size === 'web' ? 'rounded-[14px]' : 'rounded-[16px]',
              on ? 'border-teal bg-teal-soft' : 'border-border bg-white',
            )}
          >
            <span className="text-[14px] font-black">{name}</span>
            <span className="text-[12px] font-bold text-muted">{MODALIDADES[name].hint}</span>
          </button>
        );
      })}
    </div>
  );
}

export interface ModalityTotal {
  name: Modalidade;
  count: number;
  total: Cents;
}

export interface ModalityBreakdownProps {
  data: ModalityTotal[];
  /** mobile = Relatórios do celular; gastos = Gastos na web; web = Relatórios na web. */
  size?: 'mobile' | 'gastos' | 'web';
}

/** Lista "Envios por modalidade": quantidade, total e barra proporcional ao maior total. */
export function ModalityBreakdown({ data, size = 'mobile' }: ModalityBreakdownProps) {
  const max = Math.max(1, ...data.map((d) => d.total));
  const g = size === 'gastos';
  return (
    <>
      {data.map((m) => (
        <div key={m.name} className={cn('flex flex-col', g ? 'gap-[5px]' : 'gap-[6px]')}>
          <div className={cn('flex justify-between', g ? 'text-[13px]' : 'text-[14px]')}>
            <span className="font-extrabold">
              {m.name} <span className="font-semibold text-muted">· {m.count}</span>
            </span>
            <span className={cn('font-black', !g && 'tabular-nums')}>{formatBRL(m.total)}</span>
          </div>
          <ProgressBar value={(m.total / max) * 100} color={MODALIDADES[m.name].color} height={size === 'web' ? 10 : 8} />
        </div>
      ))}
    </>
  );
}

/* ---------- Gráfico de movimento diário ---------- */

export interface DailyPoint {
  date: IsoDate;
  sales: Cents;
  ship: Cents;
  buy: Cents;
}

export interface DailyMovementChartProps {
  /** Um ponto por dia mostrado (no mês corrente, até hoje). */
  days: DailyPoint[];
  today: IsoDate;
  /** mobile = 120 px, rótulos espaçados; web = 150 px, todos os dias e dica no hover. */
  size?: 'mobile' | 'web';
}

const BAR_COLORS = ['#fb5fa3', '#77cfd9', '#e0a63a'] as const;

/** Barras agrupadas por dia: vendas físicas (rosa), Correios (azul) e compras (âmbar). */
export function DailyMovementChart({ days, today, size = 'mobile' }: DailyMovementChartProps) {
  const web = size === 'web';
  const max = Math.max(1, ...days.map((d) => Math.max(d.sales, d.ship, d.buy)));
  const h = (v: Cents) => (v ? Math.max(2, (v / max) * 100) : 0);
  const n = days.length;
  // No protótipo barras e rótulos são filhos do cartão: o gap dele (12/14 px) separa os dois, e os rótulos sobem 6 px.
  return (
    <div className={cn('flex flex-col', web ? 'gap-[14px]' : 'gap-[12px]')}>
      {/* 120/150 px de área + 1 px da linha de base (content-box no protótipo) */}
      <div className={cn('flex items-end border-b border-solid border-line', web ? 'h-[151px]' : 'h-[121px]')}>
        {days.map((d, i) => {
          const isToday = d.date === today;
          return (
            <div
              key={d.date}
              title={web ? `${i + 1} · Vendas ${formatBRL(d.sales)} · Correios ${formatBRL(d.ship)} · Compras ${formatBRL(d.buy)}` : undefined}
              className={cn('flex h-full flex-1 items-end justify-center border-r border-dashed', web ? 'gap-[2px] px-[3px]' : 'gap-[1px] px-[1px]')}
              style={{ background: isToday ? '#fff0f5' : 'transparent', borderRightColor: i === n - 1 ? 'transparent' : '#e6dce1' }}
            >
              {[d.sales, d.ship, d.buy].map((v, k) => (
                <span
                  key={k}
                  className={web ? 'w-[30%] rounded-t-[3px]' : 'w-[31%] rounded-t-[2px]'}
                  style={{ height: `${h(v)}%`, background: BAR_COLORS[k] }}
                />
              ))}
            </div>
          );
        })}
      </div>
      <div className="mt-[-6px] flex">
        {days.map((d, i) => {
          const label = web || n <= 15 || i === 0 || (i + 1) % 5 === 0 ? i + 1 : '';
          const isToday = d.date === today;
          return (
            <span
              key={d.date}
              className={cn('flex-1 text-center', web ? 'text-[11px]' : 'text-[10px]')}
              style={{ fontWeight: isToday ? 900 : 700, color: isToday ? '#c42f78' : d.date > today ? '#cfc6cb' : '#6f6574' }}
            >
              {label}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export interface DailyMovementCardProps extends DailyMovementChartProps {
  className?: string;
}

/** Cartão "Movimento diário" com legenda e gráfico. */
export function DailyMovementCard({ className, ...chart }: DailyMovementCardProps) {
  const web = chart.size === 'web';
  const legend = (
    <>
      <LegendDot color="#fb5fa3" label="Vendas físicas" size={web ? 'md' : 'sm'} />
      <LegendDot color="#77cfd9" label="Correios" size={web ? 'md' : 'sm'} />
      <LegendDot color="#e0a63a" label="Compras de cartas" size={web ? 'md' : 'sm'} />
    </>
  );
  return (
    <div className={cn('flex flex-col rounded-[20px] border border-solid border-line bg-white', web ? 'gap-[14px] px-[20px] py-[18px]' : 'gap-[12px] p-[16px]', className)}>
      {web ? (
        <div className="flex items-center gap-[18px]">
          <SectionTitle size={17} className="flex-1">
            Movimento diário
          </SectionTitle>
          {legend}
        </div>
      ) : (
        <>
          <SectionTitle size={17}>Movimento diário</SectionTitle>
          <div className="flex gap-[14px]">{legend}</div>
        </>
      )}
      <DailyMovementChart {...chart} />
    </div>
  );
}
