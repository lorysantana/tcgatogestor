# TCGato Gestor

Plataforma responsiva de controle de vendas físicas e gastos (Correios e compra de cartas) da **TCGato Store**.
Projeto de extensão do curso de Análise e Desenvolvimento de Sistemas.

Monorepo com npm workspaces:

| Pasta | O que é |
| --- | --- |
| `apps/web` | Frontend (SPA): telas celular e web, copiadas 1:1 do protótipo, e a biblioteca de componentes (Storybook) |
| `apps/api` | Backend: API REST em Node (Hono + Drizzle), login com Google e banco Postgres |
| `packages/shared` | Código comum: tipos do domínio, datas no fuso da loja, regras de lista, validação (Zod) e os dados fictícios |

Tudo roda em serviços gratuitos: **Vercel** (site e API no mesmo domínio), **Neon** (Postgres) e **Google Cloud** (login).

## Tecnologias

- **Frontend:** React 19, TypeScript 7, Vite 8, React Router 7, TanStack Query 5, Tailwind CSS 4, Storybook 10
- **Backend:** Node 22, Hono 4, Drizzle ORM (migrações SQL versionadas), Zod 4, Arctic (OAuth com Google)
- **Banco:** Neon Postgres em produção; PGlite (Postgres em WebAssembly) no dev local e nos testes, sem instalar nada
- **Testes:** Vitest (API e regras comuns) e Storybook + Playwright (componentes)
- **Lint:** oxlint

## Como rodar

```bash
npm install
npm run db:seed        # banco local com os dados fictícios do protótipo (out/nov 2026)
npm run dev            # API em :3000 + app em http://localhost:5173
```

Sem o Google configurado, "Entrar com Google" abre uma página de **login de desenvolvimento** com as contas
fictícias (`beatriz@tcgato.com.br`, `pedro@tcgato.com.br`). Ela só existe fora de produção.

Outros modos:

```bash
npm run dev:mock       # só o frontend, com o mock em memória (como o protótipo, "hoje" = 11/11/2026)
npm run storybook      # biblioteca de componentes em http://localhost:6006
```

| Script | O que faz |
| --- | --- |
| `npm run typecheck` | Checa os tipos dos três pacotes |
| `npm run lint` | Lint com oxlint |
| `npm test` | Testes da API e das regras comuns (Vitest, banco em memória) |
| `npm run test:stories` | Renderiza cada story no Chromium como teste |
| `npm run build` | Build de produção do frontend |
| `npm run vercel-build` | Build completo para a Vercel (site + função da API em `.vercel/output`) |
| `npm run db:migrate` | Aplica as migrações no banco de `DATABASE_URL` |
| `npm run db:seed` | Popula o banco **local** com os dados fictícios (recusa rodar no Neon) |
| `npm run db:users` | Cadastra as contas autorizadas a partir de `ALLOWED_USERS` |

As variáveis de ambiente da API estão descritas em `apps/api/.env.example`. Não crie o `.env` à mão: as variáveis
ficam no painel da Vercel (ambiente Development) e `npm run env:pull` gera `apps/api/.env` a partir delas, em qualquer
computador. Na primeira vez, a CLI da Vercel pede `npx vercel@latest login` e `npx vercel@latest link`. Sem `.env`, o dev
roda com o banco local e o login de desenvolvimento.

## Backend

### Regras atendidas

| Regra | Como |
| --- | --- |
| RN01 Acesso restrito | Login com Google; só entram e-mails verificados cadastrados e ativos na tabela `users`. Desativar alguém corta o acesso na hora. |
| RN02/RN03 Venda física | `POST /api/sales` exige produto, quantidade e valor; observações são opcionais |
| RN04 Data parametrizada | O servidor define o dia atual no fuso de São Paulo e o envia ao app; aceita datas passadas e recusa datas futuras |
| RN06 Correios | `POST /api/ships` com modalidade e valor pago |
| RN07 Relatório mensal | `GET /api/ledger?month=AAAA-MM` devolve vendas, despachos e compras do mês |
| Feedback do protótipo | Compras de cartas como novo tipo de gasto (`POST /api/buys`) |

### Login lembrado

Depois do Google, o sistema usa a própria sessão: um token aleatório num cookie `HttpOnly`, `Secure`,
`SameSite=Lax`. No banco fica só o hash SHA-256 do token. O cookie vale **400 dias**, o máximo que os navegadores
aceitam, e a validade é renovada a cada dia de uso. Quem usa o sistema não precisa entrar de novo.

### Rotas

Todas ficam em `/api` e exigem sessão, exceto as de login. Os erros voltam como `{ "error": { "code", "message" } }`.

| Rota | O que faz |
| --- | --- |
| `GET /auth/google?hint=` | Vai para o seletor de contas do Google (`hint` sugere a conta ao trocar) |
| `GET /auth/google/callback` | Volta do Google; abre a sessão ou manda para `/entrar?erro=nao-autorizado` |
| `POST /auth/logout` | Encerra a sessão |
| `GET /session` | Conta logada, `today` (dia atual da loja) e `firstMonth` (primeiro mês com lançamentos) |
| `GET /accounts` | Contas autorizadas (para "Trocar conta") |
| `GET /ledger?month=AAAA-MM` | Lançamentos do mês |
| `GET /products/recent?limit=6` | Últimos produtos vendidos, sem repetir |
| `POST /sales`, `/ships`, `/buys` | Registra venda, despacho ou compra |
| `DELETE /sales/:id`, `/ships/:id`, `/buys/:id` | Exclui (exclusão lógica: guarda quem excluiu e quando) |

### Banco

Tabelas `users`, `sessions`, `sales`, `ships` e `buys` (`apps/api/src/db/schema.ts`). Valores em centavos.
Vendas, despachos e compras compartilham uma sequência de ids, para que "o último lançado" venha primeiro
em qualquer combinação de tipos. As migrações ficam em `apps/api/drizzle` (geradas com `npm run db:generate -w @tcgato/api`).

## Implantação (gratuita)

Em produção desde 23/11/2026: **https://tcgatogestor.vercel.app**. A função da API e o banco ficam em São Paulo.
Passo a passo na ordem em que funcionou (issues #5 a #11):

1. **Vercel** (vercel.com, plano Hobby): importe o repositório do GitHub com Framework Preset "Other" e a raiz como
   diretório (o `vercel.json` já define instalação e build). Não crie `NODE_ENV`: a função já roda como produção.
   Anote o domínio. A API dá erro até o passo 4, por falta das variáveis.
2. **Neon** (neon.tech): projeto na região AWS São Paulo (`sa-east-1`); copie a connection string (`postgresql://...`).
   A função roda em `gru1` (`scripts/vercel-build.mjs`): as duas regiões precisam ficar juntas.
3. **Google Cloud** (console.cloud.google.com → Google Auth Platform):
   - Público-alvo: "Externo", status **Em teste**, com cada conta autorizada como usuário de teste;
   - Clientes: cliente do tipo Aplicativo da Web com os redirects `https://<domínio>/api/auth/google/callback`
     e `http://localhost:5173/api/auth/google/callback`. Guarde a chave secreta na hora: ela pode não aparecer de novo.
4. **Variáveis na Vercel** (Settings → Environment Variables), sem marcar Preview:
   - Production: `DATABASE_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` e `APP_URL` (`https://<domínio>`);
   - Development: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `APP_URL=http://localhost:5173` e
     `ALLOWED_USERS="Nome:email:#cor,..."`. **Sem** `DATABASE_URL`, para o dev nunca gravar no banco de produção.
5. **Computador:** `npx vercel@latest login`, `npx vercel@latest link --yes --project <projeto>` e `npm run env:pull`.
   O `link` acrescenta `.env*` ao `.gitignore`, o que ignoraria o `.env.example`: desfaça essa linha.
6. **Banco de produção:** acrescente a `DATABASE_URL` do Neon ao `apps/api/.env`, rode `npm run db:migrate` e
   `npm run db:users` (a saída lista as contas ativas) e **apague a linha da `DATABASE_URL` à mão**. O `env:pull` não
   a remove: a CLI da Vercel mantém as variáveis que só existem no arquivo local.
7. **Publicar:** Deployments → Redeploy, para a função ler as variáveis. Depois, cada merge na `main` publica sozinho.
   Para conferir: `/api/session` responde 401 sem login, e o cabeçalho `x-vercel-id` começa com `gru1::gru1`.

Os e-mails reais ficam só no painel da Vercel e no banco, nunca no repositório. Para liberar mais alguém: usuário de teste
no Google, `ALLOWED_USERS` na Vercel e os passos 5 e 6 (o `db:users` só acrescenta e atualiza). Para tirar o acesso:
`update users set active = false where email = '...'` no SQL Editor do Neon.

**Se a API der erro 500:** `npx vercel@latest logs -e production --since 15m` mostra a mensagem. O build já falha se o
pacote da função importar algum pacote que não vai junto (a função roda sem `node_modules`).

## Frontend

### Estrutura (`apps/web/src`)

```
assets/            logo, gatinho e fontes (arquivos exatos do protótipo)
styles/            fonts.css (@font-face) e tokens.css (cores, sombras, fontes)
api/               contrato (types.ts), cliente HTTP (http.ts), mock em memória (mock.ts) e hooks de dados
app/               rotas, guardas de login, cascas (menu lateral / barra inferior), toast e detalhe
screens/           telas: Login, Início, Vendas (+ nova venda), Gastos e Relatórios
hooks/             useIsDesktop (troca celular/web em 1280 px)
lib/               regras de negócio puras (ledger.ts), datas, formatação, tipos e cores
mocks/             dados fictícios de out/nov 2026 (gerados em packages/shared)
components/
  ui/              primitivos: Button, IconButton, Icon, Avatar, Pill, Chip, TextInput,
                   MoneyInput, QuantityStepper, DateQuickPick, Textarea, SearchField,
                   SegmentedControl, Card, Toast, ProgressBar, Typography
  blocks/          compostos: navegação, login, indicadores, linhas e tabelas,
                   relatórios (gráfico, modalidades, mês), detalhe, overlays
stories/           página de fundamentos (cores, tipografia, raios, sombras, ícones)
```

As telas não acessam dados diretamente: usam os hooks de `api/hooks.ts`, que chamam a interface `Api`
de `api/types.ts`. A implementação é a HTTP (`npm run dev` e produção) ou o mock (`npm run dev:mock`).

### Fidelidade ao protótipo

Cada medida, cor e sombra vem dos estilos do protótipo. A comparação foi feita renderizando
protótipo e Storybook no Chromium e diferenciando os pixels de cada componente.

Detalhes que garantem o 1:1:

- `line-height: normal` e placeholder `#757575`, como o navegador padrão (o preflight do Tailwind muda os dois).
- Onde o protótipo não define padding em `<button>`/`<input>`, o componente repõe o padding padrão do navegador.
- Onde o protótipo usa `box-sizing: content-box` (cartão do login web, modal, seletor de mês), as larguras somam o padding.

### Telas e rotas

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
