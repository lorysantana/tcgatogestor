import { serve } from '@hono/node-server';
import { createApp } from './app.ts';
import { googleProvider } from './auth/google.ts';
import { openDatabase } from './db/client.ts';
import { loadConfig } from './env.ts';

/** Servidor local (`npm run dev`). O Vite do frontend encaminha /api para cá. */
const config = loadConfig();
const database = await openDatabase(config.DATABASE_URL);
// No PGlite local, aplica as migrações ao subir para o banco estar sempre em dia.
if (config.DATABASE_URL.startsWith('pglite://')) await database.migrate();

const oauth =
  config.GOOGLE_CLIENT_ID && config.GOOGLE_CLIENT_SECRET
    ? googleProvider(config.GOOGLE_CLIENT_ID, config.GOOGLE_CLIENT_SECRET, new URL('/api/auth/google/callback', config.APP_URL).toString())
    : null;

const app = createApp({ db: database.db, config, oauth, now: () => new Date() });
serve({ fetch: app.fetch, port: config.PORT }, (info) => {
  console.log(`API em http://localhost:${info.port}/api (banco: ${config.DATABASE_URL.split('@').pop()})`);
  if (!oauth) console.log('Google não configurado: use o login de desenvolvimento (POST /api/auth/dev-login).');
});
