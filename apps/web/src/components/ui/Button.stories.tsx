import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Button } from './Button';
import { IconButton } from './IconButton';

const meta = {
  title: 'Primitivos/Button',
  component: Button,
  args: { children: 'Nova venda física', variant: 'primary', size: 'h54', onClick: fn() },
  argTypes: {
    variant: { control: 'select', options: ['primary', 'amber', 'teal', 'outline', 'danger', 'dark', 'soft', 'link'] },
    size: { control: 'select', options: ['auto', 'h38', 'h44', 'h46', 'h50', 'h54', 'h56', 'h58', 'h60', 'h62', 'h64'] },
    shadow: { control: 'select', options: ['none', 'cta', 'cta-lg', 'cta-sm'] },
  },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const Row = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="flex flex-col gap-[8px]">
    <span className="text-[13px] font-bold text-muted">{title}</span>
    <div className="flex flex-wrap items-center gap-[12px]">{children}</div>
  </div>
);

/** Cada botão exatamente como aparece numa tela do protótipo. */
export const UsosNoCelular: Story = {
  name: 'Usos no celular',
  render: () => (
    <div className="flex w-[350px] flex-col gap-[20px]">
      <Row title="Nova venda · enviar (h64, sombra)">
        <Button size="h64" block shadow="cta" icon="check_circle">
          Registrar venda · R$ 29,90
        </Button>
        <Button size="h64" block shadow="cta" icon="check_circle" disabled>
          Registrar venda
        </Button>
      </Row>
      <Row title="Vendas · atalho fixo (h58, sombra)">
        <Button size="h58" block shadow="cta" icon="add">
          Nova venda física
        </Button>
      </Row>
      <Row title="Gastos · enviar (h60)">
        <Button size="h60" block icon="local_post_office">
          Registrar despacho · R$ 13,90
        </Button>
        <Button size="h60" block variant="amber" icon="style">
          Registrar compra · R$ 115,00
        </Button>
        <Button size="h60" block variant="amber" icon="style" disabled>
          Registrar compra
        </Button>
      </Row>
      <Row title="Venda registrada (h62 / h56 / link h44)">
        <Button size="h62" block icon="add">
          Registrar outra venda
        </Button>
        <Button size="h56" block variant="outline" className="rounded-[20px] border-2 text-[16px]">
          Ver vendas de hoje
        </Button>
        <Button size="h44" block variant="link">
          Voltar ao início
        </Button>
      </Row>
      <Row title="Folhas (h54)">
        <div className="grid w-full grid-cols-2 gap-[8px]">
          <Button variant="danger" icon="delete">
            Excluir
          </Button>
          <Button variant="dark">Fechar</Button>
          <Button variant="outline">Cancelar</Button>
          <Button>Sim, excluir</Button>
        </div>
        <Button variant="soft" block icon="logout" iconSize={22} className="justify-start gap-[10px]">
          Sair
        </Button>
      </Row>
      <Row title="Links">
        <Button variant="link" size="auto" className="text-[14px]">
          Ver relatório
        </Button>
        <Button variant="link" size="auto" icon="add_circle" className="gap-[6px] text-[15px]">
          Adicionar observação
        </Button>
      </Row>
    </div>
  ),
};

export const UsosNaWeb: Story = {
  name: 'Usos na web',
  render: () => (
    <div className="flex w-[420px] flex-col gap-[20px]">
      <Row title="Início (h50)">
        <Button size="h50" variant="teal" icon="payments">
          Registrar gasto
        </Button>
        <Button size="h50" shadow="cta-sm" icon="point_of_sale" className="hover:bg-pink-hover">
          Nova venda física
        </Button>
      </Row>
      <Row title="Relatórios (h46)">
        <Button size="h46" icon="download" className="gap-[8px] px-[18px] hover:bg-pink-hover">
          Exportar CSV
        </Button>
      </Row>
      <Row title="Vendas · enviar (h56) e Gastos · enviar (h54)">
        <Button size="h56" block icon="check_circle">
          Registrar venda · R$ 29,90
        </Button>
        <Button size="h54" block icon="local_post_office" iconSize={22} className="gap-[8px] rounded-[16px]">
          Registrar despacho · R$ 13,90
        </Button>
        <Button size="h54" block variant="amber" icon="style" iconSize={22} className="gap-[8px] rounded-[16px]" disabled>
          Registrar compra
        </Button>
      </Row>
      <Row title="Modal (h46 / h38)">
        <Button size="h46" variant="danger" icon="delete">
          Excluir registro
        </Button>
        <Button size="h46" variant="dark" className="px-[22px]">
          Fechar
        </Button>
        <Button size="h38" variant="outline">
          Cancelar
        </Button>
        <Button size="h38">Sim, excluir</Button>
      </Row>
      <Row title="Link com o padding padrão do navegador">
        <Button variant="link" size="auto" className="px-[6px] py-[1px] text-[14px]">
          Ver relatório do mês
        </Button>
      </Row>
    </div>
  ),
};

export const BotoesDeIcone: Story = {
  name: 'IconButton',
  render: () => (
    <div className="flex items-center gap-[16px]">
      <IconButton icon="arrow_back" label="Voltar" />
      <IconButton icon="download" label="Exportar CSV" variant="primary" iconSize={22} />
      <IconButton icon="chevron_left" label="Mês anterior" variant="ghost" className="rounded-[12px]" />
      <IconButton icon="chevron_left" label="Mês anterior" variant="ghost" size={36} />
      <IconButton icon="logout" label="Sair" variant="white" size={34} className="shadow-segment" />
      <IconButton icon="close" label="Fechar" variant="subtle" size={34} />
    </div>
  ),
};
