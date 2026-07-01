import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createProductsApp } from '../src/app.js';

async function request(app, pathName, options = {}) {
  const server = app.listen(0);
  const { port } = server.address();
  try {
    const response = await fetch(`http://127.0.0.1:${port}${pathName}`, {
      headers: { 'content-type': 'application/json' },
      ...options
    });
    const body = await response.json();
    return { status: response.status, body };
  } finally {
    server.close();
  }
}

test('creates and lists products', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'products-'));
  const app = createProductsApp({ dbPath: path.join(dir, 'products_db.json') });

  const created = await request(app, '/products', {
    method: 'POST',
    body: JSON.stringify({ name: 'Pizza familiar', price: 39.9 })
  });

  assert.equal(created.status, 201);
  assert.equal(created.body.name, 'Pizza familiar');

  const listed = await request(app, '/products');
  assert.equal(listed.status, 200);
  assert.ok(listed.body.some((product) => product.id === created.body.id));
});
