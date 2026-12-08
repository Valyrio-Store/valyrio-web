# Valyrio Web

Tienda en línea de **Valyrio Plus** (lentes, joyería de plata 925, relojes y perfumes) hecha con React 18 + Vite 6, con portal de administración.

## Correr el proyecto

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # build de producción en dist/
npm run preview    # sirve el build
```

Sin `.env` la app corre **con datos mock y sin autenticación**. Copia `.env.example` a `.env` para cambiarlo:

| Variable | Default | Qué hace |
|---|---|---|
| `VITE_USE_MOCK` | `true` | `false` = consumir la API real (`valyrio-api`) |
| `VITE_AUTH_ENABLED` | `false` | `true` = reactivar guards de sesión y rol |
| `VITE_API_URL` | — | URL base de la API real |

## Rutas

| Ruta | Página |
|---|---|
| `/` | Inicio |
| `/shop`, `/shop/:category` | Catálogo con filtros en la URL (`?q=`, `?size=`, `?available=1`, `?sort=`) |
| `/product/:id` | Detalle de producto |
| `/cart`, `/checkout` | Carrito y checkout (simulado en modo mock) |
| `/account` | Pedidos y datos del cliente |
| `/about` | Marca, proceso y FAQ de envíos |
| `/login`, `/register`, `/forgot-password`, `/reset-password/:token` | Autenticación |
| `/admin` | Portal de administración (`/admin/orders`, `/admin/custom-orders`, `/admin/products`, `/admin/users`, `/admin/settings`) |

Las URLs anteriores en español (`/tienda`, `/producto/:id`, `/carrito`, `/cuenta`, `/nosotros`, `/registro`, `/recuperar`, `/admin/ordenes`…) y las de la primera versión (`/home`, `/products`, `/details/:id`, `/Perfil`, `/acercaDe`) redirigen a las actuales, traduciendo también los filtros de la URL. La lista está en `src/router/legacy-routes.js`.

## Estructura

```
src/                     Archivos y carpetas en kebab-case, en inglés
  config/app.js          Flags (mock/auth) y datos de marca (nombre, envío gratis, redes…)
  api/
    *.js                 Fachadas: lo único que importan los componentes
    http/*.js            Implementación real con axios/fetch (código original)
    mock/*.js            Implementación mock con la misma forma de respuesta que valyrio-api
    mock/db.js           Base de datos en memoria (productos, usuarios, órdenes, facturas)
  auth/                  Contexto, provider y reducer de sesión
  hooks/                 Hooks compartidos (use-scroll-manager)
  lib/                   Utilidades compartidas (color-mode)
  store/                 Tienda pública (rediseño)
    styles/              Design tokens + estilos base
    components/ui        button, icon, field, badge, size-picker, quantity-stepper, skeleton, reveal…
    components/layout    header, footer, cart-drawer, mobile-menu, search-dialog
    components/product   product-card, product-grid, cart-line, order-summary
    context/cart-context Estado del carrito (vía api/cart)
    hooks/               use-async, use-catalog, use-dialog, use-in-view, use-document-title
    pages/               Una página por ruta (cargadas con React.lazy)
  admin/                 Portal de administración (layout, páginas, componentes)
  router/app-router.jsx  Rutas, lazy loading y redirecciones
```

## Reconectar la API

1. `VITE_USE_MOCK=false` y `VITE_API_URL=...` en `.env`.
2. Los mocks del carrito/órdenes tienen dos funciones extra (`clearCarrito`, `createOrden`). En la API real el pedido se crea en el flujo de PayPal (`routes/payments/checkout.route`), así que el checkout necesitará conectarse a ese flujo.
3. El catálogo mock tiene campos que la API todavía no tiene: `categoria` (`lentes`, `joyeria`, `relojes`, `perfumes`), `slug`, `destacado`, `etiqueta`. Conviene agregarlos al modelo `PRODUCTOS`. Las variantes (medida de anillo, tipo de mica, ml) se guardan en `tallas`; su nombre por categoría está en `store/lib/format.js` (`CATEGORY_META`).

## Notas

- Las imágenes de producto (`src/assets/store/products/*.webp`) son las fotos de las publicaciones de @valyrio_plus, recortadas a 4:5 y en WebP. Para agregar un producto: pon su foto ahí y referénciala con `photo("nombre-archivo")` en `api/mock/db.js`. Nombres, precios y stock del mock son de ejemplo.
- El emblema (escudo con corona y V) está en `store/components/layout/logo.jsx` como SVG inline y el favicon en `public/favicon.svg`.
- Paleta: negro `#0b0a09` + dorado `#d4ad57` (decorativo) / `#7d5c17` (texto sobre claro, contraste AA), sobre marfil. Tipografías: Playfair Display (títulos) e Inter (texto).
- Contacto (WhatsApp, Instagram, tienda en Altamira) en `src/config/app.js`. Precios, horarios, costos de envío, cambios y bancos son de ejemplo: ajústalos a los reales.
- Login en modo mock: cualquier contraseña sirve; un correo que contenga "admin" entra como administrador.
