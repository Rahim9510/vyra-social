'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createApp } = require('../postgres-server');

async function withServer(pool, run) {
  const server = createApp({ pool, version: 'test' });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    server.close();
    await once(server, 'close');
  }
}

test('health endpoint confirms database connectivity without exposing details', async () => {
  await withServer({ query: async (sql) => {
    assert.equal(sql, 'SELECT 1');
    return { rows: [{ '?column?': 1 }] };
  } }, async (base) => {
    const response = await fetch(`${base}/api/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      ok: true, service: 'vyra-api', version: 'test', database: 'connected'
    });
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  });
});

test('health endpoint returns a generic 503 when database is unavailable', async () => {
  await withServer({ query: async () => { throw new Error('secret connection detail'); } }, async (base) => {
    const response = await fetch(`${base}/api/health`);
    assert.equal(response.status, 503);
    const payload = await response.json();
    assert.deepEqual(payload, {
      ok: false, service: 'vyra-api', database: 'unavailable'
    });
    assert.equal(JSON.stringify(payload).includes('secret'), false);
  });
});

test('unknown routes return JSON 404', async () => {
  await withServer({ query: async () => ({ rows: [] }) }, async (base) => {
    const response = await fetch(`${base}/unknown`);
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { error: 'not_found' });
  });
});

test('server requires an injected pool', () => {
  assert.throws(() => createApp(), /PostgreSQL-compatible pool is required/);
});
