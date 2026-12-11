-- =====================================================================
-- CONTROL PYME & POS - ESTRUCTURA DE BASE DE DATOS SQL (PostgreSQL / ANSI SQL)
-- MULTI-USUARIO, MULTI-SUCURSAL Y MULTI-CARGO
-- =====================================================================
-- Este script DDL crea todas las tablas, llaves foráneas, índices, disparadores (triggers)
-- y vistas necesarias para conectar el frontend con una base de datos relacional.

-- 1. EXTENSIONES
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABLA: CONFIGURACIÓN DE LA EMPRESA & PAÍS (company_settings)
CREATE TABLE IF NOT EXISTS company_settings (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'default',
    business_name VARCHAR(150) NOT NULL DEFAULT 'Abarrotes & Comercial San José',
    tax_id_label VARCHAR(30) NOT NULL DEFAULT 'RFC',
    tax_id_number VARCHAR(50) NOT NULL DEFAULT 'XAXX010101000',
    country_code VARCHAR(10) NOT NULL DEFAULT 'MX',
    country_name VARCHAR(100) NOT NULL DEFAULT 'México',
    flag_emoji VARCHAR(10) NOT NULL DEFAULT '🇲🇽',
    timezone VARCHAR(100) NOT NULL DEFAULT 'America/Mexico_City',
    language VARCHAR(20) NOT NULL DEFAULT 'es-MX',
    
    -- Moneda Principal
    primary_currency_code VARCHAR(10) NOT NULL DEFAULT 'MXN',
    primary_currency_symbol VARCHAR(10) NOT NULL DEFAULT '$',
    primary_currency_decimals INT NOT NULL DEFAULT 2,
    
    -- Segunda Moneda (Multimoneda)
    enable_secondary_currency BOOLEAN NOT NULL DEFAULT TRUE,
    secondary_currency_code VARCHAR(10) NOT NULL DEFAULT 'USD',
    secondary_currency_symbol VARCHAR(10) NOT NULL DEFAULT '$',
    secondary_currency_decimals INT NOT NULL DEFAULT 2,
    exchange_rate NUMERIC(12, 4) NOT NULL DEFAULT 20.0000, -- 1 USD = X Moneda Principal
    
    -- Impuestos de Ley
    tax_name VARCHAR(30) NOT NULL DEFAULT 'IVA',
    tax_rate NUMERIC(5, 2) NOT NULL DEFAULT 16.00,
    
    address TEXT,
    phone VARCHAR(50),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2B. TABLA: PLANES Y SUSCRIPCIONES EMPRESARIALES (company_subscriptions) - SUPER ADMIN
CREATE TABLE IF NOT EXISTS company_subscriptions (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'default',
    plan_id VARCHAR(30) NOT NULL CHECK (plan_id IN ('gratuito', 'pro', 'elite')) DEFAULT 'elite',
    plan_name VARCHAR(100) NOT NULL DEFAULT 'Plan Élite (Corporativo Enterprise)',
    status VARCHAR(20) NOT NULL CHECK (status IN ('active', 'trial', 'expired')) DEFAULT 'active',
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (CURRENT_TIMESTAMP + INTERVAL '2 years'),
    assigned_by VARCHAR(100) DEFAULT 'Super Admin',
    max_branches INT NOT NULL DEFAULT 999,
    max_products INT NOT NULL DEFAULT 999999,
    max_users INT NOT NULL DEFAULT 999,
    ai_diagnostics_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    multi_currency_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    notes TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. TABLA: SUCURSALES / SEDES (branches)
CREATE TABLE IF NOT EXISTS branches (
    id VARCHAR(50) PRIMARY KEY DEFAULT concat('branch-', uuid_generate_v4()),
    code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    address TEXT,
    phone VARCHAR(50),
    is_main BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. TABLA: USUARIOS, CARGOS Y PERMISOS (users)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY DEFAULT concat('usr-', uuid_generate_v4()),
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    role VARCHAR(30) NOT NULL CHECK (role IN ('admin', 'gerente', 'cajero', 'inventario')),
    role_name VARCHAR(80) NOT NULL,
    branch_id VARCHAR(50) REFERENCES branches(id) ON DELETE SET NULL,
    branch_name VARCHAR(150),
    pin_code VARCHAR(10) NOT NULL DEFAULT '1234',
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    permissions JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. TABLA: PROVEEDORES (suppliers)
CREATE TABLE IF NOT EXISTS suppliers (
    id VARCHAR(50) PRIMARY KEY DEFAULT concat('sup-', uuid_generate_v4()),
    name VARCHAR(150) NOT NULL,
    contact_person VARCHAR(100),
    email VARCHAR(100),
    phone VARCHAR(50),
    categories JSONB DEFAULT '[]'::jsonb,
    lead_time_days INT DEFAULT 3,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. TABLA: CATÁLOGO DE PRODUCTOS (products)
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(50) PRIMARY KEY DEFAULT concat('prod-', uuid_generate_v4()),
    sku VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(80) NOT NULL,
    unit VARCHAR(30) NOT NULL DEFAULT 'unidades',
    cost_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    selling_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    current_stock NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    min_stock NUMERIC(12, 2) NOT NULL DEFAULT 5.00,
    branch_stock JSONB DEFAULT '{}'::jsonb, -- Ej: {"branch-main": 15, "branch-north": 10}
    location VARCHAR(100),
    supplier_id VARCHAR(50) REFERENCES suppliers(id) ON DELETE SET NULL,
    supplier_name VARCHAR(150),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. TABLA DETALLE: STOCK POR SUCURSAL (product_branch_stock)
CREATE TABLE IF NOT EXISTS product_branch_stock (
    product_id VARCHAR(50) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    branch_id VARCHAR(50) NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
    stock NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    PRIMARY KEY (product_id, branch_id)
);

-- 8. TABLA: MOVIMIENTOS DE INVENTARIO (stock_movements)
CREATE TABLE IF NOT EXISTS stock_movements (
    id VARCHAR(50) PRIMARY KEY DEFAULT concat('mov-', uuid_generate_v4()),
    product_id VARCHAR(50) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    product_name VARCHAR(150) NOT NULL,
    product_sku VARCHAR(50) NOT NULL,
    type VARCHAR(30) NOT NULL, -- in_purchase, out_sale, out_waste, out_transfer, return, adjustment
    direction VARCHAR(10) NOT NULL CHECK (direction IN ('in', 'out')),
    quantity NUMERIC(12, 2) NOT NULL,
    unit_cost NUMERIC(12, 2) NOT NULL,
    unit_price NUMERIC(12, 2) NOT NULL,
    total_value NUMERIC(12, 2) NOT NULL,
    reference_number VARCHAR(100) NOT NULL,
    branch_id VARCHAR(50) REFERENCES branches(id) ON DELETE SET NULL,
    branch_name VARCHAR(150),
    user_id VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL,
    user_name VARCHAR(150),
    notes TEXT,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. TABLA: VENTAS Y COMPROBANTES DE TICKET (sales)
CREATE TABLE IF NOT EXISTS sales (
    id VARCHAR(50) PRIMARY KEY DEFAULT concat('pos-', uuid_generate_v4()),
    receipt_number VARCHAR(50) UNIQUE NOT NULL,
    branch_id VARCHAR(50) REFERENCES branches(id) ON DELETE SET NULL,
    branch_name VARCHAR(150),
    user_id VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL,
    user_name VARCHAR(150),
    subtotal NUMERIC(12, 2) NOT NULL,
    discount NUMERIC(12, 2) DEFAULT 0.00,
    tax_amount NUMERIC(12, 2) DEFAULT 0.00,
    tax_rate NUMERIC(5, 2) DEFAULT 0.00,
    tax_name VARCHAR(30) DEFAULT 'IVA',
    total_amount NUMERIC(12, 2) NOT NULL,
    payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('efectivo', 'tarjeta', 'transferencia')),
    amount_paid NUMERIC(12, 2) NOT NULL,
    change_due NUMERIC(12, 2) DEFAULT 0.00,
    customer_name VARCHAR(150),
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. TABLA: DETALLE DE ITEMS DE VENTA (sale_items)
CREATE TABLE IF NOT EXISTS sale_items (
    id VARCHAR(50) PRIMARY KEY DEFAULT concat('item-', uuid_generate_v4()),
    sale_id VARCHAR(50) NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
    product_id VARCHAR(50) REFERENCES products(id) ON DELETE SET NULL,
    product_name VARCHAR(150) NOT NULL,
    sku VARCHAR(50) NOT NULL,
    unit_price NUMERIC(12, 2) NOT NULL,
    quantity NUMERIC(12, 2) NOT NULL,
    subtotal NUMERIC(12, 2) NOT NULL
);

-- =====================================================================
-- ÍNDICES PARA ALTA VELOCIDAD Y BÚSQUEDA
-- =====================================================================
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_movements_product ON stock_movements(product_id);
CREATE INDEX IF NOT EXISTS idx_movements_branch ON stock_movements(branch_id);
CREATE INDEX IF NOT EXISTS idx_movements_user ON stock_movements(user_id);
CREATE INDEX IF NOT EXISTS idx_movements_date ON stock_movements(date);
CREATE INDEX IF NOT EXISTS idx_sales_date ON sales(date);
CREATE INDEX IF NOT EXISTS idx_sales_branch ON sales(branch_id);
CREATE INDEX IF NOT EXISTS idx_sales_user ON sales(user_id);
CREATE INDEX IF NOT EXISTS idx_sales_receipt ON sales(receipt_number);

-- =====================================================================
-- VISTAS DE REPORTES E INTELIGENCIA
-- =====================================================================

-- Vista: Alertas de Stock Bajo por Producto
CREATE OR REPLACE VIEW vw_low_stock_alerts AS
SELECT 
    id, sku, name, category, unit, current_stock, min_stock, supplier_name,
    (min_stock - current_stock) AS stock_deficit
FROM products
WHERE current_stock <= min_stock
ORDER BY current_stock ASC;

-- Vista: Resumen Diario de Caja y Ventas con Filtro por Sucursal
CREATE OR REPLACE VIEW vw_daily_summary AS
SELECT 
    date,
    branch_id,
    branch_name,
    COUNT(id) AS total_sales_count,
    SUM(subtotal) AS gross_subtotal,
    SUM(discount) AS total_discounts,
    SUM(tax_amount) AS total_taxes,
    SUM(total_amount) AS net_revenue
FROM sales
GROUP BY date, branch_id, branch_name
ORDER BY date DESC;

-- =====================================================================
-- DATOS INICIALES (SEED DATA)
-- =====================================================================

-- Configuración por defecto
INSERT INTO company_settings (
    id, business_name, tax_id_label, tax_id_number, country_code, country_name,
    flag_emoji, timezone, language, primary_currency_code, primary_currency_symbol,
    enable_secondary_currency, secondary_currency_code, secondary_currency_symbol,
    exchange_rate, tax_name, tax_rate
) VALUES (
    'default', 'Abarrotes & Comercial San José', 'RFC', 'XAXX010101000', 'MX', 'México',
    '🇲🇽', 'America/Mexico_City', 'es-MX', 'MXN', '$',
    TRUE, 'USD', '$', 20.0000, 'IVA', 16.00
) ON CONFLICT (id) DO NOTHING;

-- Suscripción por defecto (Super Admin: daviex14@gmail.com)
INSERT INTO company_subscriptions (
    id, plan_id, plan_name, status, assigned_by, max_branches, max_products, max_users, ai_diagnostics_enabled, multi_currency_enabled, notes
) VALUES (
    'default', 'elite', 'Plan Élite (Corporativo Enterprise)', 'active', 'Daviex Super Admin (daviex14@gmail.com)', 999, 999999, 999, TRUE, TRUE, 'Licencia corporativa gestionada por Daviex Super Admin (daviex14@gmail.com)'
) ON CONFLICT (id) DO NOTHING;

-- Sucursales de Ejemplo
INSERT INTO branches (id, code, name, address, phone, is_main, is_active) VALUES
('branch-main', 'SUC-001', 'Sucursal Centro (Matriz)', 'Av. Juárez #450, Centro Histórico', '+52 55 5555 0101', TRUE, TRUE),
('branch-north', 'SUC-002', 'Sucursal Plaza Norte', 'Blvd. del Norte #1200, Local 14', '+52 55 5555 0102', FALSE, TRUE),
('branch-south', 'SUC-003', 'Sucursal Comercial Sur', 'Calzada del Sur #89, Col. Industrial', '+52 55 5555 0103', FALSE, TRUE)
ON CONFLICT (id) DO NOTHING;

-- Usuarios de Ejemplo con Cargos, PINs y Matriz Granular de Permisos (9 Banderas)
INSERT INTO users (id, name, email, role, role_name, branch_id, branch_name, pin_code, avatar_url, is_active, permissions) VALUES
('usr-admin', 'Daviex (Super Admin)', 'daviex14@gmail.com', 'admin', 'Super Administrador', 'branch-main', 'Sucursal Centro (Matriz)', '1234', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', TRUE, '{"canUsePOS": true, "canManageProducts": true, "canCreateMovements": true, "canViewReports": true, "canManageSuppliers": true, "canManageSettings": true, "canManageUsers": true, "canManageBranches": true, "canViewFinancials": true}'::jsonb),
('usr-gerente', 'Ana Lucía Torres', 'gerente.norte@sanjose.com', 'gerente', 'Gerente de Sucursal', 'branch-north', 'Sucursal Plaza Norte', '2345', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150', TRUE, '{"canUsePOS": true, "canManageProducts": true, "canCreateMovements": true, "canViewReports": true, "canManageSuppliers": true, "canManageSettings": false, "canManageUsers": false, "canManageBranches": false, "canViewFinancials": true}'::jsonb),
('usr-cajero', 'Roberto Gómez', 'cajero1@sanjose.com', 'cajero', 'Cajero POS', 'branch-main', 'Sucursal Centro (Matriz)', '0000', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', TRUE, '{"canUsePOS": true, "canManageProducts": false, "canCreateMovements": false, "canViewReports": false, "canManageSuppliers": false, "canManageSettings": false, "canManageUsers": false, "canManageBranches": false, "canViewFinancials": false}'::jsonb),
('usr-inv', 'Sofía Ramírez', 'inventario@sanjose.com', 'inventario', 'Auxiliar de Inventario', 'branch-south', 'Sucursal Comercial Sur', '4321', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', TRUE, '{"canUsePOS": false, "canManageProducts": true, "canCreateMovements": true, "canViewReports": true, "canManageSuppliers": true, "canManageSettings": false, "canManageUsers": false, "canManageBranches": false, "canViewFinancials": false}'::jsonb)
ON CONFLICT (id) DO NOTHING;
