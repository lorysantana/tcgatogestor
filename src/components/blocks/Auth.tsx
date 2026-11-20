import logo from '@/assets/tcgato-logo.png';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Pill } from '@/components/ui/Pill';
import { SectionTitle } from '@/components/ui/Typography';
import { cn } from '@/lib/cn';
import type { Account } from '@/lib/types';

export interface GoogleSignInButtonProps {
  onClick: () => void;
  /** mobile = 62 px com sombra; web = 58 px, largura total. */
  size?: 'mobile' | 'web';
  className?: string;
}

/** Botão "Entrar com Google". */
export function GoogleSignInButton({ onClick, size = 'mobile', className }: GoogleSignInButtonProps) {
  const web = size === 'web';
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex items-center justify-center border-2 border-solid border-border bg-white font-extrabold text-ink hover:border-pink-light',
        web ? 'h-[58px] w-full gap-[12px] rounded-[18px] text-[17px]' : 'h-[62px] gap-[14px] rounded-[20px] text-[18px] shadow-google',
        className,
      )}
    >
      <Avatar name="G" size={web ? 28 : 30} color="#ffe2eb" className="text-pink-ink" />
      Entrar com Google
    </button>
  );
}

/** Aviso com cadeado: "Somente contas autorizadas da TCGato Store" (RN01). */
export function AuthNotice({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center justify-center gap-[6px] text-[13px] text-muted', className)}>
      <Icon name="lock" size={16} />
      Somente contas autorizadas da TCGato Store
    </div>
  );
}

export interface AccountOptionProps {
  account: Account;
  onSelect: (account: Account) => void;
  /** mobile = avatar 42 e seta; web = avatar 38, sem seta. */
  size?: 'mobile' | 'web';
}

/** Conta autorizada para escolher no login (Beatriz ou Pedro). */
export function AccountOption({ account, onSelect, size = 'mobile' }: AccountOptionProps) {
  const web = size === 'web';
  return (
    <button
      type="button"
      onClick={() => onSelect(account)}
      className={cn(
        'flex items-center gap-[12px] border-[1.5px] border-solid border-border bg-white text-left text-ink hover:border-pink-light',
        web ? 'rounded-[16px] px-[12px] py-[10px]' : 'rounded-[18px] p-[12px]',
      )}
    >
      {/* Na web o avatar herda o tamanho padrão de fonte do <button> do navegador (13,33 px), como no protótipo. */}
      <Avatar name={account.name} size={web ? 38 : 42} color={account.bg} className={web ? 'text-[13.3333px]' : undefined} />
      <span className="flex flex-1 flex-col">
        <span className={cn('font-extrabold', web ? 'text-[15px]' : 'text-[16px]')}>{account.name}</span>
        <span className="text-[13px] text-muted">{account.email}</span>
      </span>
      {!web && <Icon name="chevron_right" size={22} className="text-muted" />}
    </button>
  );
}

export interface AccountPickerProps {
  accounts: Account[];
  onSelect: (account: Account) => void;
}

/** Conteúdo da folha "Escolha uma conta" (celular). */
export function AccountPicker({ accounts, onSelect }: AccountPickerProps) {
  return (
    <div className="flex flex-col gap-[14px]">
      <div className="flex flex-col gap-[2px]">
        <SectionTitle size={21}>Escolha uma conta</SectionTitle>
        <div className="text-[14px] text-muted">para continuar no TCGato Gestor</div>
      </div>
      {accounts.map((a) => (
        <AccountOption key={a.email} account={a} onSelect={onSelect} />
      ))}
    </div>
  );
}

export interface ProfileSheetProps {
  account: Account;
  onSwitchAccount: () => void;
  onLogout: () => void;
}

/** Conteúdo da folha de perfil (celular): quem está logado, trocar de conta e sair. */
export function ProfileSheet({ account, onSwitchAccount, onLogout }: ProfileSheetProps) {
  return (
    <div className="flex flex-col gap-[12px]">
      <div className="flex items-center gap-[12px]">
        <Avatar name={account.name} size={52} />
        <div className="flex flex-col">
          <span className="font-display text-[20px] font-semibold">{account.name}</span>
          <span className="text-[14px] text-muted">{account.email}</span>
        </div>
      </div>
      <Button variant="outline" size="h54" className="justify-start gap-[10px]" onClick={onSwitchAccount}>
        <Icon name="switch_account" size={22} className="text-teal-ink" />
        Trocar de conta
      </Button>
      <Button variant="soft" size="h54" icon="logout" iconSize={22} className="justify-start gap-[10px]" onClick={onLogout}>
        Sair
      </Button>
    </div>
  );
}

/** Círculos decorativos do fundo do login no celular. */
function MobileLoginBackdrop() {
  return (
    <>
      <div className="absolute top-[-200px] right-[-170px] size-[420px] rounded-full bg-teal-soft" />
      <div className="absolute top-[110px] left-[-170px] size-[300px] rounded-full bg-pink-soft" />
      <div className="absolute top-[140px] right-[56px] size-[46px] rounded-full bg-teal" />
      <div className="absolute top-[70px] left-[70px] size-[22px] rounded-full bg-pink-light" />
    </>
  );
}

export interface MobileLoginProps {
  onSignIn: () => void;
  className?: string;
}

/** Tela de login do celular: logo, selo "Gestor", botão do Google e aviso. Ocupa a altura do pai. */
export function MobileLogin({ onSignIn, className }: MobileLoginProps) {
  return (
    <div className={cn('relative flex min-h-0 flex-1 flex-col', className)}>
      <MobileLoginBackdrop />
      <div className="relative flex flex-1 flex-col items-center justify-center gap-[16px] px-[32px]">
        <img src={logo} alt="TCGato · Cards and Cats" className="block h-auto w-[280px]" />
        <Pill variant="brand">Gestor</Pill>
      </div>
      <div className="relative flex flex-col gap-[16px] px-[24px] pb-[44px]">
        <GoogleSignInButton onClick={onSignIn} />
        <AuthNotice />
      </div>
    </div>
  );
}

export interface WebLoginProps {
  accounts: Account[];
  /** Mostra a lista de contas no lugar do botão do Google. */
  choosing: boolean;
  onSignIn: () => void;
  onSelect: (account: Account) => void;
  className?: string;
}

/** Tela de login da web: cartão central sobre círculos decorativos. Ocupa a área do pai. */
export function WebLogin({ accounts, choosing, onSignIn, onSelect, className }: WebLoginProps) {
  return (
    <div className={cn('relative flex flex-1 items-center justify-center overflow-hidden', className)}>
      <div className="absolute top-[-260px] right-[-160px] size-[640px] rounded-full bg-teal-soft" />
      <div className="absolute bottom-[-220px] left-[-120px] size-[480px] rounded-full bg-pink-soft" />
      {/* 440 px + 40 px de padding de cada lado (content-box no protótipo) */}
      <div className="relative flex w-[520px] flex-col items-center gap-[22px] rounded-[32px] bg-white px-[40px] py-[44px] shadow-login">
        <img src={logo} alt="TCGato · Cards and Cats" className="block h-auto w-[300px]" />
        <Pill variant="brand">Gestor</Pill>
        {choosing ? (
          <div className="flex w-full flex-col gap-[8px]">
            <div className="text-center text-[14px] font-bold text-muted">Escolha uma conta</div>
            {accounts.map((a) => (
              <AccountOption key={a.email} account={a} onSelect={onSelect} size="web" />
            ))}
          </div>
        ) : (
          <GoogleSignInButton onClick={onSignIn} size="web" />
        )}
        <AuthNotice />
      </div>
    </div>
  );
}
