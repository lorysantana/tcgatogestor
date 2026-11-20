import type { Meta, StoryObj } from '@storybook/react-vite';
import cat from '@/assets/tcgato-cat.png';
import logo from '@/assets/tcgato-logo.png';
import { Icon } from '@/components/ui/Icon';

const meta = {
  title: 'Fundamentos/Tokens',
  parameters: { layout: 'padded' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const GROUPS: [string, [string, string, string][]][] = [
  ['Texto', [['ink', '#2b2330', 'Texto principal'], ['muted', '#6f6574', 'Texto de apoio'], ['faint', '#cfc6cb', 'Desabilitado, dias futuros']]],
  [
    'Rosa · vendas e ação principal',
    [
      ['pink', '#fb5fa3', 'Botão principal'],
      ['pink-hover', '#f04b95', 'Hover do botão (web)'],
      ['pink-ink', '#c42f78', 'Texto rosa, links'],
      ['pink-light', '#ffb9dc', 'Borda do valor, hover de borda'],
      ['pink-soft', '#ffe2eb', 'Fundo de venda'],
      ['pink-wash', '#fff0f5', 'Hover da sidebar, dia de hoje'],
      ['pink-mist', '#fff7fa', 'Hover de linha, rodapé'],
      ['pink-disabled', '#ffc4de', 'Botão desabilitado'],
      ['pink-coral', '#ff92b2', 'Impresso módico'],
    ],
  ],
  [
    'Azul · Correios e gastos',
    [
      ['teal', '#77cfd9', 'Destaque de gasto'],
      ['teal-strong', '#2f9aa8', 'SEDEX'],
      ['teal-ink', '#1f7480', 'Texto azul'],
      ['teal-light', '#beecf4', 'Borda'],
      ['teal-soft', '#e3f7fa', 'Fundo de envio'],
      ['teal-deep', '#14454c', 'Texto sobre azul'],
      ['teal-night', '#0f2f34', 'Valor sobre azul'],
    ],
  ],
  [
    'Âmbar · compra de cartas',
    [
      ['amber', '#e0a63a', 'Botão de compra'],
      ['amber-ink', '#8a5a00', 'Texto âmbar'],
      ['amber-light', '#f3cf8a', 'Borda do valor'],
      ['amber-soft', '#fff1d6', 'Fundo de compra'],
      ['amber-disabled', '#f3dcae', 'Botão desabilitado'],
    ],
  ],
  [
    'Neutros',
    [
      ['canvas', '#efe9ec', 'Fundo da página'],
      ['surface', '#fbf8f9', 'Fundo do app'],
      ['line', '#f1eaee', 'Borda de cartão'],
      ['border', '#ece5e9', 'Borda de campo'],
      ['track', '#f3eef0', 'Trilho'],
      ['divider', '#f4eff1', 'Divisória (celular)'],
      ['row', '#f6f1f3', 'Divisória (web)'],
      ['handle', '#e4dce1', 'Alça da folha'],
    ],
  ],
];

export const Cores: Story = {
  render: () => (
    <div className="flex flex-col gap-[28px]">
      {GROUPS.map(([title, colors]) => (
        <section key={title} className="flex flex-col gap-[10px]">
          <h3 className="m-0 font-display text-[18px] font-semibold">{title}</h3>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-[12px]">
            {colors.map(([name, hex, use]) => (
              <div key={name} className="overflow-hidden rounded-[16px] border border-solid border-line bg-white">
                <div className="h-[64px]" style={{ background: hex }} />
                <div className="flex flex-col gap-[2px] p-[10px] text-[13px]">
                  <span className="font-extrabold">{name}</span>
                  <span className="font-bold text-muted">{hex}</span>
                  <span className="text-muted">{use}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  ),
};

const TYPE: [string, string, string][] = [
  ['font-display text-[44px] font-semibold', 'Fredoka 44 · 600', 'R$ 29,90'],
  ['font-display text-[34px] font-semibold', 'Fredoka 34 · 600', 'Balcão no celular'],
  ['font-display text-[30px] font-semibold', 'Fredoka 30 · 600', 'Relatório de novembro'],
  ['font-display text-[28px] font-semibold', 'Fredoka 28 · 600', 'Vendas'],
  ['font-display text-[22px] font-semibold', 'Fredoka 22 · 600', 'Pikachu ex SIR'],
  ['font-display text-[18px] font-semibold', 'Fredoka 18 · 600', 'Atividade de hoje'],
  ['text-[18px] font-black', 'Nunito 18 · 900', 'Nova venda física'],
  ['text-[16px] font-extrabold', 'Nunito 16 · 800', 'Trocar de conta'],
  ['text-[15px] font-extrabold', 'Nunito 15 · 800', 'Booster Digimon BT-17'],
  ['text-[14px] font-bold text-muted', 'Nunito 14 · 700', 'Quarta, 11 de novembro'],
  ['text-[13px] font-extrabold', 'Nunito 13 · 800', 'Vendas hoje'],
  ['text-[13px] text-muted', 'Nunito 13 · 400', '1 un. · Pagou no Pix'],
  ['text-[12px] font-extrabold tracking-[.06em] text-muted uppercase', 'Nunito 12 · 800 · caixa alta', 'Observação'],
];

export const Tipografia: Story = {
  render: () => (
    <div className="flex flex-col gap-[14px]">
      {TYPE.map(([cls, spec, sample]) => (
        <div key={spec} className="grid grid-cols-[220px_1fr] items-baseline gap-[16px]">
          <span className="text-[13px] font-bold text-muted">{spec}</span>
          <span className={cls}>{sample}</span>
        </div>
      ))}
    </div>
  ),
};

const RADII = [10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 32, 999];
// Classes escritas por extenso para o Tailwind encontrá-las no código.
const SHADOWS: [string, string][] = [
  ['cta', 'shadow-cta'],
  ['cta-lg', 'shadow-cta-lg'],
  ['cta-sm', 'shadow-cta-sm'],
  ['segment', 'shadow-segment'],
  ['google', 'shadow-google'],
  ['toast', 'shadow-toast'],
  ['login', 'shadow-login'],
  ['modal', 'shadow-modal'],
];

export const RaiosESombras: Story = {
  name: 'Raios e sombras',
  render: () => (
    <div className="flex flex-col gap-[32px]">
      <div className="flex flex-wrap gap-[16px]">
        {RADII.map((r) => (
          <div key={r} className="flex flex-col items-center gap-[6px] text-[13px] font-bold text-muted">
            <div className="size-[72px] border-2 border-solid border-pink-light bg-pink-soft" style={{ borderRadius: r }} />
            {r === 999 ? 'pílula' : `${r}px`}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-[28px] p-[20px]">
        {SHADOWS.map(([s, cls]) => (
          <div key={s} className="flex flex-col items-center gap-[10px] text-[13px] font-bold text-muted">
            <div className={`size-[110px] rounded-[20px] bg-white ${cls}`} />
            shadow-{s}
          </div>
        ))}
      </div>
    </div>
  ),
};

const ICONS = [
  'home', 'point_of_sale', 'payments', 'bar_chart', 'sell', 'local_shipping', 'style', 'account_balance_wallet',
  'check_circle', 'arrow_forward', 'arrow_back', 'add', 'remove', 'add_circle', 'delete', 'close', 'download',
  'search', 'lock', 'logout', 'switch_account', 'chevron_left', 'chevron_right', 'local_post_office',
];

export const Icones: Story = {
  name: 'Ícones e marca',
  render: () => (
    <div className="flex flex-col gap-[28px]">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-[10px]">
        {ICONS.map((i) => (
          <div key={i} className="flex flex-col items-center gap-[6px] rounded-[14px] border border-solid border-line bg-white p-[12px] text-[12px] font-bold text-muted">
            <Icon name={i} size={28} className="text-ink" />
            {i}
          </div>
        ))}
      </div>
      <p className="m-0 text-[14px] text-muted">
        Material Symbols Rounded (fonte estática, peso 500). O preenchimento (FILL 1) aparece nos itens ativos da navegação:
        <Icon name="home" size={28} fill className="ml-[8px] align-middle text-pink-ink" />
      </p>
      <div className="flex items-center gap-[32px]">
        <img src={logo} alt="Logo TCGato" className="w-[280px]" />
        <img src={cat} alt="Gatinho TCGato" className="h-[44px]" />
      </div>
    </div>
  ),
};
