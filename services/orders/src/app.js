import express from 'express';
import cors from 'cors';
import { nanoid } from 'nanoid';
import { JsonStore } from './store.js';

const allowedStatuses = ['Pendiente', 'Confirmado', 'Entregado', 'Cancelado'];

async function fetchJson(url, options) {
  const response = await fetch(url, {
    headers: { 'content-type': 'application/json' },
    ...options
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.message || `Error HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return body;
}

export function createOrdersApp({
  dbPath = process.env.DB_PATH || './data/orders_db.json',
  productsUrl = process.env.PRODUCTS_URL || 'http://localhost:3001',
  inventoryUrl = process.env.INVENTORY_URL || 'http://localhost:3002'
} = {}) {
  const app = express();
  const store = new JsonStore(dbPath, []);

  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ service: 'orders', status: 'ok' });
  });

  app.post('/orders', async (req, res, next) => {
    try {
      const { customerName, productId, quantity = 1, address = '' } = req.body;
      const parsedQuantity = Number(quantity);
      if (!customerName || !productId || parsedQuantity <= 0) {
        return res.status(400).json({ message: 'Cliente, producto y cantidad valida son obligatorios' });
      }

      const product = await fetchJson(`${productsUrl}/products/${productId}`);
      await fetchJson(`${inventoryUrl}/inventory/${productId}/reserve`, {
        method: 'POST',
        body: JSON.stringify({ quantity: parsedQuantity })
      });

      const orders = await store.read();
      const order = {
        id: `ord-${nanoid(8)}`,
        customerName,
        address,
        productId,
        productName: product.name,
        quantity: parsedQuantity,
        unitPrice: product.price,
        total: Number((product.price * parsedQuantity).toFixed(2)),
        status: 'Pendiente',
        createdAt: new Date().toISOString()
      };
      orders.push(order);
      await store.write(orders);
      res.status(201).json(order);
    } catch (error) {
      if (error.status) return res.status(error.status).json({ message: error.message });
      next(error);
    }
  });

  app.get('/orders', async (_req, res, next) => {
    try {
      res.json(await store.read());
    } catch (error) {
      next(error);
    }
  });

  app.put('/orders/:id', async (req, res, next) => {
    try {
      const { status } = req.body;
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({ message: 'Estado invalido' });
      }

      const orders = await store.read();
      const index = orders.findIndex((order) => order.id === req.params.id);
      if (index === -1) return res.status(404).json({ message: 'Pedido no encontrado' });

      orders[index] = { ...orders[index], status, updatedAt: new Date().toISOString() };
      await store.write(orders);
      res.json(orders[index]);
    } catch (error) {
      next(error);
    }
  });

  app.use((error, _req, res, _next) => {
    console.error(error);
    res.status(500).json({ message: 'Error interno en pedidos' });
  });

  return app;
}
