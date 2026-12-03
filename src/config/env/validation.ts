import { z } from 'zod';

/**
 * Local origins plus the deployed frontend, so a fresh deploy answers its own
 * browser without depending on a manual env panel entry. `CORS_ORIGINS`
 * overrides this list completely, so any environment that needs a different
 * allow-list (or one more domain) still configures it there instead.
 */
const DEFAULT_CORS_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:5174',
  'https://frontend-barbershop-bucd.onrender.com',
].join(',');

const isAbsoluteHttpUrl = (value: string): boolean => {
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * Deploy platforms expose the listening port as PORT. An env panel can leave it
 * as an empty string, so an empty value counts as unset instead of coercing to 0.
 */
const optionalPlatformPort = z.preprocess(
  (value) =>
    typeof value === 'string' && value.trim() === '' ? undefined : value,
  z.coerce.number().int().positive().optional(),
);

/**
 * Comma separated browser origins, so a deploy only points at its own frontend
 * domain. An explicit empty value is a misconfiguration and fails at boot rather
 * than silently falling back to localhost.
 */
const corsOrigins = z
  .string()
  .default(DEFAULT_CORS_ORIGINS)
  .transform((value) =>
    value
      .split(',')
      .map((origin) => origin.trim())
      .filter((origin) => origin.length > 0),
  )
  .refine((origins) => origins.length > 0, {
    message:
      'must list at least one origin, e.g. https://barbershop.example.com',
  })
  .refine((origins) => origins.every(isAbsoluteHttpUrl), {
    message: 'every origin must be an absolute http(s) url',
  });

const envSchema = z.object({
  // Platform injected listening port. Takes precedence over APP_PORT.
  PORT: optionalPlatformPort,
  APP_PORT: z.coerce.number().int().positive().default(3000),

  // Allowed browser origins for CORS (comma separated).
  CORS_ORIGINS: corsOrigins,

  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().int().positive().default(5432),
  DB_NAME: z.string().min(1),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().min(1),

  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.coerce.number().int().positive().default(3600),

  DB_SSL: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
});

export type EnvVars = z.infer<typeof envSchema>;

const toIntegerIfPossible = (candidate: unknown): number => {
  if (typeof candidate === 'number') {
    return candidate;
  }

  if (typeof candidate !== 'string' || candidate.trim() === '') {
    return Number.NaN;
  }

  return Number(candidate);
};

/**
 * ConfigService falls back to the raw process.env value when the validated one is
 * undefined, so a blank `PORT` left in a platform env panel still reaches the
 * caller. Resolve it here and keep the documented precedence:
 * PORT -> APP_PORT -> 3000.
 */
export function resolveListenPort(values: {
  port?: unknown;
  appPort?: unknown;
}): number {
  for (const candidate of [values.port, values.appPort]) {
    const parsed = toIntegerIfPossible(candidate);

    if (Number.isInteger(parsed) && parsed > 0) {
      return parsed;
    }
  }

  return 3000;
}

export function validateEnv(config: Record<string, unknown>) {
  const result = envSchema.safeParse(config);

  if (!result.success) {
    const formatted = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('\n');

    throw new Error(`Invalid environment variables:\n${formatted}`);
  }

  return result.data;
}
