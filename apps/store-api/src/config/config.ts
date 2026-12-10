import { registerAs } from '@nestjs/config';

function secret(name: string) {
  const value = process.env[name];
  if (value) return value;
  if (process.env.NODE_ENV === 'production') {
    throw new Error(`Missing ${name}`);
  }
  return `local-dev-${name.toLowerCase()}`;
}

export default registerAs('config', () => {
  const port = parseInt(process.env.PORT || '3001', 10);

  return {
    port,
    publicUrl: process.env.PUBLIC_URL || `http://localhost:${port}`,
    accessSecretKey: secret('ACCESS_SECRET_KEY'),
    refreshSecretKey: secret('REFRESH_SECRET_KEY'),
    env: process.env.NODE_ENV || 'dev',
  };
});
