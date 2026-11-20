import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { TODAY, YESTERDAY } from '@/mocks/seed';
import { formatBRL } from '@/lib/format';
import { DateQuickPick } from './DateQuickPick';
import { Field, FieldHint, FieldLabel } from './Field';
import { MoneyHeroInput, MoneyInput } from './MoneyInput';
import { QuantityStepper } from './QuantityStepper';
import { SearchField } from './SearchField';
import { TextInput } from './TextInput';
import { Textarea } from './Textarea';

const meta = {
  title: 'Primitivos/Formulário',
  parameters: { layout: 'padded' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const CampoDeTexto: Story = {
  name: 'TextInput',
  render: () => (
    <div className="flex w-[350px] flex-col gap-[20px]">
      <Field>
        <FieldLabel size="md" htmlFor="p58">Produto / carta</FieldLabel>
        <TextInput id="p58" size={58} placeholder="Ex.: Booster, Pikachu ex SIR…" />
      </Field>
      <Field gap={6}>
        <FieldLabel htmlFor="p54">Carta</FieldLabel>
        <TextInput id="p54" size={54} tone="amber" placeholder="Ex.: Charizard ex, lote de comuns…" />
      </Field>
      <Field>
        <FieldLabel htmlFor="p50">Produto / carta (web)</FieldLabel>
        <TextInput id="p50" size={50} placeholder="Ex.: Booster, Pikachu ex SIR…" />
      </Field>
      <Field gap={6}>
        <FieldLabel htmlFor="p48">Carta (web)</FieldLabel>
        <TextInput id="p48" size={48} tone="amber" placeholder="Ex.: Charizard ex, lote de comuns…" />
      </Field>
    </div>
  ),
};

function MoneyDemo() {
  const [hero, setHero] = useState(0);
  const [ship, setShip] = useState(1390);
  const [buy, setBuy] = useState(0);
  const [web, setWeb] = useState(0);
  return (
    <div className="flex w-[350px] flex-col gap-[20px]">
      <Field>
        <FieldLabel size="md">Valor total</FieldLabel>
        <MoneyHeroInput aria-label="Valor total" value={hero} onValueChange={setHero} hint="Digite só os números, os centavos entram sozinhos" />
      </Field>
      <Field gap={6}>
        <FieldLabel>Valor pago na agência</FieldLabel>
        <MoneyInput aria-label="Valor pago na agência" tone="teal" value={ship} onValueChange={setShip} />
      </Field>
      <Field gap={6}>
        <FieldLabel>Valor pago</FieldLabel>
        <MoneyInput aria-label="Valor pago" tone="amber" value={buy} onValueChange={setBuy} />
        <FieldHint>Valor total pago pelas cartas</FieldHint>
      </Field>
      <Field>
        <FieldLabel>Valor total (web)</FieldLabel>
        <MoneyInput aria-label="Valor total (web)" size={56} value={web} onValueChange={setWeb} />
      </Field>
      <Field gap={6}>
        <FieldLabel>Valor pago na agência (web)</FieldLabel>
        <MoneyInput aria-label="Valor pago na agência (web)" size={54} tone="teal" tabular={false} value={ship} onValueChange={setShip} />
      </Field>
      <span className="text-[13px] text-muted">Hero: {formatBRL(hero)}</span>
    </div>
  );
}

export const Dinheiro: Story = { name: 'MoneyInput', render: () => <MoneyDemo /> };

function StepperDemo() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(2);
  return (
    <div className="flex flex-col items-start gap-[20px]">
      <QuantityStepper value={a} onChange={setA} size="lg" />
      <QuantityStepper value={b} onChange={setB} size="md" tone="amber" max={999} />
      <QuantityStepper value={a} onChange={setA} size="sm" />
      <QuantityStepper value={b} onChange={setB} size="xs" tone="amber" max={999} />
    </div>
  );
}

export const Quantidade: Story = { name: 'QuantityStepper', render: () => <StepperDemo /> };

function DateDemo() {
  const [v, setV] = useState(TODAY);
  const [c, setC] = useState(YESTERDAY);
  return (
    <div className="flex w-[350px] flex-col gap-[20px]">
      <DateQuickPick value={v} onChange={setV} today={TODAY} yesterday={YESTERDAY} size="lg" />
      <DateQuickPick value={c} onChange={setC} today={TODAY} yesterday={YESTERDAY} size="md" tone="amber" />
      <DateQuickPick value={v} onChange={setV} today={TODAY} yesterday={YESTERDAY} size="sm" />
      <DateQuickPick value={c} onChange={setC} today={TODAY} yesterday={YESTERDAY} size="xs" tone="amber" />
    </div>
  );
}

export const Data: Story = { name: 'DateQuickPick', render: () => <DateDemo /> };

export const Observacoes: Story = {
  name: 'Textarea',
  render: () => (
    <div className="flex w-[350px] flex-col gap-[20px]">
      {(['lg', 'md', 'sm', 'xs'] as const).map((s) => (
        <Field key={s} gap={s === 'md' || s === 'xs' ? 6 : 8}>
          <FieldLabel size={s === 'lg' ? 'md' : 'sm'} optional htmlFor={`obs-${s}`}>
            Observações
          </FieldLabel>
          <Textarea id={`obs-${s}`} size={s} placeholder="Ex.: pagou no Pix, cliente fiel…" />
        </Field>
      ))}
    </div>
  ),
};

export const Busca: Story = { name: 'SearchField', render: () => <SearchField /> };
