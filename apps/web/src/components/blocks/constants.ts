// Constantes compartilhadas pelos blocos (separadas dos componentes por causa do Fast Refresh).

export type AppSection = 'inicio' | 'vendas' | 'gastos' | 'relatorios';

export const NAV_ITEMS: { key: AppSection; icon: string; label: string }[] = [
  { key: 'inicio', icon: 'home', label: 'Início' },
  { key: 'vendas', icon: 'point_of_sale', label: 'Vendas' },
  { key: 'gastos', icon: 'payments', label: 'Gastos' },
  { key: 'relatorios', icon: 'bar_chart', label: 'Relatórios' },
];

export interface KpiTone {
  icon: string;
  bg: string;
  fg: string;
}

/** Ícones e cores dos indicadores, como no protótipo. */
export const KPI_TONES = {
  vendas: { icon: 'point_of_sale', bg: '#ffe2eb', fg: '#c42f78' },
  correios: { icon: 'local_shipping', bg: '#e3f7fa', fg: '#1f7480' },
  compras: { icon: 'style', bg: '#fff1d6', fg: '#8a5a00' },
  saldo: { icon: 'account_balance_wallet', bg: '#ffe2eb', fg: '#c42f78' },
} satisfies Record<string, KpiTone>;

/*
 * Tabelas da versão web. As colunas usam CSS grid com as larguras exatas do protótipo:
 *   Vendas do mês:      80px minmax(0,1fr) 60px 200px 110px
 *   Transações do mês:  90px 100px minmax(0,1fr) 220px 120px
 *   Atividade de hoje:  44px minmax(0,1fr) 220px 110px
 */
export const TABLE_COLUMNS = {
  vendas: '80px minmax(0,1fr) 60px 200px 110px',
  transacoes: '90px 100px minmax(0,1fr) 220px 120px',
  atividade: '44px minmax(0,1fr) 220px 110px',
} as const;

export { recentProducts } from '@/lib/ledger';
