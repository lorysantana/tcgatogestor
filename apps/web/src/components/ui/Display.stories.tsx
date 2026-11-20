import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Avatar } from './Avatar';
import { Card, EmptyState, ListCard } from './Card';
import { Chip } from './Chip';
import { KindPill, Pill } from './Pill';
import { LegendDot, ProgressBar } from './ProgressBar';
import { SegmentedControl } from './SegmentedControl';
import { Toast } from './Toast';
import { PageHeader, SectionTitle, TitleCount } from './Typography';

const meta = {
  title: 'Primitivos/Exibição',
  parameters: { layout: 'padded' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Avatares: Story = {
  name: 'Avatar',
  render: () => (
    <div className="flex items-center gap-[16px]">
      <Avatar name="G" size={28} color="#ffe2eb" className="text-pink-ink" />
      <Avatar name="G" size={30} color="#ffe2eb" className="text-pink-ink" />
      <Avatar name="Beatriz" size={38} />
      <Avatar name="Pedro" size={42} color="#beecf4" />
      <Avatar name="Beatriz" size={46} />
      <Avatar name="Beatriz" size={52} />
    </div>
  ),
};

export const Pilulas: Story = {
  name: 'Pill e KindPill',
  render: () => (
    <div className="flex flex-col items-start gap-[16px]">
      <div className="flex items-center gap-[12px]">
        <Pill variant="brand">Gestor</Pill>
        <Pill variant="brand-sm">Gestor</Pill>
      </div>
      <div className="flex items-center gap-[12px] rounded-[16px] bg-teal p-[12px]">
        <Pill variant="count">2 despachos</Pill>
        <Pill variant="count-amber">1 compra</Pill>
      </div>
      <div className="flex items-center gap-[12px]">
        <KindPill kind="Venda" />
        <KindPill kind="Envio" />
        <KindPill kind="Compra" />
        <KindPill kind="Venda" size="sm" />
        <KindPill kind="Envio" size="sm" />
        <KindPill kind="Compra" size="sm" />
      </div>
    </div>
  ),
};

function ChipsDemo() {
  const [sel, setSel] = useState('Pikachu ex SIR');
  const items = ['Booster Digimon BT-17', 'Pikachu ex SIR', 'Toploaders (25 un.)'];
  return (
    <div className="flex flex-col gap-[16px]">
      <div className="flex gap-[8px]">
        {items.map((p) => (
          <Chip key={p} selected={sel === p} onClick={() => setSel(p)}>
            {p}
          </Chip>
        ))}
      </div>
      <div className="flex gap-[6px]">
        {items.map((p) => (
          <Chip key={p} size="sm" selected={sel === p} onClick={() => setSel(p)}>
            {p}
          </Chip>
        ))}
      </div>
    </div>
  );
}

export const Chips: Story = { name: 'Chip', render: () => <ChipsDemo /> };

function SegDemo() {
  const [scope, setScope] = useState<'hoje' | 'mes'>('hoje');
  const [kind, setKind] = useState<'envio' | 'compra'>('envio');
  const [filter, setFilter] = useState<'todas' | 'vendas' | 'gastos'>('todas');
  const kinds = [
    { value: 'envio' as const, label: 'Correios', icon: 'local_shipping' },
    { value: 'compra' as const, label: 'Compra de cartas', icon: 'style' },
  ];
  const filters = [
    { value: 'todas' as const, label: 'Todas' },
    { value: 'vendas' as const, label: 'Vendas' },
    { value: 'gastos' as const, label: 'Gastos' },
  ];
  return (
    <div className="flex w-[350px] flex-col gap-[20px]">
      <SegmentedControl label="Período" size="md" value={scope} onChange={setScope} options={[{ value: 'hoje', label: 'Hoje' }, { value: 'mes', label: 'Novembro' }]} />
      <SegmentedControl label="Tipo de gasto" size="lg" value={kind} onChange={setKind} options={kinds} />
      <SegmentedControl label="Tipo de gasto (web)" size="web" value={kind} onChange={setKind} options={kinds} />
      <SegmentedControl label="Filtro" size="sm" value={filter} onChange={setFilter} options={filters} />
      <div className="self-start rounded-[12px] bg-white p-[8px]">
        <SegmentedControl label="Filtro (web)" size="compact" value={filter} onChange={setFilter} options={filters} />
      </div>
    </div>
  );
}

export const Segmentado: Story = { name: 'SegmentedControl', render: () => <SegDemo /> };

export const Cartoes: Story = {
  name: 'Card e títulos',
  render: () => (
    <div className="flex w-[350px] flex-col gap-[16px]">
      <PageHeader eyebrow="Vendas físicas" title="Vendas" />
      <PageHeader eyebrow="Balcão da loja física" title="Vendas" size="web" />
      <SectionTitle>
        Vendas de novembro <TitleCount>· 42 vendas</TitleCount>
      </SectionTitle>
      <Card radius={24} className="p-[16px]">
        <SectionTitle>Registrar despacho do dia</SectionTitle>
      </Card>
      <ListCard>
        <EmptyState>Nenhuma venda ainda.</EmptyState>
      </ListCard>
    </div>
  ),
};

export const Toasts: Story = {
  name: 'Toast',
  render: () => (
    <div className="flex flex-col items-start gap-[16px]">
      <Toast inline className="w-[350px]">
        Despacho registrado · R$ 13,90
      </Toast>
      <Toast inline placement="web">
        Venda registrada · R$ 29,90
      </Toast>
    </div>
  ),
};

export const Barras: Story = {
  name: 'ProgressBar e LegendDot',
  render: () => (
    <div className="flex w-[300px] flex-col gap-[14px]">
      <ProgressBar value={100} color="#fb5fa3" />
      <ProgressBar value={42} color="#77cfd9" height={10} />
      <div className="flex gap-[14px]">
        <LegendDot color="#fb5fa3" label="Vendas físicas" />
        <LegendDot color="#77cfd9" label="Correios" size="md" />
      </div>
    </div>
  ),
};
