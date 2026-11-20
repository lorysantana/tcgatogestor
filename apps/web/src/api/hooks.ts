import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, useEffect } from 'react';
import type { Account, Ledger, Session, TxKind, YearMonth } from '@/lib/types';
import { api, type NewBuy, type NewSale, type NewShip, syncClock } from '.';
import { UNAUTHORIZED_EVENT } from './http';

/** Hooks de dados (TanStack Query). As telas usam só estes, nunca `api` direto. */

const keys = {
  session: ['session'],
  accounts: ['accounts'],
  ledger: ['ledger'],
  month: (m: YearMonth) => ['ledger', 'month', m],
  recent: ['ledger', 'recent-products'],
} as const;

const EMPTY: Ledger = { sales: [], ships: [], buys: [] };

/* ---------- Sessão ---------- */

async function loadSession(): Promise<Session | null> {
  const session = await api.auth.getSession();
  if (session) syncClock(session);
  return session;
}

/**
 * Sessão (conta, dia atual e primeiro mês). Recarrega ao voltar para a aba depois de 1 min,
 * para o "Hoje" virar depois da meia-noite e uma conta desativada perder o acesso.
 */
export const useSession = () => useQuery({ queryKey: keys.session, queryFn: loadSession, staleTime: 60_000, refetchOnWindowFocus: true });

/** Se a API responder 401 no meio do uso (sessão encerrada), volta para o login. */
export function useSessionExpiry() {
  const qc = useQueryClient();
  useEffect(() => {
    const expire = () => {
      qc.removeQueries({ queryKey: keys.ledger });
      qc.setQueryData(keys.session, null);
    };
    window.addEventListener(UNAUTHORIZED_EVENT, expire);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, expire);
  }, [qc]);
}

/**
 * Conta logada, fornecida pelo guarda da área protegida. Vem por contexto (e não direto da
 * sessão) para que, ao sair, nenhuma tela renderize com a sessão já vazia antes do redirecionamento.
 */
export const AccountContext = createContext<Account | null>(null);

export function useAccount(): Account {
  const account = useContext(AccountContext);
  if (!account) throw new Error('useAccount usado fora da área logada');
  return account;
}

/** Contas autorizadas. `enabled` = false evita a busca onde ela não é usada (login com a API real). */
export function useAccounts(enabled = true): Account[] {
  return useQuery({ queryKey: keys.accounts, queryFn: () => api.auth.listAccounts(), enabled }).data ?? [];
}

export function useSignIn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (email?: string) => api.auth.signIn(email),
    onSuccess: (session) => {
      syncClock(session);
      qc.setQueryData(keys.session, session);
    },
  });
}

export function useSignOut() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.auth.signOut(),
    onSuccess: () => {
      qc.removeQueries({ queryKey: keys.ledger });
      qc.setQueryData(keys.session, null);
    },
  });
}

/* ---------- Lançamentos ---------- */

/** Lançamentos do mês. Ao trocar de mês, mostra o anterior até o novo chegar. */
export function useMonthLedger(month: YearMonth): Ledger {
  return useQuery({ queryKey: keys.month(month), queryFn: () => api.ledger.getMonth(month), placeholderData: keepPreviousData }).data ?? EMPTY;
}

export function useRecentProducts(limit = 6): string[] {
  return useQuery({ queryKey: keys.recent, queryFn: () => api.ledger.recentProducts(limit) }).data ?? [];
}

/** Mutação que recarrega tudo que depende dos lançamentos ao terminar. */
function useLedgerMutation<I, O>(fn: (input: I) => Promise<O>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: keys.ledger }) });
}

export const useCreateSale = () => useLedgerMutation((s: NewSale) => api.ledger.createSale(s));
export const useCreateShip = () => useLedgerMutation((s: NewShip) => api.ledger.createShip(s));
export const useCreateBuy = () => useLedgerMutation((b: NewBuy) => api.ledger.createBuy(b));
export const useRemoveTx = () => useLedgerMutation((t: { kind: TxKind; id: number }) => api.ledger.remove(t.kind, t.id));
