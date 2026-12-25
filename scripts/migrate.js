'use strict';
/* PostgreSQL migration runner. Requires pg and DATABASE_URL. */
const fs = require('node:fs');
const path = require('node:path');
async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required. No database was contacted.');
  if (!/^postgres(?:ql)?:\/\//.test(process.env.DATABASE_URL)) throw new Error('DATABASE_URL must use postgres:// or postgresql://');
  let Pool;
  try { ({ Pool } = require('pg')); } catch { throw new Error('Missing dependency "pg". Run npm install first.'); }
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.PGSSLMODE === 'require' ? { rejectUnauthorized: true } : undefined, max: 1, connectionTimeoutMillis: 5000, statement_timeout: 15000, application_name: 'vyra-migration-runner' });
  const client = await pool.connect();
  try {
    await client.query('SELECT pg_advisory_lock($1)', [734921]);
    await client.query(`CREATE TABLE IF NOT EXISTS vyra_schema_migrations (name TEXT PRIMARY KEY, checksum TEXT NOT NULL, applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
    const crypto = require('node:crypto');
    const dir = path.join(__dirname, '..', 'migrations');
    const files = fs.readdirSync(dir).filter(n => /^\d+_[a-z0-9_-]+\.sql$/i.test(n)).sort();
    for (const name of files) {
      const sql = fs.readFileSync(path.join(dir, name), 'utf8');
      const checksum = crypto.createHash('sha256').update(sql).digest('hex');
      const existing = await client.query('SELECT checksum FROM vyra_schema_migrations WHERE name = $1', [name]);
      if (existing.rowCount) {
        if (existing.rows[0].checksum !== checksum) throw new Error(`Applied migration was modified: ${name}`);
        console.log(`Already applied: ${name}`); continue;
      }
      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query('INSERT INTO vyra_schema_migrations(name, checksum) VALUES ($1, $2)', [name, checksum]);
        await client.query('COMMIT');
        console.log(`Applied: ${name}`);
      } catch (error) { await client.query('ROLLBACK'); throw error; }
    }
    console.log('Migration check complete.');
  } finally {
    try { await client.query('SELECT pg_advisory_unlock($1)', [734921]); } catch {}
    client.release(); await pool.end();
  }
}
main().catch(error => { console.error(`Migration failed: ${error.message}`); process.exitCode = 1; });