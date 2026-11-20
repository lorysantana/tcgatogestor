import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { ACCOUNTS } from '@/mocks/seed';
import { AccountOption, AccountPicker, AuthNotice, GoogleSignInButton, MobileLogin, ProfileSheet, WebLogin } from './Auth';
import { BottomSheet } from './Overlay';

const meta = {
  title: 'Blocos/Login e conta',
  parameters: { layout: 'centered' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** Mesma área útil do celular no protótipo: 390 × 796 (844 menos a barra de status). */
const Phone = ({ children }: { children: React.ReactNode }) => (
  <div className="relative flex h-[796px] w-[390px] flex-col overflow-hidden bg-surface">{children}</div>
);

function MobileLoginDemo() {
  const [sheet, setSheet] = useState(false);
  return (
    <Phone>
      <MobileLogin onSignIn={() => setSheet(true)} />
      <BottomSheet contained open={sheet} onClose={() => setSheet(false)} label="Escolha uma conta">
        <AccountPicker accounts={ACCOUNTS} onSelect={() => setSheet(false)} />
      </BottomSheet>
    </Phone>
  );
}

export const LoginCelular: Story = { name: 'MobileLogin', render: () => <MobileLoginDemo /> };

function WebLoginDemo() {
  const [choosing, setChoosing] = useState(false);
  return (
    <div className="flex h-[859px] w-[1360px] bg-surface">
      <WebLogin accounts={ACCOUNTS} choosing={choosing} onSignIn={() => setChoosing(true)} onSelect={() => setChoosing(false)} />
    </div>
  );
}

export const LoginWeb: Story = { name: 'WebLogin', parameters: { layout: 'fullscreen' }, render: () => <WebLoginDemo /> };

export const BotaoGoogle: Story = {
  name: 'GoogleSignInButton e AuthNotice',
  render: () => (
    <div className="flex w-[342px] flex-col gap-[16px]">
      <GoogleSignInButton onClick={fn()} />
      <GoogleSignInButton onClick={fn()} size="web" />
      <AuthNotice />
    </div>
  ),
};

export const Contas: Story = {
  name: 'AccountOption',
  render: () => (
    <div className="flex w-[350px] flex-col gap-[8px]">
      {ACCOUNTS.map((a) => (
        <AccountOption key={a.email} account={a} onSelect={fn()} />
      ))}
      {ACCOUNTS.map((a) => (
        <AccountOption key={a.email + 'w'} account={a} onSelect={fn()} size="web" />
      ))}
    </div>
  ),
};

export const FolhaDePerfil: Story = {
  name: 'ProfileSheet (na BottomSheet)',
  render: () => (
    <Phone>
      <BottomSheet contained open onClose={fn()} label="Perfil">
        <ProfileSheet account={ACCOUNTS[0]} onSwitchAccount={fn()} onLogout={fn()} />
      </BottomSheet>
    </Phone>
  ),
};

export const FolhaDeContas: Story = {
  name: 'AccountPicker (na BottomSheet)',
  render: () => (
    <Phone>
      <BottomSheet contained open onClose={fn()} label="Escolha uma conta">
        <AccountPicker accounts={ACCOUNTS} onSelect={fn()} />
      </BottomSheet>
    </Phone>
  ),
};
