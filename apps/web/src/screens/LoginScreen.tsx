import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { api } from '@/api';
import { useAccounts, useSignIn } from '@/api/hooks';
import { ToastHost } from '@/app/AppShell';
import { showToast } from '@/app/feedback';
import { AccountPicker, MobileLogin, WebLogin } from '@/components/blocks/Auth';
import { BottomSheet } from '@/components/blocks/Overlay';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import type { Account } from '@/lib/types';

/** Mensagens dos erros que a API manda de volta do Google (`/entrar?erro=...`). */
const LOGIN_ERRORS: Record<string, string> = {
  'nao-autorizado': 'Esta conta não tem acesso ao TCGato Gestor',
  'falha-no-login': 'Não foi possível entrar. Tente de novo.',
};

/**
 * Entrar com Google. Com a API real, o botão vai direto ao seletor do Google; com o mock, abre o
 * seletor de contas do protótipo. O guarda de rota leva ao Início assim que a sessão existe.
 */
export function LoginScreen() {
  const picker = api.auth.accountPicker;
  const accounts = useAccounts(picker);
  const signIn = useSignIn();
  const [choosing, setChoosing] = useState(false);
  const desktop = useIsDesktop();
  const choose = (a: Account) => signIn.mutate(a.email);
  const start = () => (picker ? setChoosing(true) : signIn.mutate(undefined));

  // Conta recusada ou login interrompido: avisa uma vez e limpa o endereço.
  const [params, setParams] = useSearchParams();
  const error = params.get('erro');
  useEffect(() => {
    if (!error) return;
    showToast(LOGIN_ERRORS[error] ?? LOGIN_ERRORS['falha-no-login']);
    setParams({}, { replace: true });
  }, [error, setParams]);

  if (desktop) {
    return (
      <div className="relative flex h-svh bg-surface">
        <WebLogin accounts={accounts} choosing={choosing} onSignIn={start} onSelect={choose} />
        <ToastHost variant="web" />
      </div>
    );
  }
  return (
    <div className="relative flex h-svh flex-col overflow-hidden bg-surface pt-[env(safe-area-inset-top)]">
      <MobileLogin onSignIn={start} />
      <BottomSheet open={choosing} onClose={() => setChoosing(false)} label="Escolha uma conta">
        <AccountPicker accounts={accounts} onSelect={choose} />
      </BottomSheet>
      <ToastHost variant="mobile" />
    </div>
  );
}
