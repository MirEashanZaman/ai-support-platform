import { z } from 'zod';

export const envSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'production', 'test'])
      .default('development'),
    PORT: z.coerce.number().int().positive().default(4000),
    DEMO_MODE: z
      .enum(['true', 'false'])
      .default('true')
      .transform((val) => val === 'true'),
    FRONTEND_URL: z.string().default('http://localhost:3000'),
    PUBLIC_API_URL: z.string().optional(),
    PUBLIC_DASHBOARD_URL: z.string().optional(),
    DATABASE_URL: z.string().optional(),
    DATABASE_HOST: z.string().default('localhost'),
    DATABASE_PORT: z.coerce.number().int().positive().default(5432),
    DATABASE_USER: z.string().default('postgres'),
    DATABASE_PASSWORD: z.string().default('postgres'),
    DATABASE_NAME: z.string().default('ai_support_platform'),
    REDIS_HOST: z.string().default('localhost'),
    REDIS_PORT: z.coerce.number().int().positive().default(6379),
    REDIS_PASSWORD: z.string().optional(),
    RABBITMQ_URL: z.string().default('amqp://guest:guest@localhost:5672'),
    RABBITMQ_INGESTION_QUEUE: z.string().default('document.ingestion.queue'),
    RABBITMQ_DLQ: z.string().default('document.ingestion.dlq'),
    JWT_ACCESS_SECRET: z.string().optional(),
    JWT_REFRESH_SECRET: z.string().optional(),
    EMBEDDING_PROVIDER: z.enum(['mock', 'openai', 'voyage']).default('mock'),
    EMBEDDING_DIMENSIONS: z.coerce.number().int().positive().default(1536),
    OPENAI_API_KEY: z.string().optional(),
    VOYAGE_API_KEY: z.string().optional(),
    ANTHROPIC_API_KEY: z.string().optional(),
    ANTHROPIC_MODEL: z.string().optional(),
    RAG_SIMILARITY_THRESHOLD: z.coerce.number().min(0).max(1).default(0.72),
  })
  .passthrough();

export type ValidatedEnv = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): ValidatedEnv {
  const parsed = envSchema.safeParse(config);
  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((i) => `${i.path.join('.')}: ${i.message}`)
      .join('; ');
    throw new Error(`Environment validation failed: ${formatted}`);
  }
  return parsed.data;
}
