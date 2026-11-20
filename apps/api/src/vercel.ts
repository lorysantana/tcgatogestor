import { getRequestListener } from '@hono/node-server';
import { createApp } from './app.ts';
import { googleProvider } from './auth/google.ts';
import { openDatabase } from './db/client.ts';
import { loadConfig } from './env.ts';

/**
 * Função da Vercel (Node). O build (`scripts/vercel-build.mjs`) empacota este arquivo num só e
 * a Vercel encaminha /api/* para cá. Abre a conexão uma vez por instância e reaproveita.
 */
// Todo deploy na Vercel (produção e prévias) é produção: sem login de desenvolvimento.
// Fica no código, e não no painel, porque NODE_ENV=production no painel faria o build pular as devDependencies.
const config = loadConfig({ ...process.env, NODE_ENV: 'production' });
const database = await openDatabase(config.DATABASE_URL);
const oauth =
  config.GOOGLE_CLIENT_ID && config.GOOGLE_CLIENT_SECRET
    ? googleProvider(config.GOOGLE_CLIENT_ID, config.GOOGLE_CLIENT_SECRET, new URL('/api/auth/google/callback', config.APP_URL).toString())
    : null;

const app = createApp({ db: database.db, config, oauth, now: () => new Date() });

export default getRequestListener(app.fetch);
