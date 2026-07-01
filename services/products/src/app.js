import express from 'express';
import cors from 'cors';
import { nanoid } from 'nanoid';
import { JsonStore } from './store.js';

const seedProducts = [
  { id: 'prod-1', name: 'Pollo a la brasa', description: 'Combo personal', price: 24.9 },
  { id: 'prod-2', name: 'Hamburguesa artesanal', description: 'Carne, queso y papas', price: 18.5 },
  { id: 'prod-3', name: 'Cafe americano', description: '12 oz', price: 7.0 }
];

export function createProductsApp({ dbPath = process.env.DB_PATH || './data/products_db.json' } = {}) {
  const app = express();
  const store = new JsonStore(dbPath, seedProducts);

  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ service: 'products', status: 'ok' });
  });

  app.get('/products', async (_req, res, next) => {
    try {
      res.json(await store.read());
    } catch (error) {
      next(error);
    }
  });

  app.get('/products/:id', async (req, res, next) => {
    try {
      const product = (await store.read()).find((item) => item.id === req.params.id);
      if (!product) return res.status(404).json({ message: 'Producto no encontrado' });
      res.json(product);
    } catch (error) {
      next(error);
    }
  });

  app.post('/products', async (req, res, next) => {
    try {
      const { name, description = '', price } = req.body;
      if (!name || price === undefined || Number(price) < 0) {
        return res.status(400).json({ message: 'Nombre y precio valido son obligatorios' });
      }

      const products = await store.read();
      const product = {
        id: `prod-${nanoid(8)}`,
        name,
        description,
        price: Number(price)
      };
      products.push(product);
      await store.write(products);
      res.status(201).json(product);
    } catch (error) {
      next(error);
    }
  });

  app.put('/products/:id', async (req, res, next) => {
    try {
      const products = await store.read();
      const index = products.findIndex((item) => item.id === req.params.id);
      if (index === -1) return res.status(404).json({ message: 'Producto no encontrado' });

      const nextProduct = {
        ...products[index],
        ...req.body,
        price: req.body.price === undefined ? products[index].price : Number(req.body.price)
      };
      if (!nextProduct.name || Number(nextProduct.price) < 0) {
        return res.status(400).json({ message: 'Producto invalido' });
      }

      products[index] = nextProduct;
      await store.write(products);
      res.json(nextProduct);
    } catch (error) {
      next(error);
    }
  });

  app.use((error, _req, res, _next) => {
    console.error(error);
    res.status(500).json({ message: 'Error interno en catalogo' });
  });

  return app;
}
