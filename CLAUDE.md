# TCGato Gestor

Sistema responsivo de controle de vendas físicas e gastos (Correios e compra de cartas) da **TCGato Store**.
É o projeto de extensão do curso de ADS da usuária. Gestores da loja: Beatriz e Pedro. Orientadora: Debora Alvernaz Correa.

Monorepo (npm workspaces), tudo em serviços gratuitos (Vercel + Neon + Google Cloud):
- `apps/web`: frontend (SPA), Etapa 3;
- `apps/api`: backend (Etapa 4), API Hono sob `/api`, mesmo domínio do frontend;
- `packages/shared`: tipos, datas no fuso da loja, regras de lista, schemas Zod (`@tcgato/shared/schemas`, só a API usa) e dados fictícios.

Os comandos rodam na raiz. O README tem as rotas, o modelo do banco e o passo a passo de implantação.

## Referências

- **Protótipo (fonte de verdade do design):** artifact "TCGato Gestor", https://claude.ai/artifact/TQFPNY46iGfyAgSPhch5hF
  (export do Claude Design, HTML num bundle gzip+base64). Leia com a ferramenta Artifact (`action: "read"`), nunca com WebFetch.
- **Avaliação do protótipo:** https://claude.ai/artifact/Kp3jeD3XTgfqyHYXh6orjj
- **Relatório do projeto:** Google Doc `1AgOKj12g6PbG0wHnChoJHLfijLTXOaD9u4ifZe8o51Q`. Capítulo N = Etapa N: 3 é o frontend, 4 o backend.
  Para sincronizar o relatório com o código, a usuária roda `/update-docs` (`.claude/skills/update-docs/SKILL.md`).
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

- **Web:** Vite 8 + React 19 + TypeScript 7 + Tailwind CSS 4 + React Router 7 + TanStack Query 5 + Storybook 10 (testes de stories via Vitest + Playwright).
- **API:** Node 22 + Hono 4 + Drizzle ORM + Zod 4 + Arctic (Google OAuth). Banco Neon (produção) ou PGlite (dev e testes, sem instalar nada).
- Lint com oxlint na raiz.
Fontes (Fredoka, Nunito, Material Symbols Rounded) são os arquivos exatos do protótipo, servidos localmente de `apps/web/src/assets/fonts/`.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | API (:3000) + web (:5173, com proxy de `/api`). Sem Google configurado, o login abre a página de dev |
| `npm run dev:mock` | Só o web, com o mock em memória ("hoje" = 11/11/2026, como o protótipo) |
| `npm run db:seed` | Banco local (`apps/api/.data`) com os dados fictícios; recusa rodar no Neon |
| `npm run storybook` | Biblioteca de componentes em http://localhost:6006 |
| `npm run typecheck` | Tipos dos três pacotes |
| `npm run lint` | oxlint |
| `npm test` | Vitest da API (PGlite em memória, relógio e Google falsos) e do shared |
| `npm run build` | Build de produção do web |
| `npm run test:stories` | Renderiza cada story no Chromium como teste |
| `npm run vercel-build` | Gera `.vercel/output` (site + função da API empacotada com esbuild) |

Antes de dar uma tarefa como concluída, rode `typecheck`, `lint`, `test`, `build` e `test:stories`.
Mudou o schema do banco? `npm run db:generate -w @tcgato/api` gera a migração SQL em `apps/api/drizzle`.

## Estrutura

### `apps/api/src`

```
app.ts           monta o Hono: csrf, no-store, rotas, erros { error: { code, message } }
context.ts       Deps injetáveis (db, config, oauth, now), requireUser, storeToday, cookie de sessão
auth/            session.ts (token no cookie, hash no banco, 400 dias deslizantes), google.ts (Arctic)
routes/          auth.ts (Google, callback, logout, login de dev) e ledger.ts (sessão, contas, lançamentos)
db/              schema.ts (Drizzle), client.ts (Neon ou PGlite pela URL), sample.ts (dados fictícios)
server.ts        servidor local; vercel.ts = entrada da função na Vercel (sempre produção)
testing.ts       setup dos testes (*.test.ts)
```

### `apps/web/src`

```
  api/           contrato (types.ts), cliente HTTP (http.ts), mock (mock.ts, só no modo mock), hooks (hooks.ts),
                 today()/firstMonth() (index.ts, vêm da sessão). As telas só usam os hooks.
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

## Estado atual (2026-11-24)

- **Pronto:** biblioteca de componentes e **todas as telas** (celular e web): login, Início, Vendas, Nova venda,
  Venda registrada, Gastos (Correios/compra), Relatórios, detalhe/exclusão de lançamento, perfil e troca de conta.
  Comparadas pixel a pixel com o protótipo: diferença ≤ 0,03% (só antisserrilhado de texto). Tipos, lint, build
  e as 54 stories passam; fluxo completo (login, registrar, excluir, CSV, sair) testado no Chromium.
- **Desvios conscientes (invisíveis):** cursor do `MoneyInput` preso no fim (no protótipo, clicar no meio do valor
  embaralha os dígitos); botões de envio usam `disabled` em vez de só mudar a cor; Enter envia os formulários.
- **Backend (Etapa 4) implementado e ligado ao web:** login com Google restrito a `users` ativos, sessão de 400 dias
  renovada a cada dia de uso, "hoje" no fuso de São Paulo vindo do servidor, rotas de vendas, Correios e compras com
  validação e exclusão lógica. 26 testes da API + 9 do shared; fluxo completo testado no Chromium contra a API local.
- **Tela inicial do celular:** `apps/web/public` tem o `manifest.webmanifest` (abre em tela cheia, `standalone`) e os ícones
  `icon-192`, `icon-512` (também `maskable`) e `apple-touch-icon`. O protótipo não tem ícone de app: é o gatinho do
  protótipo sobre o rosa `#ffe2eb`, com 58% da largura para caber na zona segura do Android.
- **Mudanças de tela combinadas com a usuária:** com a API real, "Entrar com Google" vai direto ao Google (o seletor
  do protótipo só aparece no modo mock); erros de login e de envio aparecem no Toast existente.
- **Em produção desde 23/11/2026:** https://tcgatogestor.vercel.app (projeto `tcgatogestor` no time `tcgato` da Vercel,
  plano Hobby). Função da API em `gru1` e banco no Neon em `sa-east-1`, os dois em São Paulo. Google Auth Platform em
  modo **Teste**. Três contas ativas (usuários de teste no Google e no banco): Beatriz, Pedro e a conta de teste da
  usuária. Os gestores já entraram pelo celular (issue #13). Login real, registros, CSV e exclusão testados por ela no
  computador e no celular (issues #5 a #11). Milestone "Implantação em produção" concluído.
  Falta da Etapa 6: o monitoramento do banco na nuvem.
- **Build da Vercel** (`scripts/vercel-build.mjs`): a função roda sem `node_modules`, então PGlite e `drizzle-orm/pglite`
  ficam fora do pacote, e o build falha se sobrar algum import estático que não seja `node:*`.
  Para testar o pacote localmente, rode-o numa pasta **fora** do repositório (dentro dele, o `node_modules` esconde o erro).
- **Erro 500 em produção:** `npx vercel@latest logs -e production --since 15m` mostra a mensagem (precisa do login da CLI).
- **Prévias da Vercel:** não servem para logar (o redirect do Google é fixo e o login de dev não existe na Vercel).
  Configure as variáveis só para Production e Development.

### Pendências

- **Sugestão de design:** o Toast do protótipo só tem o ícone de confirmação (✓), então mensagens de erro saem com ele.
  Se ela quiser, propor uma variante de erro.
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

### Segredos (`apps/api/.env`)

O `.env` fica fora do git e a usuária trabalha em mais de um computador (notebook e computador de mesa).
**A fonte única das variáveis é o painel da Vercel**, e o `.env` é sempre baixado de lá, nunca digitado à mão:

- **Computador sem `apps/api/.env`** (e o projeto da Vercel já existe): rode `npm run env:pull`, sem esperar ela pedir.
  - Se a CLI pedir login, peça para ela rodar `! npx vercel@latest login` (é interativo).
  - Se pedir para vincular o projeto, peça `! npx vercel@latest link --yes --project tcgatogestor` (a versão sem
    parâmetros é interativa e trava com `!`). O `link` acrescenta `.env*` ao `.gitignore`, o que ignoraria o
    `.env.example`: desfaça com `git checkout -- .gitignore`. Ele também cria um `.env.local` na raiz com um token
    temporário da Vercel (já ignorado e sem uso no projeto).
  - Depois confira que o arquivo foi criado listando só os **nomes** das variáveis (`grep -oE '^[A-Z_]+='`).
    Nunca exiba trechos do arquivo com `tail`/`cat`, mesmo mascarando: linhas longas escapam da máscara.
- **Ao criar ou mudar um segredo** (deploy, troca de chave do Google etc.): cadastre no painel da Vercel e **não** só no `.env`.
  - Ambiente **Development**: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `APP_URL=http://localhost:5173` e `ALLOWED_USERS`.
    **Sem** `DATABASE_URL`, para o dev continuar no banco local e nunca escrever no banco de produção.
  - Ambiente **Production**: `DATABASE_URL` (Neon), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` e `APP_URL` (domínio da Vercel).
- **Para rodar `db:migrate`/`db:users` no Neon:** ela acrescenta a `DATABASE_URL` de produção ao `apps/api/.env` abrindo o
  arquivo pelo Explorador de Arquivos (no prompt com `!`, as barras invertidas somem: `apps\api\.env` vira `appsapi.env`
  na raiz). Confira o destino sem mostrar a senha (só o host) antes dos comandos e, depois, **apague a linha**
  (`sed -i '/^DATABASE_URL=/d' apps/api/.env`). O `env:pull` **não** a remove: a CLI mantém variáveis só locais.
- O sistema de permissões costuma bloquear o Claude de rodar comandos que leem segredos (`env:pull`, scripts com a
  URL de produção): peça para ela rodar com `!` e confira a saída.
- Histórico detalhado da sessão em que a biblioteca foi construída:
  `C:\Users\loryd\.claude\projects\C--Users-loryd\9f55a455-8866-4aa9-95e6-f38975ac3832.jsonl`
