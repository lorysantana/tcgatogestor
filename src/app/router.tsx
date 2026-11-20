import { createBrowserRouter, Navigate } from 'react-router';
import { ExpensesScreen } from '@/screens/ExpensesScreen';
import { HomeScreen } from '@/screens/HomeScreen';
import { ReportsScreen } from '@/screens/ReportsScreen';
import { NewSaleScreen, SaleSuccessScreen, SalesScreen } from '@/screens/SalesScreen';
import { LoginRoute, ProtectedApp } from './guards';

/** Mesmas rotas no celular e na web; cada tela escolhe a própria versão pela largura. */
export const router = createBrowserRouter([
  { path: '/entrar', Component: LoginRoute },
  {
    Component: ProtectedApp,
    children: [
      { index: true, Component: HomeScreen },
      { path: 'vendas', Component: SalesScreen },
      { path: 'vendas/nova', Component: NewSaleScreen },
      { path: 'vendas/registrada', Component: SaleSuccessScreen },
      { path: 'gastos', Component: ExpensesScreen },
      { path: 'relatorios', Component: ReportsScreen },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
