# Manual de Integración de Base de Datos SQL (PostgreSQL)
## ControlPyme POS - Sistema de Inventarios, Puntos de Venta y Multi-Sucursal

Este documento contiene la especificación completa del modelo de datos relacional para **ControlPyme POS**, incluyendo soporte para **Múltiples Usuarios**, **Múltiples Sucursales**, **Cargos con Permisos Granulares** y **Multimoneda con Referencia USD**.

---

## 🗄️ Esquema Relacional de Tablas (`DATABASE_SCHEMA.sql`)

### 1. `company_settings` (Configuración de Negocio, País e Impuestos)
Almacena la identidad comercial, moneda oficial, segunda moneda de referencia (USD), impuesto legal (IVA, IGV, RUC/RFC, ITBIS) y zona horaria.

| Columna | Tipo de Dato | Descripción |
| :--- | :--- | :--- |
| `id` | `VARCHAR(50)` | Identificador de configuración ('default') |
| `business_name` | `VARCHAR(150)` | Nombre comercial de la empresa |
| `tax_id_label` | `VARCHAR(30)` | Etiqueta tributaria (RFC, RUC, NIT, NIF) |
| `tax_id_number` | `VARCHAR(50)` | Número o cédula fiscal |
| `country_code` | `VARCHAR(10)` | Código ISO del país (MX, CO, PE, CL, etc.) |
| `primary_currency_code` | `VARCHAR(10)` | Moneda principal (MXN, COP, PEN, CLP) |
| `secondary_currency_code`| `VARCHAR(10)` | Segunda moneda de referencia (USD) |
| `exchange_rate` | `NUMERIC(12,4)`| Tasa de cambio respecto al USD |
| `tax_name` | `VARCHAR(30)` | Nombre del impuesto (IVA, IGV, ITBIS) |
| `tax_rate` | `NUMERIC(5,2)` | Porcentaje de impuesto por ley |

---

### 1B. `company_subscriptions` (Matriz de Suscripciones & Licencias - Super Admin)
Control centralizado de licenciamiento empresarial con 3 niveles: **Gratuito**, **Pro** y **Élite**.

| Columna | Tipo de Dato | Descripción |
| :--- | :--- | :--- |
| `id` | `VARCHAR(50)` | Identificador de suscripción ('default') |
| `plan_id` | `VARCHAR(30)` | Plan activo (`gratuito`, `pro`, `elite`) |
| `plan_name` | `VARCHAR(100)`| Nombre descriptivo del plan asignado |
| `status` | `VARCHAR(20)` | Estado (`active`, `trial`, `expired`) |
| `assigned_by` | `VARCHAR(100)`| Asignado por (`Super Admin`) |
| `max_branches` | `INT` | Límite de sucursales (Gratuito: 1, Pro: 3, Élite: Ilimitado) |
| `max_products` | `INT` | Límite de productos (Gratuito: 50, Pro: 500, Élite: Ilimitado) |
| `max_users` | `INT` | Límite de usuarios (Gratuito: 2, Pro: 10, Élite: Ilimitado) |
| `ai_diagnostics_enabled` | `BOOLEAN` | Diagnósticos e Informes IA habilitados |
| `multi_currency_enabled` | `BOOLEAN` | Multimoneda y tipos de cambio activos |

#### 📊 Resumen de Planes de Licencia:
- **Gratuito ($0 USD/mes)**: 1 Sucursal, 50 Productos SKU, 2 Usuarios, Caja POS Básica.
- **Pro ($29 USD/mes)**: 3 Sucursales, 500 Productos SKU, 10 Usuarios, Diagnósticos IA, Multimoneda USD/Local.
- **Élite ($79 USD/mes)**: Sucursales Ilimitadas, Productos Ilimitados, Usuarios Ilimitados, Diagnósticos IA Avanzados, Respaldo & Sincronización Multi-Sede.

---

### 2. `branches` (Catálogo de Sucursales / Sedes)
Gestión de sedes o puntos de venta físicos de la empresa.

| Columna | Tipo de Dato | Descripción |
| :--- | :--- | :--- |
| `id` | `VARCHAR(50)` | Clave primaria (`branch-main`, `branch-north`, etc.) |
| `code` | `VARCHAR(20)` | Código único de sucursal (ej: `SUC-001`) |
| `name` | `VARCHAR(150)` | Nombre descriptivo de la sucursal |
| `address` | `TEXT` | Dirección física |
| `phone` | `VARCHAR(50)` | Teléfono de contacto directo |
| `is_main` | `BOOLEAN` | Identificador de Casa Matriz |
| `is_active` | `BOOLEAN` | Estado operativo de la sede |

---

### 3. `users` (Usuarios, Cargos y Permisos)
Perfiles operativos con inicio de sesión rápido mediante PIN y matriz de permisos por rol.

| Columna | Tipo de Dato | Descripción |
| :--- | :--- | :--- |
| `id` | `VARCHAR(50)` | Clave primaria (`usr-admin`, `usr-cajero`, etc.) |
| `name` | `VARCHAR(150)` | Nombre completo del usuario |
| `email` | `VARCHAR(150)` | Correo electrónico institucional |
| `role` | `VARCHAR(30)` | Rol (`admin`, `gerente`, `cajero`, `inventario`) |
| `role_name` | `VARCHAR(80)` | Nombre público del cargo |
| `branch_id` | `VARCHAR(50)` | FK a `branches.id` (Sucursal asignada) |
| `pin_code` | `VARCHAR(10)` | PIN de 4 dígitos para cobro rápido POS |
| `permissions` | `JSONB` | Objeto con banderas de permisos granulares |

---

### 4. `products` & `product_branch_stock` (Catálogo & Stock por Sucursal)
El catálogo de artículos mantiene el inventario global y desglosado por cada punto de venta en formato JSONB e híbrido relacional.

| Columna | Tipo de Dato | Descripción |
| :--- | :--- | :--- |
| `id` | `VARCHAR(50)` | Clave primaria (`prod-xxx`) |
| `sku` | `VARCHAR(50)` | Código de barras / SKU único |
| `name` | `VARCHAR(150)` | Nombre del producto |
| `cost_price` | `NUMERIC(12,2)`| Precio de costo |
| `selling_price`| `NUMERIC(12,2)`| Precio de venta al público |
| `current_stock`| `NUMERIC(12,2)`| Stock acumulado total |
| `min_stock` | `NUMERIC(12,2)`| Umbral de reabastecimiento |
| `branch_stock` | `JSONB` | Mapa de stock por sucursal (`{"branch-main": 15}`) |

---

### 5. `stock_movements` (Historial de Entradas, Salidas y Transferencias)
Registro contable de cada movimiento de inventario atribuido a una sucursal y usuario.

| Columna | Tipo de Dato | Descripción |
| :--- | :--- | :--- |
| `id` | `VARCHAR(50)` | Clave primaria (`mov-xxx`) |
| `product_id` | `VARCHAR(50)` | FK a `products.id` |
| `type` | `VARCHAR(30)` | Tipo de operación (`in_purchase`, `out_sale`, etc.) |
| `direction` | `VARCHAR(10)` | Dirección (`in` o `out`) |
| `quantity` | `NUMERIC(12,2)`| Cantidad transferida |
| `branch_id` | `VARCHAR(50)` | FK a `branches.id` |
| `user_id` | `VARCHAR(50)` | FK a `users.id` (Usuario que ejecutó) |

---

### 6. `sales` & `sale_items` (Ventas y Comprobantes POS)
Registro de tickets emitidos desde la terminal POS con atribución a caja, sucursal y cajero.

| Columna | Tipo de Dato | Descripción |
| :--- | :--- | :--- |
| `id` | `VARCHAR(50)` | Clave primaria del ticket (`pos-xxx`) |
| `receipt_number`| `VARCHAR(50)` | Folio del ticket |
| `branch_id` | `VARCHAR(50)` | FK a `branches.id` |
| `user_id` | `VARCHAR(50)` | FK a `users.id` (Cajero emisor) |
| `subtotal` | `NUMERIC(12,2)`| Subtotal sin impuestos |
| `tax_amount` | `NUMERIC(12,2)`| Monto de impuestos calculados |
| `total_amount` | `NUMERIC(12,2)`| Total cobrado en moneda local |
| `payment_method`|`VARCHAR(20)`| Método (`efectivo`, `tarjeta`, `transferencia`) |

---

## 🚀 Instrucciones para la Ejecución del Script SQL

1. Ejecute el archivo `/DATABASE_SCHEMA.sql` en su servidor de PostgreSQL o Cloud SQL.
2. La base de datos incluirá automáticamente:
   - Configuración regional inicial con soporte USD y sucursal Matriz.
   - 3 Sucursales configuradas de demostración (`Sucursal Centro`, `Sucursal Plaza Norte`, `Sucursal Comercial Sur`).
   - 4 Perfiles de usuario listos con PINs para cambio rápido (`1234`, `2345`, `0000`, `4321`).
   - Vistas precalculadas `vw_low_stock_alerts` y `vw_daily_summary`.
