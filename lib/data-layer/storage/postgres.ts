import { Pool } from 'pg';

function getConnectionString(): string | undefined {
  if (process.env.POSTGRES_URL) return process.env.POSTGRES_URL;
  const { POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_HOST, POSTGRES_PORT, POSTGRES_DATABASE } = process.env;
  if (!POSTGRES_HOST || !POSTGRES_USER || !POSTGRES_DATABASE) return undefined;
  const user = encodeURIComponent(POSTGRES_USER);
  const pass = POSTGRES_PASSWORD ? `:${encodeURIComponent(POSTGRES_PASSWORD)}` : '';
  const port = POSTGRES_PORT || '5432';
  return `postgresql://${user}${pass}@${POSTGRES_HOST}:${port}/${encodeURIComponent(POSTGRES_DATABASE)}`;
}

const pool = new Pool({
  connectionString: getConnectionString(),
  ssl:
    process.env.POSTGRES_SSL_DISABLE === 'true'
      ? false
      : process.env.NODE_ENV === 'production'
        ? { rejectUnauthorized: process.env.POSTGRES_SSL_REJECT_UNAUTHORIZED !== 'false' }
        : false,
});

export const query = (text: string, params?: any[]) => pool.query(text, params);

export const getClient = () => pool.connect();

export default pool;
