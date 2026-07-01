import { useEffect, useMemo, useState } from 'react';
import { Boxes, ClipboardList, LayoutDashboard, PackagePlus, RefreshCw, Save, ShoppingCart } from 'lucide-react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const API_BASE = import.meta.env.VITE_API_BASE || '/api';
const statuses = ['Pendiente', 'Confirmado', 'Entregado', 'Cancelado'];

async function api(path, options) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'content-type': 'application/json' },
    ...options
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || 'Error de comunicacion');
  return body;
}

function Stat({ label, value, icon: Icon }) {
  return (
    <article className="stat">
      <Icon size={22} />
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </article>
  );
}

function App() {
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState('');
  const [productForm, setProductForm] = useState({ name: '', description: '', price: '' });
  const [stockForm, setStockForm] = useState({ productId: 'prod-1', stock: '' });
  const [orderForm, setOrderForm] = useState({ customerName: '', address: '', productId: 'prod-1', quantity: 1 });

  const loadAll = async () => {
    const [nextProducts, nextInventory, nextOrders] = await Promise.all([
      api('/products'),
      api('/inventory'),
      api('/orders')
    ]);
    setProducts(nextProducts);
    setInventory(nextInventory);
    setOrders(nextOrders);
    if (nextProducts[0]) {
      setStockForm((current) => ({ ...current, productId: current.productId || nextProducts[0].id }));
      setOrderForm((current) => ({ ...current, productId: current.productId || nextProducts[0].id }));
    }
  };

  useEffect(() => {
    loadAll().catch((error) => setMessage(error.message));
  }, []);

  const metrics = useMemo(() => {
    const available = inventory.reduce((sum, item) => sum + Math.max(item.stock - item.reserved, 0), 0);
    const revenue = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
    return { available, revenue: revenue.toFixed(2) };
  }, [inventory, orders]);

  const saveProduct = async (event) => {
    event.preventDefault();
    await api('/products', { method: 'POST', body: JSON.stringify(productForm) });
    setProductForm({ name: '', description: '', price: '' });
    setMessage('Producto registrado');
    await loadAll();
  };

  const updateStock = async (event) => {
    event.preventDefault();
    await api(`/inventory/${stockForm.productId}`, {
      method: 'PUT',
      body: JSON.stringify({ stock: Number(stockForm.stock) })
    });
    setStockForm((current) => ({ ...current, stock: '' }));
    setMessage('Inventario actualizado');
    await loadAll();
  };

  const createOrder = async (event) => {
    event.preventDefault();
    await api('/orders', { method: 'POST', body: JSON.stringify(orderForm) });
    setOrderForm((current) => ({ ...current, customerName: '', address: '', quantity: 1 }));
    setMessage('Pedido creado y stock reservado');
    await loadAll();
  };

  const updateOrderStatus = async (id, status) => {
    await api(`/orders/${id}`, { method: 'PUT', body: JSON.stringify({ status }) });
    setMessage('Estado de pedido actualizado');
    await loadAll();
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p>FastDelivery Peru</p>
          <h1>Plataforma Cloud Native de Pedidos</h1>
        </div>
        <button className="icon-button" title="Actualizar datos" onClick={() => loadAll()}>
          <RefreshCw size={18} />
        </button>
      </header>

      {message && <div className="notice">{message}</div>}

      <section className="stats-grid" aria-label="Dashboard">
        <Stat label="Productos" value={products.length} icon={PackagePlus} />
        <Stat label="Stock disponible" value={metrics.available} icon={Boxes} />
        <Stat label="Pedidos" value={orders.length} icon={ClipboardList} />
        <Stat label="Ventas S/" value={metrics.revenue} icon={LayoutDashboard} />
      </section>

      <section className="work-grid">
        <form className="panel" onSubmit={saveProduct}>
          <h2>Productos</h2>
          <label>Nombre<input value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} required /></label>
          <label>Descripcion<input value={productForm.description} onChange={(event) => setProductForm({ ...productForm, description: event.target.value })} /></label>
          <label>Precio<input type="number" min="0" step="0.01" value={productForm.price} onChange={(event) => setProductForm({ ...productForm, price: event.target.value })} required /></label>
          <button type="submit"><Save size={17} /> Registrar</button>
        </form>

        <form className="panel" onSubmit={updateStock}>
          <h2>Inventario</h2>
          <label>Producto<select value={stockForm.productId} onChange={(event) => setStockForm({ ...stockForm, productId: event.target.value })}>{products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</select></label>
          <label>Stock<input type="number" min="0" value={stockForm.stock} onChange={(event) => setStockForm({ ...stockForm, stock: event.target.value })} required /></label>
          <button type="submit"><Boxes size={17} /> Actualizar</button>
        </form>

        <form className="panel" onSubmit={createOrder}>
          <h2>Pedidos</h2>
          <label>Cliente<input value={orderForm.customerName} onChange={(event) => setOrderForm({ ...orderForm, customerName: event.target.value })} required /></label>
          <label>Direccion<input value={orderForm.address} onChange={(event) => setOrderForm({ ...orderForm, address: event.target.value })} /></label>
          <label>Producto<select value={orderForm.productId} onChange={(event) => setOrderForm({ ...orderForm, productId: event.target.value })}>{products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</select></label>
          <label>Cantidad<input type="number" min="1" value={orderForm.quantity} onChange={(event) => setOrderForm({ ...orderForm, quantity: event.target.value })} required /></label>
          <button type="submit"><ShoppingCart size={17} /> Crear pedido</button>
        </form>
      </section>

      <section className="tables">
        <div>
          <h2>Catalogo</h2>
          <table><tbody>{products.map((product) => <tr key={product.id}><td>{product.name}</td><td>S/ {product.price.toFixed(2)}</td></tr>)}</tbody></table>
        </div>
        <div>
          <h2>Stock</h2>
          <table><tbody>{inventory.map((item) => <tr key={item.productId}><td>{item.productId}</td><td>{item.stock - item.reserved} disponibles</td></tr>)}</tbody></table>
        </div>
        <div>
          <h2>Pedidos recientes</h2>
          <table><tbody>{orders.map((order) => <tr key={order.id}><td>{order.customerName}<span>{order.productName}</span></td><td><select value={order.status} onChange={(event) => updateOrderStatus(order.id, event.target.value)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></td></tr>)}</tbody></table>
        </div>
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
