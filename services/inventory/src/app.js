import express from 'express';
import cors from 'cors';
import { JsonStore } from './store.js';

const seedInventory = [
  { productId: 'prod-1', stock: 40, reserved: 0 },
  { productId: 'prod-2', stock: 25, reserved: 0 },
  { productId: 'prod-3', stock: 80, reserved: 0 }
];

export function createInventoryApp({ dbPath = process.env.DB_PATH || './data/inventory_db.json' } = {}) {
  const app = express();
  const store = new JsonStore(dbPath, seedInventory);

  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ service: 'inventory', status: 'ok' });
  });

  app.get('/inventory', async (_req, res, next) => {
    try {
      res.json(await store.read());
    } catch (error) {
      next(error);
    }
  });

  app.get('/inventory/:productId', async (req, res, next) => {
    try {
      const item = (await store.read()).find((entry) => entry.productId === req.params.productId);
      if (!item) return res.status(404).json({ message: 'Stock no encontrado' });
      res.json({ ...item, available: item.stock - item.reserved });
    } catch (error) {
      next(error);
    }
  });

  app.put('/inventory/:productId', async (req, res, next) => {
    try {
      const { stock, reserved } = req.body;
      const records = await store.read();
      const index = records.findIndex((entry) => entry.productId === req.params.productId);
      const current = index === -1 ? { productId: req.params.productId, stock: 0, reserved: 0 } : records[index];
      const nextItem = {
        ...current,
        stock: stock === undefined ? current.stock : Number(stock),
        reserved: reserved === undefined ? current.reserved : Number(reserved)
      };

      if (nextItem.stock < 0 || nextItem.reserved < 0 || nextItem.reserved > nextItem.stock) {
        return res.status(400).json({ message: 'Existencias invalidas' });
      }

      if (index === -1) records.push(nextItem);
      else records[index] = nextItem;
      await store.write(records);
      res.json({ ...nextItem, available: nextItem.stock - nextItem.reserved });
    } catch (error) {
      next(error);
    }
  });

  app.post('/inventory/:productId/reserve', async (req, res, next) => {
    try {
      const quantity = Number(req.body.quantity || 1);
      if (quantity <= 0) return res.status(400).json({ message: 'Cantidad invalida' });

      const records = await store.read();
      const index = records.findIndex((entry) => entry.productId === req.params.productId);
      if (index === -1) return res.status(404).json({ message: 'Stock no encontrado' });

      const item = records[index];
      if (item.stock - item.reserved < quantity) {
        return res.status(409).json({ message: 'Stock insuficiente' });
      }

      records[index] = { ...item, reserved: item.reserved + quantity };
      await store.write(records);
      res.json({ ...records[index], available: records[index].stock - records[index].reserved });
    } catch (error) {
      next(error);
    }
  });

  app.use((error, _req, res, _next) => {
    console.error(error);
    res.status(500).json({ message: 'Error interno en inventario' });
  });

  return app;
}
