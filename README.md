# TCGato Gestor

Plataforma responsiva de controle de vendas físicas e gastos (Correios e compra de cartas) da **TCGato Store**.
Projeto de extensão do curso de Análise e Desenvolvimento de Sistemas.

Este repositório é o **frontend**: as telas do sistema (versão celular e versão web), copiadas 1:1 do
protótipo de alta fidelidade e montadas com a biblioteca de componentes. Enquanto o backend não existe,
os dados vêm de um mock em memória com a mesma interface que a API real terá.

## Tecnologias

- React 19 + TypeScript 7 + Vite 8
- React Router 7 (rotas) e TanStack Query 5 (dados do servidor)
- Tailwind CSS 4 (tokens em `src/styles/tokens.css`)
- Storybook 10 (com testes de renderização e acessibilidade via Vitest + Playwright)
- Fontes e ícones idênticos aos do protótipo, servidos localmente: Fredoka, Nunito e Material Symbols Rounded

## Como rodar

```bash
npm install
npm run storybook      # biblioteca de componentes em http://localhost:6006
npm run dev            # app em http://localhost:5173 (entre como Beatriz ou Pedro)
```

Outros scripts:

| Script | O que faz |
| --- | --- |
| `npm run typecheck` | Checa os tipos (TypeScript) |
| `npm run lint` | Lint com oxlint |
| `npm run build` | Build de produção do app |
| `npm run test:stories` | Renderiza cada story no Chromium como teste |
| `npm run build-storybook` | Gera o Storybook estático em `storybook-static/` |

## Estrutura

```
src/
  assets/            logo, gatinho e fontes (arquivos exatos do protótipo)
  styles/            fonts.css (@font-face) e tokens.css (cores, sombras, fontes)
  api/               contrato com o backend (types.ts), mock em memória e hooks de dados
  app/               rotas, guardas de login, cascas (menu lateral / barra inferior), toast e detalhe
  screens/           telas: Login, Início, Vendas (+ nova venda), Gastos e Relatórios
  hooks/             useIsDesktop (troca celular/web em 1280 px)
  lib/               regras de negócio puras (ledger.ts), datas, formatação, tipos e cores
  mocks/             dados fictícios de out/nov 2026 (mesma semente do protótipo)
  components/
    ui/              primitivos: Button, IconButton, Icon, Avatar, Pill, Chip, TextInput,
                     MoneyInput, QuantityStepper, DateQuickPick, Textarea, SearchField,
                     SegmentedControl, Card, Toast, ProgressBar, Typography
    blocks/          compostos: navegação, login, indicadores, linhas e tabelas,
                     relatórios (gráfico, modalidades, mês), detalhe, overlays
  stories/           página de fundamentos (cores, tipografia, raios, sombras, ícones)
```

## Fidelidade ao protótipo

Cada medida, cor e sombra vem dos estilos do protótipo. A comparação foi feita renderizando
protótipo e Storybook no Chromium e diferenciando os pixels de cada componente.

Detalhes que garantem o 1:1:

- `line-height: normal` e placeholder `#757575`, como o navegador padrão (o preflight do Tailwind muda os dois).
- Onde o protótipo não define padding em `<button>`/`<input>`, o componente repõe o padding padrão do navegador.
- Onde o protótipo usa `box-sizing: content-box` (cartão do login web, modal, seletor de mês), as larguras somam o padding.

## Telas e rotas

| Rota | Tela |
| --- | --- |
| `/entrar` | Login com Google (contas autorizadas) |
| `/` | Início: resumo do dia e atalhos |
| `/vendas` | Vendas (no celular, lista; na web, formulário + tabela do mês) |
| `/vendas/nova` | Nova venda física (celular; na web abre `/vendas` com o produto em foco) |
| `/gastos` (`?tipo=compra`) | Despacho nos Correios e compra de cartas |
| `/relatorios` (`?mes=AAAA-MM`) | Fechamento do mês: indicadores, gráfico, modalidades, transações e CSV |

As mesmas rotas servem as duas versões: cada tela tem um hook de dados e duas views (`Mobile` e `Web`),
escolhidas pela largura da janela (web a partir de 1280 px).

## Integração com o backend

As telas não acessam dados diretamente: usam os hooks de `src/api/hooks.ts`, que chamam a interface
`Api` de `src/api/types.ts` (sessão, contas, lançamentos do mês, criar e excluir). Para ligar o backend:

1. Implemente `Api` com chamadas HTTP (ex.: `src/api/http.ts`).
2. Troque `export const api = mockApi` em `src/api/index.ts` pela nova implementação.
3. No mesmo arquivo, faça `today()` devolver a data real e ajuste `FIRST_MONTH`.
