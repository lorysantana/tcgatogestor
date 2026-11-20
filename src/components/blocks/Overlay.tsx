import { useEffect, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface OverlayBaseProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /**
   * Posiciona dentro do contêiner pai (position: absolute), como no protótipo, em vez de
   * cobrir a janela inteira. Útil no Storybook e em molduras.
   */
  contained?: boolean;
  /** Nome do diálogo para leitores de tela. */
  label?: string;
  className?: string;
}

function useEscape(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
}

/** Folha que sobe de baixo no celular, com a alça cinza no topo. Fecha ao tocar fora. */
export function BottomSheet({ open, onClose, children, contained, label, className }: OverlayBaseProps) {
  useEscape(open, onClose);
  if (!open) return null;
  return (
    <div
      onClick={onClose}
      className={cn('inset-0 z-20 flex items-end bg-[rgba(43,35,48,.42)]', contained ? 'absolute' : 'fixed')}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        className={cn('flex w-full flex-col gap-[16px] rounded-t-[28px] bg-white px-[20px] pt-[10px] pb-[34px]', className)}
      >
        <span className="h-[5px] w-[44px] self-center rounded-[9px] bg-handle" />
        {children}
      </div>
    </div>
  );
}

/** Janela central da versão web (440 px de conteúdo, raio 26). Fecha ao clicar fora. */
export function Modal({ open, onClose, children, contained, label, className }: OverlayBaseProps) {
  useEscape(open, onClose);
  if (!open) return null;
  return (
    <div
      onClick={onClose}
      className={cn('inset-0 z-20 flex items-center justify-center bg-[rgba(43,35,48,.35)]', contained ? 'absolute' : 'fixed')}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        // 440 px de largura + 24 px de padding de cada lado (no protótipo o box-sizing é content-box)
        className={cn('flex w-[488px] flex-col gap-[16px] rounded-[26px] bg-white p-[24px] shadow-modal', className)}
      >
        {children}
      </div>
    </div>
  );
}
