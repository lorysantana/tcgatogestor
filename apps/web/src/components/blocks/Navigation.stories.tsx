import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Greeting } from './Greeting';
import { MobileBottomNav, MobileTopBar, WebSidebar, type AppSection } from './Navigation';

const meta = {
  title: 'Blocos/Navegação',
  parameters: { layout: 'centered' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function BottomNavDemo() {
  const [active, setActive] = useState<AppSection>('inicio');
  return (
    <div className="w-[390px]">
      <MobileBottomNav active={active} onNavigate={setActive} />
    </div>
  );
}

export const BarraInferior: Story = { name: 'MobileBottomNav', render: () => <BottomNavDemo /> };

function SidebarDemo() {
  const [active, setActive] = useState<AppSection>('inicio');
  return (
    <div className="flex h-[859px] w-[240px]">
      <WebSidebar className="flex-1" active={active} onNavigate={setActive} operator="Beatriz" onLogout={fn()} />
    </div>
  );
}

export const MenuLateral: Story = { name: 'WebSidebar', render: () => <SidebarDemo /> };

export const TopoComVoltar: Story = {
  name: 'MobileTopBar',
  render: () => (
    <div className="w-[390px]">
      <MobileTopBar title="Nova venda física" onBack={fn()} />
    </div>
  ),
};

export const Saudacao: Story = {
  name: 'Greeting',
  render: () => (
    <div className="flex flex-col items-start gap-[24px]">
      <Greeting name="Beatriz" date="Quarta, 11 de novembro" />
      <Greeting name="Beatriz" date="Quarta, 11 de novembro" size="web" />
    </div>
  ),
};
