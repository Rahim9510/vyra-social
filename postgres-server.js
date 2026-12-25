'use strict';

const http = require('node:http');
const { URL } = require('node:url');
const { postgresConfig } = require('./lib/postgres-config');

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
    'content-security-policy': "default-src 'none'; frame-ancestors 'none'"
  });
  res.end(body);
}

function createApp({ pool, version = '0.1.0' } = {}) {
  if (!pool || typeof pool.query !== 'function') {
    throw new TypeError('A PostgreSQL-compatible pool is required.');
  }

  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && url.pathname === '/api/health') {
      try {
        await pool.query('SELECT 1');
        return sendJson(res, 200, { ok: true, service: 'vyra-api', version, database: 'connected' });
      } catch {
        return sendJson(res, 503, { ok: false, service: 'vyra-api', database: 'unavailable' });
      }
    }
    return sendJson(res, 404, { error: 'not_found' });
  });
}

async function start() {
  const { Pool } = require('pg');
  const pool = new Pool(postgresConfig());
  const host = process.env.HOST || '127.0.0.1';
  const port = Number(process.env.PORT || 8787);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
  }

  const server = createApp({ pool, version: require('./package.json').version });
  server.listen(port, host, () => {
    console.log(`VYRA API listening on http://${host}:${port}`);
  });

  const shutdown = () => {
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

if (require.main === module) {
  start().catch((error) => {
    console.error(`VYRA API startup failed: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { createApp };
