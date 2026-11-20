import { SAMPLE_ACCOUNTS } from '@tcgato/shared';
import { openDatabase } from '../src/db/client.ts';
import { loadSampleData } from '../src/db/sample.ts';
import { loadConfig } from '../src/env.ts';

/**
 * Popula o banco LOCAL com os dados fictícios do protótipo e as contas fictícias
 * (beatriz@tcgato.com.br, pedro@tcgato.com.br). Recusa rodar no Neon: produção começa vazia.
 */
const { DATABASE_URL } = loadConfig({ ...process.env, NODE_ENV: 'development' });
if (/^postgres(ql)?:\/\//.test(DATABASE_URL)) {
  console.error('db:seed só roda no banco local (PGlite). Produção começa vazia.');
  process.exit(1);
}

const database = await openDatabase(DATABASE_URL);
await database.migrate();
const data = await loadSampleData(database.db);
await database.close();

console.log(`Banco local populado: ${data.sales.length} vendas, ${data.ships.length} despachos, ${data.buys.length} compras.`);
console.log(`Contas: ${SAMPLE_ACCOUNTS.map((a) => a.email).join(', ')}`);
