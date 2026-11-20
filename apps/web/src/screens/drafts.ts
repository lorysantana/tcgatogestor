import { useState } from 'react';
import { today } from '@/api';
import { useCreateBuy, useCreateSale, useCreateShip } from '@/api/hooks';
import { showToast } from '@/app/feedback';
import { formatBRL } from '@/lib/format';
import { MODALIDADES } from '@/lib/tones';
import type { Cents, IsoDate, Modalidade } from '@/lib/types';

/*
 * Rascunhos dos três formulários. Guardam o que foi digitado, validam (produto e valor
 * obrigatórios) e enviam pela API. Celular e web usam os mesmos hooks.
 */

function useDraft<T>(blank: () => T) {
  const [draft, setDraft] = useState(blank);
  const set = (patch: Partial<T>) => setDraft((d) => ({ ...d, ...patch }));
  return { draft, set, reset: () => setDraft(blank()) };
}

/** Envia; se a API recusar ou a rede cair, mostra o motivo no toast e mantém o que foi digitado. */
async function attempt<T>(send: () => Promise<T>): Promise<T | undefined> {
  try {
    return await send();
  } catch (e) {
    showToast(e instanceof Error ? e.message : 'Algo deu errado. Tente de novo.');
  }
}

const unitHint = (cents: Cents, qty: number, unit: string, empty: string) => (qty > 1 && cents ? `${formatBRL(Math.round(cents / qty))} por ${unit}` : empty);

interface ItemDraft {
  product: string;
  qty: number;
  cents: Cents;
  date: IsoDate;
  obs: string;
}

const blankItem = (): ItemDraft => ({ product: '', qty: 1, cents: 0, date: today(), obs: '' });
const toInput = (d: ItemDraft) => ({ date: d.date || today(), product: d.product.trim(), qty: d.qty, total: d.cents, obs: d.obs.trim() });

export function useSaleDraft() {
  const { draft, set, reset } = useDraft(blankItem);
  const create = useCreateSale();
  const ready = draft.product.trim() !== '' && draft.cents > 0;
  return {
    draft,
    set,
    ready,
    unitHint: unitHint(draft.cents, draft.qty, 'unidade', 'Digite só os números, os centavos entram sozinhos'),
    submitLabel: ready ? `Registrar venda · ${formatBRL(draft.cents)}` : 'Registrar venda',
    /** Registra e limpa o formulário. Devolve a venda criada, ou undefined se faltar dado. */
    submit: async () => {
      if (!ready || create.isPending) return;
      const sale = await attempt(() => create.mutateAsync(toInput(draft)));
      if (sale) reset();
      return sale;
    },
  };
}

export function useBuyDraft() {
  const { draft, set, reset } = useDraft(blankItem);
  const create = useCreateBuy();
  const ready = draft.product.trim() !== '' && draft.cents > 0;
  return {
    draft,
    set,
    ready,
    unitHint: unitHint(draft.cents, draft.qty, 'carta', 'Valor total pago pelas cartas'),
    submitLabel: ready ? `Registrar compra · ${formatBRL(draft.cents)}` : 'Registrar compra',
    submit: async () => {
      if (!ready || create.isPending) return;
      const buy = await attempt(() => create.mutateAsync(toInput(draft)));
      if (buy) reset();
      return buy;
    },
  };
}

const FIRST_MOD: Modalidade = 'Carta registrada';
const blankShip = (): { mod: Modalidade; cents: Cents } => ({ mod: FIRST_MOD, cents: MODALIDADES[FIRST_MOD].def });

/** Despacho do dia: modalidade (que sugere o valor de referência) e valor pago na agência. */
export function useShipDraft() {
  const { draft, set, reset } = useDraft(blankShip);
  const create = useCreateShip();
  return {
    draft,
    set,
    ready: draft.cents > 0,
    submitLabel: `Registrar despacho · ${formatBRL(draft.cents)}`,
    submit: async () => {
      if (draft.cents <= 0 || create.isPending) return;
      const ship = await attempt(() => create.mutateAsync({ date: today(), mod: draft.mod, cost: draft.cents }));
      if (ship) reset();
      return ship;
    },
  };
}

export type SaleDraft = ReturnType<typeof useSaleDraft>;
export type BuyDraft = ReturnType<typeof useBuyDraft>;
export type ShipDraft = ReturnType<typeof useShipDraft>;
