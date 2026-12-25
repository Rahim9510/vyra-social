'use strict';

function postgresConfig(env = process.env) {
  const connectionString = env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is required.');
  const parsed = new URL(connectionString);
  if (!['postgres:', 'postgresql:'].includes(parsed.protocol)) {
    throw new Error('DATABASE_URL must use PostgreSQL.');
  }
  const localHosts = new Set(['localhost', '127.0.0.1', '::1']);
  const isLocal = localHosts.has(parsed.hostname);
  if (!isLocal && env.PGSSLMODE !== 'require') {
    throw new Error('Remote PostgreSQL requires PGSSLMODE=require.');
  }
  return {
    connectionString,
    ssl: isLocal ? false : { rejectUnauthorized: true },
    max: Number(env.PGPOOL_MAX || 5),
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 5000,
    statement_timeout: 15000,
    application_name: 'vyra-api'
  };
}

module.exports = { postgresConfig };