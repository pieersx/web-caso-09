import express from 'express';
import cors from 'cors';
import { createProxyMiddleware } from 'http-proxy-middleware';

const app = express();
const port = process.env.PORT || 3000;

const productsUrl = process.env.PRODUCTS_URL || 'http://localhost:3001';
const inventoryUrl = process.env.INVENTORY_URL || 'http://localhost:3002';
const ordersUrl = process.env.ORDERS_URL || 'http://localhost:3003';

app.use(cors());

app.get('/health', (_req, res) => {
  res.json({ service: 'api-gateway', status: 'ok' });
});

app.use('/api/products', createProxyMiddleware({
  target: productsUrl,
  changeOrigin: true,
  pathRewrite: (_path, req) => req.originalUrl.replace(/^\/api/, '')
}));

app.use('/api/inventory', createProxyMiddleware({
  target: inventoryUrl,
  changeOrigin: true,
  pathRewrite: (_path, req) => req.originalUrl.replace(/^\/api/, '')
}));

app.use('/api/orders', createProxyMiddleware({
  target: ordersUrl,
  changeOrigin: true,
  pathRewrite: (_path, req) => req.originalUrl.replace(/^\/api/, '')
}));

app.listen(port, () => {
  console.log(`API Gateway listening on ${port}`);
});
