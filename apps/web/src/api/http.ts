import type { Account, Buy, Ledger, Sale, Session, Ship, TxKind } from '@/lib/types';
import type { Api } from './types';

/*
 * Implementação real da `Api`: chamadas à API do TCGato Gestor no mesmo domínio (/api).
 * O cookie de sessão vai sozinho (HttpOnly, mesma origem); nenhum token passa pelo JavaScript.
 */

/** Disparado quando a sessão acaba no meio do uso (401). Os hooks voltam para o login. */
export const UNAUTHORIZED_EVENT = 'tcgato:unauthorized';

/** Erro com a mensagem em português enviada pela API, pronta para o toast. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      ...init,
      credentials: 'same-origin',
      headers: init.body ? { 'Content-Type': 'application/json', ...init.headers } : init.headers,
    });
  } catch {
    throw new ApiError(0, 'offline', 'Sem conexão. Confira a internet e tente de novo.');
  }
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => null);
  if (res.ok) return body as T;
  if (res.status === 401) window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
  throw new ApiError(res.status, body?.error?.code ?? 'http_error', body?.error?.message ?? 'Algo deu errado. Tente de novo.');
}

const post = <T>(path: string, data: unknown) => call<T>(path, { method: 'POST', body: JSON.stringify(data) });

const TABLE: Record<TxKind, string> = { Venda: 'sales', Envio: 'ships', Compra: 'buys' };

export const httpApi: Api = {
  auth: {
    accountPicker: false,
    getSession: async () => {
      try {
        return await call<Session>('/session');
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) return null;
        throw e;
      }
    },
    listAccounts: () => call<Account[]>('/accounts'),
    signIn: (email) => {
      window.location.assign('/api/auth/google' + (email ? `?hint=${encodeURIComponent(email)}` : ''));
      // A página sai para o Google; nada mais acontece aqui.
      return new Promise<never>(() => {});
    },
    signOut: () => call<void>('/auth/logout', { method: 'POST' }),
  },
  ledger: {
    getMonth: (month) => call<Ledger>(`/ledger?month=${month}`),
    recentProducts: (limit) => call<string[]>(`/products/recent?limit=${limit}`),
    createSale: (input) => post<Sale>('/sales', input),
    createShip: (input) => post<Ship>('/ships', input),
    createBuy: (input) => post<Buy>('/buys', input),
    remove: (kind, id) => call<void>(`/${TABLE[kind]}/${id}`, { method: 'DELETE' }),
  },
};
