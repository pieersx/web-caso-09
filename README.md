# FastDelivery Cloud Native - Caso Practico 9

MVP de una plataforma de delivery basada en microservicios, API Gateway, Database per Service, Docker, CI/CD y diseno Kubernetes.

## Servicios

| Componente | Puerto local | Responsabilidad |
| --- | ---: | --- |
| Frontend React | 8080 | Dashboard, productos, inventario y pedidos |
| API Gateway | 3000 | Entrada central `/api/*` |
| Catalogo | 3001 | `GET/POST/PUT /products` |
| Inventario | 3002 | `GET/PUT /inventory` |
| Pedidos | 3003 | `POST/GET/PUT /orders` |

## Ejecucion con Docker

```bash
docker compose up --build
```

Abrir `http://localhost:8080`.

## Ejecucion local para desarrollo

```bash
npm install
npm run start:products
npm run start:inventory
npm run start:orders
npm run start:gateway
npm run start:frontend
```

El frontend de desarrollo se abre en `http://localhost:5173` y proxy a `http://localhost:3000`.

## Endpoints principales

Catalogo:

- `GET /products`
- `GET /products/{id}`
- `POST /products`
- `PUT /products/{id}`

Inventario:

- `GET /inventory`
- `GET /inventory/{productId}`
- `PUT /inventory/{productId}`

Pedidos:

- `POST /orders`
- `GET /orders`
- `PUT /orders/{id}`

Gateway:

- `/api/products`
- `/api/inventory`
- `/api/orders`

## Entregables

- Diagrama: `docs/arquitectura.md`
- Documento tecnico: `docs/documento-tecnico.md`
- Docker Compose: `docker-compose.yml`
- CI/CD: `.github/workflows/ci-cd.yml`
- Kubernetes conceptual: `k8s/fastdelivery.yml`
