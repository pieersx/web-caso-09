import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import express from 'express';
import { createOrdersApp } from '../src/app.js';

function startMockService(routes) {
  const app = express();
  app.use(express.json());
  routes(app);
  const server = app.listen(0);
  const { port } = server.address();
  return { url: `http://127.0.0.1:${port}`, close: () => server.close() };
}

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

test('creates order using product and inventory services', async () => {
  const products = startMockService((app) => {
    app.get('/products/prod-1', (_req, res) => res.json({ id: 'prod-1', name: 'Menu', price: 10 }));
  });
  const inventory = startMockService((app) => {
    app.post('/inventory/prod-1/reserve', (_req, res) => res.json({ productId: 'prod-1', available: 4 }));
  });

  try {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'orders-'));
    const app = createOrdersApp({
      dbPath: path.join(dir, 'orders_db.json'),
      productsUrl: products.url,
      inventoryUrl: inventory.url
    });

    const created = await request(app, '/orders', {
      method: 'POST',
      body: JSON.stringify({ customerName: 'Ana', productId: 'prod-1', quantity: 2 })
    });

    assert.equal(created.status, 201);
    assert.equal(created.body.total, 20);
    assert.equal(created.body.status, 'Pendiente');
  } finally {
    products.close();
    inventory.close();
  }
});
