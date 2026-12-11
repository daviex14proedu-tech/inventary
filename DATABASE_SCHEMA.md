# Documentación de Arquitectura de Base de Datos SQL (Relacional)

Esta documentación describe la estructura relacional para **ControlPyme & POS**, lista para ser implementada en PostgreSQL, MySQL o SQLite.

---

## 📐 Diagrama de Entidades y Relaciones

```
+-------------------+       +--------------------+       +--------------------+
| company_settings  |       |     suppliers      |       |      products      |
+-------------------+       +--------------------+       +--------------------+
| id (PK)           |       | id (PK)            |<------| id (PK)            |
| country_code      |       | name               | (FK)  | sku (UNIQUE)       |
| tax_name (IVA)    |       | contact_person     |       | name               |
| tax_rate (16%)    |       | categories (JSON)  |       | current_stock      |
| exchange_rate     |       +--------------------+       | supplier_id (FK)   |
+-------------------+                                    +--------------------+
                                                                    |
                                            +-----------------------+-----------------------+
                                            | (1:N)                                         | (1:N)
                                            v                                               v
                                 +--------------------+                          +--------------------+
                                 |  stock_movements   |                          |     sale_items     |
                                 +--------------------+                          +--------------------+
                                 | id (PK)            |                          | id (PK)            |
                                 | product_id (FK)    |                          | sale_id (FK)       |
                                 | type (in/out)      |                          | product_id (FK)    |
                                 | quantity           |                          | quantity           |
                                 | total_value        |                          | subtotal           |
                                 +--------------------+                          +--------------------+
                                                                                            |
                                                                                    (N:1)   |
                                                                                            v
                                                                                 +--------------------+
                                                                                 |       sales        |
                                                                                 +--------------------+
                                                                                 | id (PK)            |
                                                                                 | receipt_number     |
                                                                                 | total_amount       |
                                                                                 | tax_amount         |
                                                                                 +--------------------+
```

---

## 🗄️ Mapeo de Tablas a Interfaces TypeScript Frontend

### 1. Tabla `company_settings` ➔ Interface `CompanySettings`
Guarda la configuración regional del país, impuestos y multimoneda (USD).

| Columna en SQL | Tipo de Dato | Equivalente en Frontend (`CompanySettings`) | Descripción |
|---|---|---|---|
| `id` | `VARCHAR(50)` | `id` | Llave primaria (`default`). |
| `business_name` | `VARCHAR(150)` | `businessName` | Nombre comercial de la pyme. |
| `tax_id_label` | `VARCHAR(30)` | `taxIdLabel` | Nomenclatura fiscal (`RFC`, `RUC`, `NIT`, `RUT`). |
| `tax_id_number` | `VARCHAR(50)` | `taxIdNumber` | Número de identificación tributaria. |
| `country_code` | `VARCHAR(10)` | `countryCode` | Código ISO del país (`MX`, `CO`, `PE`, `ES`, `US`). |
| `country_name` | `VARCHAR(100)` | `countryName` | Nombre oficial del país. |
| `timezone` | `VARCHAR(100)` | `timezone` | Zona horaria (`America/Mexico_City`). |
| `language` | `VARCHAR(20)` | `language` | Código de idioma regional (`es-MX`). |
| `primary_currency_code` | `VARCHAR(10)` | `primaryCurrency.code` | Moneda local (`MXN`, `COP`, `PEN`, `EUR`). |
| `primary_currency_symbol`| `VARCHAR(10)` | `primaryCurrency.symbol` | Símbolo de moneda (`$`, `S/`, `€`). |
| `enable_secondary_currency`| `BOOLEAN` | `enableSecondaryCurrency` | `true` para activar multimoneda. |
| `secondary_currency_code`| `VARCHAR(10)` | `secondaryCurrency.code` | Segunda moneda (por defecto `USD`). |
| `exchange_rate` | `NUMERIC(12,4)`| `exchangeRate` | Tasa de cambio: $1 USD = X Moneda Local. |
| `tax_name` | `VARCHAR(30)` | `taxName` | Nombre del impuesto (`IVA`, `IGV`, `VAT`). |
| `tax_rate` | `NUMERIC(5,2)` | `taxRate` | Porcentaje de impuesto (`16.00`, `18.00`, `19.00`). |

---

### 1B. Tabla `company_subscriptions` ➔ Interface `CompanySubscription` (Super Admin)
Administra los planes de licencia (Gratuito, Pro y Élite) y límites operativos por empresa.

| Columna en SQL | Tipo de Dato | Equivalente Frontend (`CompanySubscription`) | Descripción |
|---|---|---|---|
| `id` | `VARCHAR(50)` | `id` | Llave primaria (`default`). |
| `plan_id` | `VARCHAR(30)` | `planId` | Nivel de suscripción (`gratuito`, `pro`, `elite`). |
| `plan_name` | `VARCHAR(100)`| `planName` | Nombre público del plan asignado. |
| `status` | `VARCHAR(20)` | `status` | Estado operativo (`active`, `trial`, `expired`). |
| `assigned_at` | `TIMESTAMP` | `assignedAt` | Fecha de asignación por Super Admin. |
| `expires_at` | `TIMESTAMP` | `expiresAt` | Fecha de renovación o vencimiento. |
| `max_branches` | `INT` | `maxBranches` | Límite máximo de sucursales (1, 3, 999). |
| `max_products` | `INT` | `maxProducts` | Límite máximo de productos SKU (50, 500, 999999). |
| `max_users` | `INT` | `maxUsers` | Límite máximo de usuarios (2, 10, 999). |
| `ai_diagnostics_enabled` | `BOOLEAN` | `aiDiagnostics` | Acceso a resúmenes e informes inteligentes IA. |
| `multi_currency_enabled` | `BOOLEAN` | `multiCurrency` | Habilitación de multimoneda y conversión USD. |

---

### 1C. Matriz Granular de Permisos y Vistas por Usuario (`users.permissions` JSONB)
Configuración granular e interactiva por usuario/cargo con 9 banderas de permisos:

1. **`canUsePOS`**: Terminal Punto de Venta (Caja cobro).
2. **`canManageProducts`**: Catálogo e Inventario de Productos.
3. **`canCreateMovements`**: Entradas, Salidas y Traslados de Mercancía.
4. **`canViewReports`**: Reportes Diarios y Diagnósticos IA.
5. **`canManageSuppliers`**: Directorio de Proveedores.
6. **`canManageSettings`**: Ajustes de País e Impuestos.
7. **`canManageUsers`**: Gestión de Usuarios, Cargos y Permisos.
8. **`canManageBranches`**: Administración de Sucursales.
9. **`canViewFinancials`**: Precios de Costo y Márgenes Financieros.

---

### 2. Tabla `products` ➔ Interface `Product`

| Columna | Tipo SQL | Restricción | Mapeo TypeScript |
|---|---|---|---|
| `id` | `VARCHAR(50)` | `PRIMARY KEY` | `id: string` |
| `sku` | `VARCHAR(50)` | `UNIQUE NOT NULL` | `sku: string` |
| `name` | `VARCHAR(150)` | `NOT NULL` | `name: string` |
| `category` | `VARCHAR(80)` | `NOT NULL` | `category: string` |
| `unit` | `VARCHAR(30)` | `NOT NULL` | `unit: UnitType` |
| `cost_price` | `NUMERIC(12,2)`| `NOT NULL` | `costPrice: number` |
| `selling_price`| `NUMERIC(12,2)`| `NOT NULL` | `sellingPrice: number` |
| `current_stock`| `NUMERIC(12,2)`| `NOT NULL` | `currentStock: number` |
| `min_stock` | `NUMERIC(12,2)`| `NOT NULL` | `minStock: number` |
| `supplier_id` | `VARCHAR(50)` | `FK -> suppliers.id`| `supplierId?: string` |

---

## ⚡ Disparadores Automáticos (Triggers SQL)

### Actualización Automática de Stock en Entradas/Salidas
El siguiente trigger actualiza automáticamente la columna `current_stock` en la tabla `products` cada vez que se registra una fila en `stock_movements`:

```sql
CREATE OR REPLACE FUNCTION fn_sync_product_stock()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.direction = 'in' THEN
        UPDATE products 
        SET current_stock = current_stock + NEW.quantity,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = NEW.product_id;
    ELSIF NEW.direction = 'out' THEN
        UPDATE products 
        SET current_stock = GREATEST(0, current_stock - NEW.quantity),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = NEW.product_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_stock
AFTER INSERT ON stock_movements
FOR EACH ROW
EXECUTE FUNCTION fn_sync_product_stock();
```

---

## 🚀 Archivo SQL Completo de Instalación

El archivo ejecutable DDL con tablas, índices, llaves foráneas y vistas se encuentra en el archivo raíz:
`/DATABASE_SCHEMA.sql`
