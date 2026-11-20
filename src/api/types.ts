import type { Account, Buy, Ledger, Sale, Ship, TxKind, YearMonth } from '@/lib/types';

/*
 * Contrato entre o frontend e o backend (Etapa 3). As telas só conhecem estas interfaces;
 * trocar o mock por chamadas HTTP não muda nenhum componente.
 */

/** O que os formulários enviam. Id e autor são definidos pelo servidor. */
export type NewSale = Omit<Sale, 'id' | 'createdBy'>;
export type NewShip = Omit<Ship, 'id' | 'createdBy'>;
export type NewBuy = Omit<Buy, 'id' | 'createdBy'>;

/** Sessão e contas autorizadas (RN01: só contas da TCGato Store entram). */
export interface AuthApi {
  /** Quem está logado, ou null. */
  getSession(): Promise<Account | null>;
  /** Contas autorizadas. No mock faz o papel do seletor de contas do Google. */
  listAccounts(): Promise<Account[]>;
  /** No backend real, conclui o login com Google (OAuth) e rejeita contas não autorizadas. */
  signIn(email: string): Promise<Account>;
  signOut(): Promise<void>;
}

/** Lançamentos: vendas físicas, despachos nos Correios e compras de cartas. */
export interface LedgerApi {
  /** Todos os lançamentos de um mês. */
  getMonth(month: YearMonth): Promise<Ledger>;
  /** Últimos produtos vendidos, sem repetir (sugestões da nova venda). */
  recentProducts(limit: number): Promise<string[]>;
  createSale(input: NewSale): Promise<Sale>;
  createShip(input: NewShip): Promise<Ship>;
  createBuy(input: NewBuy): Promise<Buy>;
  remove(kind: TxKind, id: number): Promise<void>;
}

export interface Api {
  auth: AuthApi;
  ledger: LedgerApi;
}
