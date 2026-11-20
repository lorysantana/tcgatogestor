import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { Icon } from './Icon';

export interface ToastProps extends HTMLAttributes<HTMLDivElement> {
  /** mobile = faixa no topo da tela; web = canto inferior direito. */
  placement?: 'mobile' | 'web';
  /** Desliga o posicionamento absoluto (útil para mostrar o toast solto). */
  inline?: boolean;
}

/** Confirmação escura com ícone azul ("Venda registrada · R$ 29,90"). Some depois de 2,6 s na tela. */
export function Toast({ placement = 'mobile', inline, className, children, ...rest }: ToastProps) {
  return (
    <div
      role="status"
      className={cn(
        'z-30 flex items-center gap-[10px] bg-ink text-[15px] font-bold text-white shadow-toast',
        placement === 'mobile' ? 'rounded-[18px] px-[16px] py-[14px]' : 'rounded-[16px] px-[18px] py-[14px]',
        !inline && (placement === 'mobile' ? 'absolute top-[58px] right-[20px] left-[20px]' : 'absolute right-[28px] bottom-[28px]'),
        className,
      )}
      {...rest}
    >
      <Icon name="check_circle" size={22} fill className="text-teal" />
      {children}
    </div>
  );
}
