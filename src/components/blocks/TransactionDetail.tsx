import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { KindPill } from '@/components/ui/Pill';
import { cn } from '@/lib/cn';
import type { TxKind } from '@/lib/types';

export interface DetailRow {
  k: string;
  v: string;
}

/** Lista chave/valor do detalhe (Quantidade, Valor unitário, Observações, Registrado por). */
export function DetailList({ rows, size = 'mobile' }: { rows: DetailRow[]; size?: 'mobile' | 'web' }) {
  const web = size === 'web';
  return (
    <div className={cn('bg-surface px-[14px] py-[4px]', web ? 'rounded-[16px]' : 'rounded-[18px]')}>
      {rows.map((r) => (
        <div key={r.k} className={cn('flex justify-between gap-[12px] border-b border-solid border-line py-[10px]', web ? 'text-[14px]' : 'text-[15px]')}>
          <span className="font-bold text-muted">{r.k}</span>
          <span className="text-right font-extrabold">{r.v}</span>
        </div>
      ))}
    </div>
  );
}

export interface ConfirmDeleteProps {
  onCancel: () => void;
  onConfirm: () => void;
  /** mobile = aviso centralizado e botões grandes; web = faixa rosa em linha. */
  size?: 'mobile' | 'web';
}

/** Confirmação de exclusão. Avisa que excluir altera o relatório do mês. */
export function ConfirmDelete({ onCancel, onConfirm, size = 'mobile' }: ConfirmDeleteProps) {
  if (size === 'web') {
    return (
      <div className="flex items-center gap-[8px] rounded-[14px] bg-pink-wash px-[12px] py-[10px]">
        <span className="flex-1 text-[14px] font-bold">Excluir este registro?</span>
        <Button variant="outline" size="h38" onClick={onCancel}>
          Cancelar
        </Button>
        <Button variant="primary" size="h38" onClick={onConfirm}>
          Sim, excluir
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-[8px]">
      <div className="text-center text-[15px] font-bold">Excluir este registro? Isso altera o relatório do mês.</div>
      <div className="grid grid-cols-2 gap-[8px]">
        <Button variant="outline" size="h54" onClick={onCancel}>
          Cancelar
        </Button>
        <Button variant="primary" size="h54" onClick={onConfirm}>
          Sim, excluir
        </Button>
      </div>
    </div>
  );
}

export interface TransactionDetailProps {
  kind: TxKind;
  /** Data por extenso ("Quarta-feira, 11 de novembro"). */
  date: string;
  title: string;
  amount: string;
  rows: DetailRow[];
  /** Mostra a confirmação de exclusão no lugar das ações. */
  confirming: boolean;
  onAskDelete: () => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
  onClose: () => void;
  /** mobile = conteúdo da folha inferior; web = conteúdo do modal (com botão fechar). */
  size?: 'mobile' | 'web';
}

/** Detalhe de um lançamento, com opção de excluir (pede confirmação). */
export function TransactionDetail(props: TransactionDetailProps) {
  const { kind, date, title, amount, rows, confirming, onAskDelete, onCancelDelete, onConfirmDelete, onClose, size = 'mobile' } = props;
  const web = size === 'web';
  return (
    <div className="flex flex-col gap-[14px]">
      <div className="flex items-center gap-[10px]">
        <KindPill kind={kind} />
        <span className={cn('text-[14px] font-bold text-muted', web && 'flex-1')}>{date}</span>
        {web && <IconButton icon="close" label="Fechar" variant="subtle" size={34} onClick={onClose} />}
      </div>
      <div className="flex flex-col gap-[4px]">
        <div className="font-display text-[22px] font-semibold">{title}</div>
        <div className="font-display text-[34px] font-semibold tabular-nums">{amount}</div>
      </div>
      <DetailList rows={rows} size={size} />
      {confirming ? (
        <ConfirmDelete size={size} onCancel={onCancelDelete} onConfirm={onConfirmDelete} />
      ) : web ? (
        <div className="flex justify-between gap-[8px]">
          <Button variant="danger" size="h46" icon="delete" onClick={onAskDelete}>
            Excluir registro
          </Button>
          <Button variant="dark" size="h46" className="px-[22px]" onClick={onClose}>
            Fechar
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-[8px]">
          <Button variant="danger" size="h54" icon="delete" onClick={onAskDelete}>
            Excluir
          </Button>
          <Button variant="dark" size="h54" onClick={onClose}>
            Fechar
          </Button>
        </div>
      )}
    </div>
  );
}
