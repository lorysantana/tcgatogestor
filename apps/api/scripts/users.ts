import { sql } from 'drizzle-orm';
import { openDatabase } from '../src/db/client.ts';
import { users } from '../src/db/schema.ts';
import { loadConfig } from '../src/env.ts';

/**
 * Cadastra ou atualiza as contas autorizadas (RN01) a partir de ALLOWED_USERS, no formato
 * `Nome:email:#cor`, separados por vírgula. Ex.: ALLOWED_USERS="Beatriz:bia@gmail.com:#ffb9dc,Pedro:pedro@gmail.com:#beecf4"
 * Os e-mails reais ficam só na variável de ambiente e no banco, nunca no repositório.
 * Quem não está na lista continua como está; para tirar o acesso, mude `active` para false no banco.
 */
const { DATABASE_URL } = loadConfig({ ...process.env, NODE_ENV: 'development' });
const raw = process.env.ALLOWED_USERS?.trim();
if (!raw) {
  console.error('Defina ALLOWED_USERS="Nome:email:#cor,Nome:email:#cor".');
  process.exit(1);
}

const list = raw.split(',').map((entry) => {
  const [name, email, bg] = entry.split(':').map((s) => s.trim());
  if (!name || !email?.includes('@') || !/^#[0-9a-f]{6}$/i.test(bg ?? '')) {
    console.error(`Entrada inválida em ALLOWED_USERS: "${entry}" (use Nome:email:#rrggbb)`);
    process.exit(1);
  }
  return { name, email: email.toLowerCase(), avatarBg: bg.toLowerCase() };
});

const database = await openDatabase(DATABASE_URL);
await database.migrate();
for (const u of list) {
  await database.db
    .insert(users)
    .values(u)
    .onConflictDoUpdate({ target: users.email, set: { name: u.name, avatarBg: u.avatarBg, active: sql`true` } });
}
const all = await database.db.select().from(users);
await database.close();
console.log('Contas no banco:');
for (const u of all) console.log(`  ${u.active ? 'ativa  ' : 'inativa'} ${u.name} <${u.email}>`);
