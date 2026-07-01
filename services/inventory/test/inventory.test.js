import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createInventoryApp } from '../src/app.js';

async function request(app, pathName, options = {}) {
  const server = app.listen(0);
  const { port } = server.address();
  try {
    const response = await fetch(`http://127.0.0.1:${port}${pathName}`, {
      headers: { 'content-type': 'application/json' },
      ...options
    });
    return { status: response.status, body: await response.json() };
  } finally {
    server.close();
  }
}

test('updates and reserves stock', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'inventory-'));
  const app = createInventoryApp({ dbPath: path.join(dir, 'inventory_db.json') });

  const updated = await request(app, '/inventory/prod-x', {
    method: 'PUT',
    body: JSON.stringify({ stock: 5 })
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.available, 5);

  const reserved = await request(app, '/inventory/prod-x/reserve', {
    method: 'POST',
    body: JSON.stringify({ quantity: 2 })
  });
  assert.equal(reserved.status, 200);
  assert.equal(reserved.body.available, 3);
});
