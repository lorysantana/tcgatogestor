import { Hono } from 'hono';
import { csrf } from 'hono/csrf';
import { HTTPException } from 'hono/http-exception';
import { storeToday, type Deps } from './context.ts';
import { errorBody } from './http.ts';
import { authRoutes } from './routes/auth.ts';
import { ledgerRoutes } from './routes/ledger.ts';

/**
 * API do TCGato Gestor. Tudo fica sob /api, no mesmo domínio do frontend (cookies de primeira parte,
 * sem CORS). Rotas de login são públicas; o resto exige sessão.
 */
export function createApp(deps: Deps) {
  const app = new Hono().basePath('/api');

  // Mutações só a partir do próprio app (o navegador manda a origem).
  app.use(csrf({ origin: new URL(deps.config.APP_URL).origin }));
  // Respostas com dados da loja nunca ficam em cache.
  app.use(async (c, next) => {
    await next();
    c.header('Cache-Control', 'no-store');
  });

  app.get('/health', (c) => c.json({ ok: true, today: storeToday(deps) }));
  app.route('/auth', authRoutes(deps));
  app.route('/', ledgerRoutes(deps));

  app.notFound((c) => c.json(errorBody('not_found', 'Rota não encontrada'), 404));
  app.onError((err, c) => {
    if (err instanceof HTTPException) return err.getResponse();
    console.error(err);
    return c.json(errorBody('internal', 'Erro inesperado no servidor. Tente de novo.'), 500);
  });

  return app;
}
