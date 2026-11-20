import { recentProducts } from '@/lib/ledger';
import type { Account, Ledger, Session } from '@/lib/types';
import { ACCOUNTS, seed, TODAY } from '@/mocks/seed';
import type { Api } from './types';

/*
 * Backend fictício em memória, com os dados do protótipo (out e nov de 2026).
 * Os lançamentos voltam ao estado inicial ao recarregar; a sessão fica no localStorage.
 */

const SESSION_KEY = 'tcgato:session';

const db: Ledger = seed();
let nextId = Math.max(...[...db.sales, ...db.ships, ...db.buys].map((x) => x.id)) + 1;

let sessionEmail = readSession();

function readSession(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

function writeSession(email: string | null) {
  sessionEmail = email;
  try {
    if (email) localStorage.setItem(SESSION_KEY, email);
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // Sem armazenamento (aba privada): a sessão fica só na memória.
  }
}

const currentAccount = (): Account | null => ACCOUNTS.find((a) => a.email === sessionEmail) ?? null;
const stamp = <T>(input: T) => ({ ...input, id: nextId++, createdBy: currentAccount()?.name });
const inMonth = <T extends { date: string }>(xs: T[], month: string) => xs.filter((x) => x.date.startsWith(month));
const without = <T extends { id: number }>(xs: T[], id: number) => xs.filter((x) => x.id !== id);

/** No mock, "hoje" fica preso em 11/11/2026 (o dia do protótipo) e os dados começam em outubro. */
const session = (account: Account | null): Session | null => account && { account, today: TODAY, firstMonth: '2026-10' };

export const mockApi: Api = {
  auth: {
    accountPicker: true,
    getSession: async () => session(currentAccount()),
    listAccounts: async () => ACCOUNTS,
    signIn: async (email) => {
      const account = ACCOUNTS.find((a) => a.email === email);
      if (!account) throw new Error('Conta não autorizada');
      writeSession(account.email);
      return session(account)!;
    },
    signOut: async () => writeSession(null),
  },
  ledger: {
    getMonth: async (month) => ({ sales: inMonth(db.sales, month), ships: inMonth(db.ships, month), buys: inMonth(db.buys, month) }),
    recentProducts: async (limit) => recentProducts(db.sales, limit),
    createSale: async (input) => {
      const sale = stamp(input);
      db.sales = [...db.sales, sale];
      return sale;
    },
    createShip: async (input) => {
      const ship = stamp(input);
      db.ships = [...db.ships, ship];
      return ship;
    },
    createBuy: async (input) => {
      const buy = stamp(input);
      db.buys = [...db.buys, buy];
      return buy;
    },
    remove: async (kind, id) => {
      if (kind === 'Venda') db.sales = without(db.sales, id);
      else if (kind === 'Envio') db.ships = without(db.ships, id);
      else db.buys = without(db.buys, id);
    },
  },
};
