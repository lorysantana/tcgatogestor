import type { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { Icon } from './Icon';

export interface SearchFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Classes do contêiner (largura padrão 240 px). */
  className?: string;
}

/** Busca da tabela de vendas na web. */
export function SearchField({ className, placeholder = 'Buscar produto', ...rest }: SearchFieldProps) {
  return (
    <div className={cn('flex h-[38px] w-[240px] items-center gap-[6px] rounded-[12px] border-[1.5px] border-solid border-border bg-surface px-[12px]', className)}>
      <Icon name="search" size={18} className="text-muted" />
      <input
        aria-label={placeholder}
        placeholder={placeholder}
        // px 2 / py 1 = padding padrão do <input> no navegador, que o protótipo não sobrescreve
        className="w-full border-none bg-transparent px-[2px] py-[1px] text-[14px] font-bold text-ink"
        {...rest}
      />
    </div>
  );
}
