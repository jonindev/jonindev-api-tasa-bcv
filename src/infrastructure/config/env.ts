import 'dotenv/config';
import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().positive().default(3000),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET debe tener al menos 32 caracteres'),
  ALLOWED_ORIGINS: z.string().default('*'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().positive().default(15 * 60 * 1000),
  RATE_LIMIT_MAX: z.coerce.number().positive().default(100),
  BCV_BASE_URL: z.string().url().default('https://bcv.org.ve/'),
  SCRAPING_TIMEOUT_MS: z.coerce.number().positive().default(10000),
});

const result = EnvSchema.safeParse(process.env);

if (!result.success) {
  console.error('❌ Variables de entorno inválidas:\n', result.error.format());
  process.exit(1);
}

export const env = result.data;
