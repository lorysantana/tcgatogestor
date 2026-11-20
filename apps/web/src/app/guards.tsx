import { Navigate } from 'react-router';
import { AccountContext, useSession, useSessionExpiry } from '@/api/hooks';
import { LoginScreen } from '@/screens/LoginScreen';
import { AppShell } from './AppShell';

/** Área logada. Sem sessão (ou se ela acabar no meio do uso), vai para /entrar. */
export function ProtectedApp() {
  const { data: session, isPending } = useSession();
  useSessionExpiry();
  if (isPending) return null;
  if (!session) return <Navigate to="/entrar" replace />;
  return (
    <AccountContext value={session.account}>
      <AppShell />
    </AccountContext>
  );
}

/** Login. Com sessão (inclusive logo depois de escolher a conta), vai para o Início. */
export function LoginRoute() {
  const { data: session, isPending } = useSession();
  if (isPending) return null;
  return session ? <Navigate to="/" replace /> : <LoginScreen />;
}
