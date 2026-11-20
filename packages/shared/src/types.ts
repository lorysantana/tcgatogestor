/** Valores monetários são sempre em centavos (inteiros). */
export type Cents = number;
/** Data no formato ISO curto: AAAA-MM-DD. */
export type IsoDate = string;
/** Mês no formato AAAA-MM. */
export type YearMonth = string;

export type Modalidade = 'Carta registrada' | 'Impresso módico' | 'PAC' | 'SEDEX';

export interface Sale {
  id: number;
  date: IsoDate;
  product: string;
  qty: number;
  total: Cents;
  obs: string;
  /** Nome de quem registrou. Os dados fictícios não têm; a tela mostra quem está logado. */
  createdBy?: string;
}

export interface Ship {
  id: number;
  date: IsoDate;
  mod: Modalidade;
  cost: Cents;
  createdBy?: string;
}

export interface Buy {
  id: number;
  date: IsoDate;
  product: string;
  qty: number;
  total: Cents;
  obs: string;
  createdBy?: string;
}

/** Lançamentos de um período, separados por tipo. */
export interface Ledger {
  sales: Sale[];
  ships: Ship[];
  buys: Buy[];
}

/** Tipo de lançamento: venda física, despacho nos Correios ou compra de cartas. */
export type TxKind = 'Venda' | 'Envio' | 'Compra';

export interface Account {
  name: string;
  email: string;
  /** Cor de fundo do avatar. */
  bg: string;
}

/** Sessão aberta: quem está logado, o dia atual da loja e o primeiro mês com lançamentos. */
export interface Session {
  account: Account;
  /** Dia atual no fuso da loja (America/Sao_Paulo), definido pelo servidor. */
  today: IsoDate;
  /** Limite da seta "mês anterior" nos relatórios. */
  firstMonth: YearMonth;
}
