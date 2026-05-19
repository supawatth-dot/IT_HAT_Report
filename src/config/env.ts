import dotenv from 'dotenv';

dotenv.config();

function getEnv(key: string, defaultValue?: string): string {
  const value = process.env[key] ?? defaultValue;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function getEnvInt(key: string, defaultValue: number): number {
  const value = process.env[key];
  if (value === undefined) return defaultValue;
  const parsed = parseInt(value, 10);
  if (isNaN(parsed)) {
    throw new Error(`Environment variable ${key} must be an integer`);
  }
  return parsed;
}

export const config = {
  env: getEnv('NODE_ENV', 'development'),
  port: getEnvInt('PORT', 3000),
  isProduction: process.env['NODE_ENV'] === 'production',
  isDevelopment: process.env['NODE_ENV'] === 'development',

  database: {
    url: getEnv('DATABASE_URL', 'postgresql://postgres:password@localhost:5432/it_management'),
  },

  redis: {
    url: getEnv('REDIS_URL', 'redis://localhost:6379'),
  },

  jwt: {
    secret: getEnv('JWT_SECRET', 'super-secret-jwt-key-change-in-production'),
    expiresIn: getEnv('JWT_EXPIRES_IN', '7d'),
  },

  smtp: {
    host: getEnv('SMTP_HOST', 'smtp.gmail.com'),
    port: getEnvInt('SMTP_PORT', 587),
    user: getEnv('SMTP_USER', ''),
    pass: getEnv('SMTP_PASS', ''),
    from: getEnv('SMTP_FROM', 'IT Management <noreply@company.com>'),
  },

  cors: {
    origin: getEnv('CORS_ORIGIN', 'http://localhost:3000'),
  },
};
