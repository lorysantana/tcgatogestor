import { useState } from 'react';
import { useAccounts, useSignIn } from '@/api/hooks';
import { AccountPicker, MobileLogin, WebLogin } from '@/components/blocks/Auth';
import { BottomSheet } from '@/components/blocks/Overlay';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import type { Account } from '@/lib/types';

/** Entrar com Google e escolher a conta. O guarda de rota leva ao Início assim que a sessão existe. */
export function LoginScreen() {
  const accounts = useAccounts();
  const signIn = useSignIn();
  const [choosing, setChoosing] = useState(false);
  const desktop = useIsDesktop();
  const choose = (a: Account) => signIn.mutate(a.email);

  if (desktop) {
    return (
      <div className="flex h-svh bg-surface">
        <WebLogin accounts={accounts} choosing={choosing} onSignIn={() => setChoosing(true)} onSelect={choose} />
      </div>
    );
  }
  return (
    <div className="relative flex h-svh flex-col overflow-hidden bg-surface pt-[env(safe-area-inset-top)]">
      <MobileLogin onSignIn={() => setChoosing(true)} />
      <BottomSheet open={choosing} onClose={() => setChoosing(false)} label="Escolha uma conta">
        <AccountPicker accounts={accounts} onSelect={choose} />
      </BottomSheet>
    </div>
  );
}
