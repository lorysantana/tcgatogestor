import cat from '@/assets/tcgato-cat.png';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/cn';

export interface SaleSuccessProps {
  /** Valor da venda já formatado. */
  total: string;
  /** "Booster Pokémon · 2 un." */
  description: string;
  onNewSale: () => void;
  onSeeSales: () => void;
  onHome: () => void;
  className?: string;
}

/** Tela "Venda registrada!" do celular, com atalhos para a próxima ação. Ocupa a altura do pai. */
export function SaleSuccess({ total, description, onNewSale, onSeeSales, onHome, className }: SaleSuccessProps) {
  return (
    <div className={cn('flex min-h-0 flex-1 flex-col px-[24px] pb-[34px]', className)}>
      <div className="flex flex-1 flex-col items-center justify-center gap-[16px] text-center">
        <span className="flex size-[112px] items-center justify-center rounded-full bg-pink-soft text-pink">
          <Icon name="check_circle" size={64} fill />
        </span>
        <div className="font-display text-[26px] font-semibold">Venda registrada!</div>
        <div className="font-display text-[44px] font-semibold tabular-nums">{total}</div>
        <div className="max-w-[300px] text-[16px] font-bold text-muted">{description}</div>
        <img src={cat} alt="" className="mt-[8px] h-[44px] w-auto" />
      </div>
      <div className="flex flex-col gap-[10px]">
        <Button size="h62" icon="add" onClick={onNewSale}>
          Registrar outra venda
        </Button>
        <Button variant="outline" size="h56" className="rounded-[20px] border-2 text-[16px]" onClick={onSeeSales}>
          Ver vendas de hoje
        </Button>
        <Button variant="link" size="h44" onClick={onHome}>
          Voltar ao início
        </Button>
      </div>
    </div>
  );
}
