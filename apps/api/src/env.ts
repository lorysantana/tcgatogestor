import { z } from 'zod';

/** Configuração lida das variáveis de ambiente (`.env` no dev, painel da Vercel em produção). */
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().default(3000),
  /** Ver `openDatabase`. No dev, o padrão é um PGlite em `apps/api/.data`. */
  DATABASE_URL: z.string().default('pglite://.data/dev'),
  /** Endereço público do app (frontend e API no mesmo domínio). Base do redirect do Google. */
  APP_URL: z.url().default('http://localhost:5173'),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
});

export type Config = z.infer<typeof schema>;

export function loadConfig(env: Record<string, string | undefined> = process.env): Config {
  const config = schema.parse(env);
  if (config.NODE_ENV === 'production') {
    if (!config.GOOGLE_CLIENT_ID || !config.GOOGLE_CLIENT_SECRET) throw new Error('GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET são obrigatórios em produção');
    if (!/^postgres(ql)?:\/\//.test(config.DATABASE_URL)) throw new Error('Em produção, DATABASE_URL deve ser a URL do Neon');
  }
  return config;
}

/** Recursos de desenvolvimento (login sem Google) existem só fora de produção. */
export const isDev = (config: Config) => config.NODE_ENV !== 'production';
