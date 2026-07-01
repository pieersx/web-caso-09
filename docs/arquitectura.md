# Diagrama de Arquitectura Cloud Native

```mermaid
flowchart LR
  user[Usuario web] --> frontend[Frontend React]
  frontend --> gateway[API Gateway Express]

  gateway --> products[Microservicio Catalogo]
  gateway --> inventory[Microservicio Inventario]
  gateway --> orders[Microservicio Pedidos]

  orders --> products
  orders --> inventory

  products --> productsDb[(products_db)]
  inventory --> inventoryDb[(inventory_db)]
  orders --> ordersDb[(orders_db)]

  subgraph Docker Compose
    frontend
    gateway
    products
    inventory
    orders
    productsDb
    inventoryDb
    ordersDb
  end
```

## Componentes

- Frontend: aplicacion React para dashboard, productos, inventario y pedidos.
- API Gateway: centraliza `/api/products`, `/api/inventory` y `/api/orders`.
- Catalogo: registra, lista, consulta y actualiza productos.
- Inventario: registra stock, consulta disponibilidad y actualiza existencias.
- Pedidos: crea pedidos, consulta pedidos y cambia estados.
- Bases de datos: cada servicio usa su propio archivo de datos persistido en un volumen Docker independiente.
