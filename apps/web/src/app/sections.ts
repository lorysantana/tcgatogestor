import type { AppSection } from '@/components/blocks/constants';

/** Rotas das quatro seções do menu (os caminhos da web no protótipo). */
export const SECTION_PATH: Record<AppSection, string> = {
  inicio: '/',
  vendas: '/vendas',
  gastos: '/gastos',
  relatorios: '/relatorios',
};

const ENTRIES = Object.entries(SECTION_PATH) as [AppSection, string][];

/** Seção cuja rota é exatamente `pathname` (telas que mostram a barra inferior no celular). */
export const sectionAt = (pathname: string) => ENTRIES.find(([, p]) => p === pathname)?.[0];

/** Seção que contém `pathname` (ex.: /vendas/nova → vendas). */
export const sectionOf = (pathname: string) => sectionAt('/' + pathname.split('/')[1]) ?? 'inicio';
