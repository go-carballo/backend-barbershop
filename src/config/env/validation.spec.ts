import { describe, it, expect } from 'vitest';
import { resolveListenPort, validateEnv } from './validation';

const baseEnv = {
  DB_HOST: 'postgres',
  DB_NAME: 'barbershop',
  DB_USER: 'barbershop',
  DB_PASSWORD: 'secret',
  JWT_SECRET: 'x'.repeat(32),
};

describe('validateEnv', () => {
  it('keeps local defaults when the deploy-only vars are absent', () => {
    const env = validateEnv(baseEnv);

    expect(env.CORS_ORIGINS).toEqual([
      'http://localhost:5173',
      'http://localhost:5174',
      'https://frontend-barbershop-bucd.onrender.com',
    ]);
    expect(env.PORT).toBeUndefined();
    expect(env.APP_PORT).toBe(3000);
    expect(env.DB_SSL).toBe(false);
  });

  it('parses a comma separated CORS_ORIGINS into trimmed origins', () => {
    const env = validateEnv({
      ...baseEnv,
      CORS_ORIGINS: 'https://barbershop.example.com, https://admin.example.com',
    });

    expect(env.CORS_ORIGINS).toEqual([
      'https://barbershop.example.com',
      'https://admin.example.com',
    ]);
  });

  it('rejects a CORS_ORIGINS entry that is not an absolute http(s) url', () => {
    expect(() =>
      validateEnv({ ...baseEnv, CORS_ORIGINS: 'barbershop.example.com' }),
    ).toThrow(/CORS_ORIGINS/);
  });

  it('rejects an empty CORS_ORIGINS instead of silently falling back', () => {
    expect(() => validateEnv({ ...baseEnv, CORS_ORIGINS: '   ' })).toThrow(
      /CORS_ORIGINS/,
    );
  });

  it('accepts the PORT injected by the platform', () => {
    expect(validateEnv({ ...baseEnv, PORT: '8080' }).PORT).toBe(8080);
  });

  it('rejects a PORT that is not a positive integer', () => {
    expect(() => validateEnv({ ...baseEnv, PORT: 'abc' })).toThrow(/PORT/);
    expect(() => validateEnv({ ...baseEnv, PORT: '0' })).toThrow(/PORT/);
  });
});

describe('resolveListenPort', () => {
  it('prefers the platform injected PORT', () => {
    expect(resolveListenPort({ port: 8080, appPort: 4100 })).toBe(8080);
    expect(resolveListenPort({ port: '8080', appPort: '4100' })).toBe(8080);
  });

  it('ignores a blank PORT left in the environment and keeps APP_PORT', () => {
    expect(resolveListenPort({ port: '', appPort: 4100 })).toBe(4100);
    expect(resolveListenPort({ port: '   ', appPort: 4100 })).toBe(4100);
    expect(resolveListenPort({ port: undefined, appPort: 4100 })).toBe(4100);
  });

  it('falls back to APP_PORT for a value that is not a positive integer', () => {
    expect(resolveListenPort({ port: 'abc', appPort: 4100 })).toBe(4100);
    expect(resolveListenPort({ port: 0, appPort: 4100 })).toBe(4100);
    expect(resolveListenPort({ port: -1, appPort: 4100 })).toBe(4100);
  });

  it('falls back to 3000 when nothing usable is configured', () => {
    expect(resolveListenPort({})).toBe(3000);
    expect(resolveListenPort({ port: '', appPort: '' })).toBe(3000);
  });
});
