import type { Tx } from '@/lib/ledger';
import { createStore, useStore } from '@/lib/store';

/* Toast e detalhe do lançamento: estados de interface globais, abertos de qualquer tela. */

const toast = createStore<string | null>(null);
let toastTimer: ReturnType<typeof setTimeout> | undefined;

/** Mostra a confirmação escura por 2,6 s (como no protótipo). */
export function showToast(text: string) {
  clearTimeout(toastTimer);
  toast.set(text);
  toastTimer = setTimeout(() => toast.set(null), 2600);
}
export const useToastText = () => useStore(toast);

const detail = createStore<{ tx: Tx | null; confirming: boolean }>({ tx: null, confirming: false });

export const openTx = (tx: Tx) => detail.set({ tx, confirming: false });
export const closeTx = () => detail.set({ tx: null, confirming: false });
export const setConfirmingDelete = (confirming: boolean) => detail.set((s) => ({ ...s, confirming }));
export const useTxDetail = () => useStore(detail);
