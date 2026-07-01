# Documento Tecnico - FastDelivery Peru

## 1. Arquitectura propuesta

La solucion implementa un MVP Cloud Native para gestion de pedidos de delivery. La arquitectura separa responsabilidades en un frontend React, un API Gateway y tres microservicios independientes construidos con Node.js y Express.

El frontend consume solamente el gateway mediante rutas `/api`. El gateway enruta las solicitudes hacia Catalogo, Inventario y Pedidos. El servicio de Pedidos tambien se comunica con Catalogo para validar el producto y con Inventario para reservar stock antes de crear una orden.

Cada microservicio mantiene su propia persistencia:

- `products_db`: productos registrados y precios.
- `inventory_db`: existencias, reservas y stock disponible.
- `orders_db`: pedidos, totales y estados.

Esta separacion permite evolucionar, desplegar y escalar servicios especificos sin detener toda la plataforma.

## 2. Patrones Cloud Native utilizados

- Microservicios: Catalogo, Inventario y Pedidos se ejecutan como procesos independientes.
- API Gateway: centraliza el acceso externo y evita que el frontend conozca direcciones internas.
- Database per Service: cada servicio tiene su propia base de datos y volumen de persistencia.
- REST APIs: la comunicacion entre componentes usa endpoints HTTP.
- Contenedores Docker: cada servicio tiene su propio `Dockerfile`.
- Configuracion por variables de entorno: URLs internas, puertos y rutas de base de datos se inyectan desde Compose o Kubernetes.

## 3. Estrategia DevOps

El repositorio incluye un workflow de GitHub Actions en `.github/workflows/ci-cd.yml`. El pipeline contempla:

1. Build: instala dependencias y compila el frontend.
2. Test: ejecuta pruebas unitarias de microservicios.
3. Docker Build: construye imagenes para frontend, gateway y microservicios.
4. Docker Push: publica imagenes en GitHub Container Registry.
5. Deployment: deja definido el punto donde se aplicarian manifiestos Kubernetes o una estrategia GitOps.

Para ejecucion local se usa:

```bash
docker compose up --build
```

La aplicacion queda disponible en `http://localhost:8080`.

## 4. Diseno Kubernetes

El archivo `k8s/fastdelivery.yml` define una estrategia conceptual de despliegue con:

- Deployment por servicio para gestionar replicas y recuperacion.
- Service por componente para descubrimiento interno y balanceo de carga.
- Ingress para exponer la plataforma desde un dominio.
- HorizontalPodAutoscaler para escalar el servicio de Pedidos cuando aumente el uso de CPU.

El escalamiento automatico se activa con HPA, aumentando replicas ante mayor carga. La recuperacion ante fallos la gestiona Kubernetes reiniciando pods y reemplazando replicas no saludables. El balanceo de carga se consigue mediante los objetos Service, que distribuyen trafico entre pods disponibles.

## 5. Demostracion funcional

El MVP permite demostrar:

- Registro y listado de productos.
- Actualizacion de inventario.
- Creacion de pedidos.
- Comunicacion entre Pedidos, Catalogo e Inventario.
- Ejecucion completa con Docker Compose.
