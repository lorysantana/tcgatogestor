import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Toast } from '@/components/ui/Toast';
import { dateLong, formatBRL } from '@/lib/format';
import { DATA, NOV } from '@/mocks/derived';
import { BottomSheet, Modal } from './Overlay';
import { recentProducts } from './constants';
import { ProductSuggestions } from './ProductSuggestions';
import { SaleSuccess } from './SuccessState';
import { TransactionDetail, type TransactionDetailProps } from './TransactionDetail';

const meta = {
  title: 'Blocos/Detalhe e confirmação',
  parameters: { layout: 'centered' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const sale = NOV.sales[NOV.sales.length - 1];
const SALE: Omit<TransactionDetailProps, 'confirming' | 'onAskDelete' | 'onCancelDelete' | 'onConfirmDelete' | 'onClose'> = {
  kind: 'Venda',
  date: dateLong(sale.date),
  title: sale.product,
  amount: formatBRL(sale.total),
  rows: [
    { k: 'Quantidade', v: sale.qty + ' un.' },
    { k: 'Valor unitário', v: formatBRL(Math.round(sale.total / sale.qty)) },
    { k: 'Observações', v: sale.obs || '—' },
    { k: 'Registrado por', v: 'Beatriz' },
  ],
};
const ship = NOV.ships[NOV.ships.length - 1];
const SHIP: typeof SALE = {
  kind: 'Envio',
  date: dateLong(ship.date),
  title: ship.mod,
  amount: formatBRL(ship.cost),
  rows: [
    { k: 'Modalidade', v: ship.mod },
    { k: 'Registrado por', v: 'Beatriz' },
  ],
};

function DetailDemo({ size, detail }: { size: 'mobile' | 'web'; detail: typeof SALE }) {
  const [confirming, setConfirming] = useState(false);
  const [toast, setToast] = useState(false);
  const props = {
    ...detail,
    size,
    confirming,
    onAskDelete: () => setConfirming(true),
    onCancelDelete: () => setConfirming(false),
    onConfirmDelete: () => {
      setConfirming(false);
      setToast(true);
    },
    onClose: fn(),
  };
  if (size === 'web') {
    return (
      <div className="relative h-[859px] w-[1120px] bg-surface">
        <Modal contained open onClose={fn()} label="Detalhe do lançamento">
          <TransactionDetail {...props} />
        </Modal>
        {toast && <Toast placement="web">Registro excluído</Toast>}
      </div>
    );
  }
  return (
    <div className="relative h-[796px] w-[390px] overflow-hidden bg-surface">
      <BottomSheet contained open onClose={fn()} label="Detalhe do lançamento">
        <TransactionDetail {...props} />
      </BottomSheet>
      {toast && <Toast className="top-[10px]">Registro excluído</Toast>}
    </div>
  );
}

export const DetalheCelular: Story = { name: 'TransactionDetail (celular, venda)', render: () => <DetailDemo size="mobile" detail={SALE} /> };
export const DetalheCelularEnvio: Story = { name: 'TransactionDetail (celular, Correios)', render: () => <DetailDemo size="mobile" detail={SHIP} /> };
export const DetalheWeb: Story = { name: 'TransactionDetail (web, no Modal)', parameters: { layout: 'fullscreen' }, render: () => <DetailDemo size="web" detail={SALE} /> };

export const VendaRegistrada: Story = {
  name: 'SaleSuccess',
  render: () => (
    <div className="flex h-[796px] w-[390px] flex-col bg-surface">
      <SaleSuccess total={formatBRL(sale.total)} description={`${sale.product} · ${sale.qty} un.`} onNewSale={fn()} onSeeSales={fn()} onHome={fn()} />
    </div>
  ),
};

function SuggestionsDemo() {
  const [sel, setSel] = useState('');
  const products = recentProducts(DATA.sales);
  return (
    <div className="flex flex-col gap-[24px]">
      <div className="w-[390px] overflow-hidden px-[20px]">
        <ProductSuggestions products={products} selected={sel} onPick={setSel} />
      </div>
      <div className="w-[358px]">
        <ProductSuggestions size="web" products={products} selected={sel} onPick={setSel} />
      </div>
    </div>
  );
}

export const SugestoesDeProduto: Story = { name: 'ProductSuggestions', render: () => <SuggestionsDemo /> };
