/* One small connection per function instance. prepare:false keeps it compatible with the pooled
   (PgBouncer) connection string Vercel Postgres provides. */
import postgres from 'postgres';

let sql: postgres.Sql | undefined;

export function db(): postgres.Sql {
  if (!sql) {
    const url = process.env.POSTGRES_URL;
    if (!url) throw new Error('POSTGRES_URL is not set');
    sql = postgres(url, { max: 1, idle_timeout: 20, connect_timeout: 10, prepare: false });
  }
  return sql;
}
