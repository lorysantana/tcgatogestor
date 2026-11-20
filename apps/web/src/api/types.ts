import type { Account, Buy, Ledger, Sale, Session, Ship, TxKind, YearMonth } from '@/lib/types';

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
  /**
   * true: o login mostra o seletor de contas do protótipo (mock).
   * false: "Entrar com Google" vai direto para o seletor do próprio Google (API real).
   */
  readonly accountPicker: boolean;
  /** Quem está logado, o dia atual da loja e o primeiro mês com lançamentos; null sem sessão. */
  getSession(): Promise<Session | null>;
  /** Contas autorizadas (Beatriz e Pedro), para "Trocar conta". */
  listAccounts(): Promise<Account[]>;
  /**
   * Entra com Google. No mock, entra direto na conta escolhida. Na API real, redireciona para o
   * Google (com a conta sugerida, se houver) e a página é recarregada na volta; a promessa não termina.
   */
  signIn(email?: string): Promise<Session>;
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
