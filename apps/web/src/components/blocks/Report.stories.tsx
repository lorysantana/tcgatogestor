import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { MoneyInput } from '@/components/ui/MoneyInput';
import { Field, FieldLabel } from '@/components/ui/Field';
import { SectionTitle } from '@/components/ui/Typography';
import { cn } from '@/lib/cn';
import type { Modalidade } from '@/lib/types';
import { monthData, NOV } from '@/mocks/derived';
import { MONTHS, TODAY } from '@/mocks/seed';
import { DailyMovementCard, ModalityBreakdown, ModalityPicker, MonthSwitcher } from './Report';

const meta = {
  title: 'Blocos/Relatórios',
  parameters: { layout: 'centered' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function MonthDemo({ size }: { size: 'mobile' | 'web' }) {
  const [month, setMonth] = useState('2026-11');
  const isNov = month === '2026-11';
  return (
    <div className={size === 'mobile' ? 'w-[350px]' : undefined}>
      <MonthSwitcher
        size={size}
        label={MONTHS[month][1]}
        canPrev={isNov}
        canNext={!isNov}
        onPrev={() => setMonth('2026-10')}
        onNext={() => setMonth('2026-11')}
      />
    </div>
  );
}

export const SeletorDeMes: Story = {
  name: 'MonthSwitcher',
  render: () => (
    <div className="flex flex-col items-start gap-[20px]">
      <MonthDemo size="mobile" />
      <MonthDemo size="web" />
    </div>
  ),
};

export const MovimentoDiarioCelular: Story = {
  name: 'Movimento diário (celular)',
  render: () => (
    <div className="flex w-[350px] flex-col gap-[16px]">
      <DailyMovementCard days={NOV.days} today={TODAY} />
      <DailyMovementCard days={monthData('2026-10').days} today={TODAY} />
    </div>
  ),
};

export const MovimentoDiarioWeb: Story = {
  name: 'Movimento diário (web)',
  render: () => (
    <div className="flex w-[720px] flex-col gap-[16px]">
      <DailyMovementCard size="web" days={NOV.days} today={TODAY} />
      <DailyMovementCard size="web" days={monthData('2026-10').days} today={TODAY} />
    </div>
  ),
};

const Box = ({ web, title, children }: { web?: boolean; title: string; children: React.ReactNode }) => (
  <div className={cn('flex flex-col rounded-[20px] border border-solid border-line bg-white', web ? 'gap-[14px] px-[20px] py-[18px]' : 'gap-[12px] p-[16px]')}>
    <SectionTitle size={17}>{title}</SectionTitle>
    {children}
  </div>
);

export const EnviosPorModalidade: Story = {
  name: 'ModalityBreakdown',
  render: () => (
    <div className="flex items-start gap-[24px]">
      <div className="w-[350px]">
        <Box title="Envios por modalidade">
          <ModalityBreakdown data={NOV.modalities} />
        </Box>
      </div>
      <div className="flex w-[320px] flex-col gap-[16px]">
        <Box web title="Envios por modalidade">
          <ModalityBreakdown size="web" data={NOV.modalities} />
        </Box>
        <div className="flex flex-col gap-[12px] rounded-[22px] border border-solid border-line bg-white p-[18px]">
          <SectionTitle>Correios no mês, por modalidade</SectionTitle>
          <ModalityBreakdown size="gastos" data={NOV.modalities} />
        </div>
      </div>
    </div>
  ),
};

function PickerDemo({ size }: { size: 'mobile' | 'web' }) {
  const [mod, setMod] = useState<Modalidade>('Carta registrada');
  const [cents, setCents] = useState(1390);
  return (
    <div className="flex w-[350px] flex-col gap-[14px] rounded-[24px] border border-solid border-line bg-white p-[16px]">
      <SectionTitle>Registrar despacho do dia</SectionTitle>
      <ModalityPicker
        size={size}
        value={mod}
        onChange={(m, def) => {
          setMod(m);
          setCents(def);
        }}
      />
      <Field gap={6}>
        <FieldLabel>Valor pago na agência</FieldLabel>
        <MoneyInput aria-label="Valor pago na agência" tone="teal" size={size === 'web' ? 54 : 62} tabular={size === 'mobile'} value={cents} onValueChange={setCents} />
      </Field>
    </div>
  );
}

export const Modalidades: Story = {
  name: 'ModalityPicker',
  render: () => (
    <div className="flex items-start gap-[24px]">
      <PickerDemo size="mobile" />
      <PickerDemo size="web" />
    </div>
  ),
};
