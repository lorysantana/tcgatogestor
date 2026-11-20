import { Chip } from '@/components/ui/Chip';
import { cn } from '@/lib/cn';

export interface ProductSuggestionsProps {
  /** Produtos vendidos recentemente (o protótipo mostra os 6 últimos, sem repetir). */
  products: string[];
  selected: string;
  onPick: (product: string) => void;
  /** mobile = linha com rolagem lateral; web = quebra em várias linhas. */
  size?: 'mobile' | 'web';
  className?: string;
}

/** Sugestões de produtos recentes abaixo do campo Produto / carta. */
export function ProductSuggestions({ products, selected, onPick, size = 'mobile', className }: ProductSuggestionsProps) {
  const web = size === 'web';
  return (
    <div className={cn('flex', web ? 'flex-wrap gap-[6px]' : 'mx-[-20px] gap-[8px] overflow-x-auto px-[20px] py-[2px]', className)}>
      {products.map((p) => (
        <Chip key={p} size={web ? 'sm' : 'md'} selected={p === selected} onClick={() => onPick(p)}>
          {p}
        </Chip>
      ))}
    </div>
  );
}
