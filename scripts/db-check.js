'use strict';
/* Read-only PostgreSQL readiness check. */
async function main() {
  const { postgresConfig } = require('../lib/postgres-config');
  let Pool;
  try { ({ Pool } = require('pg')); }
  catch { throw new Error('Missing dependency "pg". Run npm install first.'); }
  const pool = new Pool(postgresConfig());
  try {
    const result = await pool.query(`
      SELECT current_database() AS database_name,
             current_user AS database_user,
             current_setting('server_version') AS server_version,
             to_regclass('public.vyra_schema_migrations') IS NOT NULL AS migration_table_exists
    `);
    const row = result.rows[0];
    console.log(JSON.stringify({ connected: true, database: row.database_name, user: row.database_user, postgresVersion: row.server_version, migrationHistoryReady: row.migration_table_exists }, null, 2));
    if (!row.migration_table_exists) {
      console.error('Schema not ready: run npm run db:migrate after reviewing the migration.');
      process.exitCode = 2;
    }
  } finally { await pool.end(); }
}
main().catch(error => { console.error(`Database check failed: ${error.message}`); process.exitCode = 1; });