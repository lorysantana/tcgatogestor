import { MODALIDADE_DEFAULT } from './modalities.ts';
import type { Account, Buy, Modalidade, Sale, Ship } from './types.ts';

/**
 * Dados fictícios do protótipo (outubro e novembro de 2026), gerados com a mesma
 * semente e a mesma sequência de sorteios. Os valores batem 1:1 com o protótipo.
 */
export const SAMPLE_TODAY = '2026-11-11';
export const SAMPLE_YESTERDAY = '2026-11-10';

export const SAMPLE_ACCOUNTS: Account[] = [
  { name: 'Beatriz', email: 'beatriz@tcgato.com.br', bg: '#ffb9dc' },
  { name: 'Pedro', email: 'pedro@tcgato.com.br', bg: '#beecf4' },
];

export const SAMPLE_MONTHS: Record<string, [name: string, label: string, days: number]> = {
  '2026-10': ['outubro', 'Outubro de 2026', 31],
  '2026-11': ['novembro', 'Novembro de 2026', 30],
};

export function sampleLedger(): { sales: Sale[]; ships: Ship[]; buys: Buy[] } {
  let s = 11;
  const r = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const P: [string, number][] = [
    ['Booster Pokémon Escarlate e Violeta', 2990],
    ['Pikachu ex SIR', 18900],
    ['Sleeves Dragon Shield Matte', 6990],
    ['Booster Digimon BT-17', 2490],
    ['Deck box Ultra Pro', 4500],
    ['Charizard ex 223/197', 34900],
    ['Playmat TCGato', 9900],
    ['Box Treinador Avançado', 29900],
    ['Toploaders (25 un.)', 1990],
    ['Umbreon V alt art', 12000],
  ];
  const DEST_COUNT = 9;
  const M: Modalidade[] = ['Carta registrada', 'Carta registrada', 'Impresso módico', 'PAC', 'SEDEX', 'Carta registrada'];
  const OBS = ['', '', '', 'Pagou no Pix', '', 'Cliente fiel', ''];
  const sales: Sale[] = [];
  const ships: Ship[] = [];
  let id = 1;
  const days: [number, number, number][] = [];
  for (let d = 1; d <= 31; d++) days.push([2026, 9, d]);
  for (let d = 1; d <= 11; d++) days.push([2026, 10, d]);
  days.forEach(([y, mo, day]) => {
    const date = y + '-' + String(mo + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
    const dow = new Date(y, mo, day).getDay();
    if (dow === 0) return;
    const ns = 2 + Math.floor(r() * 4) + (dow === 6 ? 3 : 0);
    for (let i = 0; i < ns; i++) {
      const p = P[Math.floor(r() * P.length)];
      const q = p[1] < 7000 ? 1 + Math.floor(r() * 3) : 1;
      sales.push({ id: id++, date, product: p[0], qty: q, total: p[1] * q, obs: OBS[Math.floor(r() * OBS.length)] });
    }
    const nsh = dow === 6 ? 0 : 1 + Math.floor(r() * 3);
    for (let i = 0; i < nsh; i++) {
      const m = M[Math.floor(r() * M.length)];
      const base = MODALIDADE_DEFAULT[m];
      const cost = base + Math.round((r() - 0.4) * base * 0.25);
      // O protótipo ainda sorteia destino, pedido e rastreio (campos removidos após o feedback);
      // os sorteios continuam aqui só para manter a sequência e os valores idênticos.
      void Math.floor(r() * DEST_COUNT);
      void r();
      if (m !== 'Impresso módico') void r();
      ships.push({ id: id++, date, mod: m, cost });
    }
  });
  const buys: Buy[] = (
    [
      ['2026-10-03', 'Lote de cartas comuns (150 un.)', 1, 6000, 'Comprado de cliente no balcão'],
      ['2026-10-08', 'Charizard ex 223/197', 1, 22000, ''],
      ['2026-10-14', 'Umbreon V alt art', 1, 8500, 'Estado NM'],
      ['2026-10-18', 'Pikachu ex SIR', 2, 24000, ''],
      ['2026-10-24', 'Lote de cartas comuns (80 un.)', 1, 3500, ''],
      ['2026-10-29', 'Gengar VMAX alt art', 1, 15000, 'Pagou no Pix'],
      ['2026-11-04', 'Mew ex SIR', 1, 9000, ''],
      ['2026-11-07', 'Lote de cartas comuns (120 un.)', 1, 4800, 'Comprado de cliente no balcão'],
      ['2026-11-10', 'Charizard ex 223/197', 1, 21000, ''],
      ['2026-11-11', 'Pikachu ex SIR', 1, 11500, 'Estado NM'],
    ] as const
  ).map(([date, product, qty, total, obs]) => ({ id: id++, date, product, qty, total, obs }));
  return { sales, ships, buys };
}
