import { Navigate } from 'react-router';
import { AccountContext, useSession } from '@/api/hooks';
import { LoginScreen } from '@/screens/LoginScreen';
import { AppShell } from './AppShell';

/** Área logada. Sem sessão, vai para /entrar. */
export function ProtectedApp() {
  const { data: account, isPending } = useSession();
  if (isPending) return null;
  if (!account) return <Navigate to="/entrar" replace />;
  return (
    <AccountContext value={account}>
      <AppShell />
    </AccountContext>
  );
}

/** Login. Com sessão (inclusive logo depois de escolher a conta), vai para o Início. */
export function LoginRoute() {
  const { data: account, isPending } = useSession();
  if (isPending) return null;
  return account ? <Navigate to="/" replace /> : <LoginScreen />;
}
