import { useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { useAccount, useRemoveTx, useSignOut } from '@/api/hooks';
import { MobileBottomNav, WebSidebar } from '@/components/blocks/Navigation';
import { BottomSheet, Modal } from '@/components/blocks/Overlay';
import { TransactionDetail } from '@/components/blocks/TransactionDetail';
import { Toast } from '@/components/ui/Toast';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { dateLong } from '@/lib/format';
import { txDetail } from '@/lib/ledger';
import { closeTx, setConfirmingDelete, showToast, useToastText, useTxDetail } from './feedback';
import { SECTION_PATH, sectionAt, sectionOf } from './sections';

type Variant = 'mobile' | 'web';

/** Área logada: menu lateral na web, barra inferior no celular. As telas entram no <Outlet />. */
export function AppShell() {
  const { pathname } = useLocation();
  useEffect(closeTx, [pathname]);
  return useIsDesktop() ? <WebShell pathname={pathname} /> : <MobileShell pathname={pathname} />;
}

function WebShell({ pathname }: { pathname: string }) {
  const navigate = useNavigate();
  const account = useAccount();
  const signOut = useSignOut();
  return (
    <div className="grid h-svh grid-cols-[240px_minmax(0,1fr)] bg-surface">
      <WebSidebar active={sectionOf(pathname)} onNavigate={(s) => navigate(SECTION_PATH[s])} operator={account.name} onLogout={() => signOut.mutate()} />
      <main className="relative min-h-0 min-w-0">
        <div className="flex h-full flex-col overflow-y-auto">
          {/* Altura útil do protótipo (900 − 41 da barra do navegador). Em janelas mais baixas a página rola em vez de esmagar as tabelas. */}
          <div className="flex min-h-[859px] flex-1 flex-col">
            <Outlet />
          </div>
        </div>
        <TxDetailOverlay variant="web" />
        <ToastHost variant="web" />
      </main>
    </div>
  );
}

function MobileShell({ pathname }: { pathname: string }) {
  const navigate = useNavigate();
  const section = sectionAt(pathname);
  return (
    <div className="relative flex h-svh flex-col overflow-hidden bg-surface pt-[env(safe-area-inset-top)]">
      <Outlet />
      {section && <MobileBottomNav active={section} onNavigate={(s) => navigate(SECTION_PATH[s])} />}
      <TxDetailOverlay variant="mobile" />
      <ToastHost variant="mobile" />
    </div>
  );
}

/** Detalhe do lançamento: folha inferior no celular, modal sobre a área principal na web. */
function TxDetailOverlay({ variant }: { variant: Variant }) {
  const { tx, confirming } = useTxDetail();
  const account = useAccount();
  const remove = useRemoveTx();
  const web = variant === 'web';
  const Overlay = web ? Modal : BottomSheet;
  const detail = tx && txDetail(tx, account.name);
  return (
    <Overlay open={!!tx} onClose={closeTx} contained={web} label="Detalhe do lançamento">
      {tx && detail && (
        <TransactionDetail
          size={variant}
          kind={tx.kind}
          date={dateLong(tx.date)}
          {...detail}
          confirming={confirming}
          onAskDelete={() => setConfirmingDelete(true)}
          onCancelDelete={() => setConfirmingDelete(false)}
          onConfirmDelete={() =>
            remove.mutate(tx, {
              onSuccess: () => {
                closeTx();
                showToast('Registro excluído');
              },
              onError: (e) => showToast(e.message),
            })
          }
          onClose={closeTx}
        />
      )}
    </Overlay>
  );
}

/** Toast global (confirmações e erros). Também usado na tela de login. */
export function ToastHost({ variant }: { variant: Variant }) {
  const text = useToastText();
  if (!text) return null;
  // No celular o protótipo mede 58 px a partir do topo do aparelho, contando os 48 px da barra de status.
  return (
    <Toast placement={variant} className={variant === 'mobile' ? 'top-[calc(env(safe-area-inset-top)+10px)]' : undefined}>
      {text}
    </Toast>
  );
}
