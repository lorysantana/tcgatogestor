# TCGato Gestor

Sistema responsivo de controle de vendas físicas e gastos (Correios e compra de cartas) da **TCGato Store**.
É o projeto de extensão do curso de ADS da usuária. Gestores da loja: Beatriz e Pedro. Orientadora: Debora Alvernaz Correa.

Este repositório é só o **frontend** (SPA). O backend (Etapa 3 do relatório) será um projeto separado.

## Referências

- **Protótipo (fonte de verdade do design):** artifact "TCGato Gestor", https://claude.ai/artifact/TQFPNY46iGfyAgSPhch5hF
  (export do Claude Design, HTML num bundle gzip+base64). Leia com a ferramenta Artifact (`action: "read"`), nunca com WebFetch.
- **Avaliação do protótipo:** https://claude.ai/artifact/Kp3jeD3XTgfqyHYXh6orjj
- **Relatório do projeto:** Google Doc `1AgOKj12g6PbG0wHnChoJHLfijLTXOaD9u4ifZe8o51Q`. A Etapa 4 (frontend, 25 h) é implementar as telas do protótipo.
- **GitHub:** https://github.com/lorysantana/tcgatogestor (privado), já configurado como `origin`.

## Regras de trabalho (obrigatórias)

1. **Protótipo 1:1.** Copie medidas, cores, sombras e fontes exatamente como estão no protótipo. Não "melhore" nem harmonize valores.
   Só mude o design se a usuária pedir explicitamente. Se achar um problema de design, relate como sugestão em vez de corrigir.
   Correções invisíveis (ex.: acessibilidade via `::before` nos ícones) são aceitáveis.
2. **Sem commits por conta própria.** Pode propor como dividir os commits (mensagens e escopo), mas não rode `git commit` nem `git push`
   até ela pedir explicitamente. Invocar `/mr` (`.claude/skills/mr/SKILL.md`) é esse pedido: cria a branch
   `<tipo>/<nome>`, divide em commits lógicos, faz push e abre o PR para a `main`. O merge é sempre dela.
3. Responda em português.

## Stack e comandos

Vite 8 + React 19 + TypeScript 7 + Tailwind CSS 4 + React Router 7 + TanStack Query 5 + Storybook 10 (testes de stories via Vitest + Playwright), lint com oxlint.
Fontes (Fredoka, Nunito, Material Symbols Rounded) são os arquivos exatos do protótipo, servidos localmente de `src/assets/fonts/`.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | App completo com dados mock (entre como Beatriz ou Pedro) |
| `npm run storybook` | Biblioteca de componentes em http://localhost:6006 |
| `npm run typecheck` | `tsc -b` |
| `npm run lint` | oxlint |
| `npm run build` | Build de produção |
| `npm run test:stories` | Renderiza cada story no Chromium como teste |

Antes de dar uma tarefa como concluída, rode `typecheck`, `lint`, `build` e `test:stories`.

## Estrutura

```
src/
  api/           contrato com o backend (types.ts), mock em memória (mock.ts), hooks de dados (hooks.ts),
                 today()/FIRST_MONTH (index.ts). Trocar o mock pelo HTTP não muda nenhuma tela.
  app/           router, guardas (conta logada por contexto), AppShell (sidebar web / barra inferior),
                 feedback.ts (toast e detalhe do lançamento)
  screens/       uma tela por arquivo: hook de dados + views Mobile e Web; drafts.ts = formulários
  hooks/         useIsDesktop (web a partir de 1280 px)
  assets/        logo, gatinho e fontes do protótipo
  styles/        fonts.css (@font-face) e tokens.css (cores, sombras, fontes)
  lib/           ledger.ts (regras puras: totais, séries, CSV), dates.ts, format.ts, types.ts, tones.ts, store.ts
  mocks/         dados fictícios de out/nov 2026, gerados com a mesma semente do protótipo
  components/
    ui/          primitivos (Button, IconButton, Icon, Avatar, Pill, Chip, TextInput, MoneyInput,
                 QuantityStepper, DateQuickPick, Textarea, SearchField, SegmentedControl, Card,
                 Toast, ProgressBar, Typography)
    blocks/      compostos (Navigation, Auth, Dashboard, DataTable, TransactionRow,
                 TransactionDetail, Report, Overlay, SuccessState, ProductSuggestions, Greeting)
    index.ts     exporta tudo
  stories/       página de fundamentos (cores, tipografia, raios, sombras, ícones)
```

### Detalhes que garantem o 1:1

- `line-height: normal` e placeholder `#757575`, como o navegador padrão (o preflight do Tailwind muda os dois).
- Onde o protótipo não define padding em `<button>`/`<input>`, o componente repõe o padding padrão do navegador.
- Onde o protótipo usa `box-sizing: content-box` (cartão do login web, modal, seletor de mês), as larguras somam o padding.
- A fidelidade foi verificada renderizando protótipo e Storybook no Chromium e comparando pixel a pixel. Repita esse método para as telas novas.
- Telas: compare a área útil do protótipo sem a "moldura": celular 390×796 a partir de y+48 (barra de status);
  web 1360×859 a partir de y+41 (barra do navegador de 40 px + 1 px de borda). A área web tem `min-h-[859px]` por isso.

## Estado atual (2026-11-19)

- **Pronto:** biblioteca de componentes e **todas as telas** (celular e web): login, Início, Vendas, Nova venda,
  Venda registrada, Gastos (Correios/compra), Relatórios, detalhe/exclusão de lançamento, perfil e troca de conta.
  Comparadas pixel a pixel com o protótipo: diferença ≤ 0,03% (só antisserrilhado de texto). Tipos, lint, build
  e as 54 stories passam; fluxo completo (login, registrar, excluir, CSV, sair) testado no Chromium.
- **Desvios conscientes (invisíveis):** cursor do `MoneyInput` preso no fim (no protótipo, clicar no meio do valor
  embaralha os dígitos); botões de envio usam `disabled` em vez de só mudar a cor; Enter envia os formulários.
- **Git:** histórico inicial em 11 commits na `main`, já enviado ao `origin`.
- **Próximo passo:** backend (Etapa 3) e uma implementação HTTP da interface `Api` (`src/api/types.ts`).

### Pendências

- **Decisão da usuária sobre contraste:** o addon a11y aponta 32 casos de contraste baixo (ex.: branco sobre o rosa `#fb5fa3`,
  rosa escuro sobre rosa claro). As cores vêm do protótipo e não foram alteradas. Se ela quiser, sugerir tons mais escuros
  que passem no WCAG sem mudar a identidade visual.

### Padrão de commits

Conventional Commits **sem escopo entre parênteses** (ex.: `feat: add ...`), mensagem de uma frase em inglês,
**sem** linha `Co-Authored-By`. Descrição de PR em português e **sem** rodapé "Generated with Claude Code".

## Ambiente

- Windows 11 (PC de casa e notebook). O GitHub CLI fica em `C:\Program Files\GitHub CLI\gh.exe` (pode estar fora do PATH),
  logado como `lorysantana`.
- Python não está instalado; use Node para scripts auxiliares.
- Histórico detalhado da sessão em que a biblioteca foi construída:
  `C:\Users\loryd\.claude\projects\C--Users-loryd\9f55a455-8866-4aa9-95e6-f38975ac3832.jsonl`
