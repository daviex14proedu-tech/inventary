// --- SUCURSALES (BRANCHES) ---
export interface Branch {
  id: string;
  code: string;
  name: string;
  address?: string;
  phone?: string;
  isMain: boolean;
  isActive: boolean;
  createdAt?: string;
}

// --- CARGOS / ROLES Y PERMISOS ---
export type UserRole = 'admin' | 'gerente' | 'cajero' | 'inventario';

export interface RolePermissions {
  canManageSettings: boolean;
  canManageUsers: boolean;
  canManageBranches: boolean;
  canManageProducts: boolean;
  canManageSuppliers: boolean;
  canCreateMovements: boolean;
  canUsePOS: boolean;
  canViewFinancials: boolean;
  canViewReports: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  roleName: string;
  branchId: string; // Default or assigned branch ('all' or branch id)
  branchName?: string;
  pinCode?: string;
  avatarUrl?: string;
  isActive: boolean;
  permissions: RolePermissions;
  createdAt: string;
}

export interface CompanySettings {
  businessName: string;
  taxIdNumber: string; // RFC, RUC, NIT, etc.
  countryCode: string;
  countryName: string;
  flagEmoji: string;
  timezone: string;
  language: string;
  primaryCurrency: {
    code: string;
    symbol: string;
    decimals: number;
  };
  enableSecondaryCurrency: boolean;
  secondaryCurrency: {
    code: string;
    symbol: string;
    decimals: number;
  };
  exchangeRate: number; // Rate of 1 Secondary Currency in Primary Currency (e.g. 1 USD = 20.0 MXN)
  taxName: string; // IVA, IGV, VAT, Tax
  taxRate: number; // e.g. 16, 18, 19, 21
  taxIdLabel: string; // RFC, NIT, RUC, RUT, CUIT, Tax ID
  address?: string;
  phone?: string;
}

export interface CountryPreset {
  code: string;
  name: string;
  flag: string;
  timezone: string;
  language: string;
  primaryCurrency: { code: string; symbol: string; decimals: number };
  taxName: string;
  taxRate: number;
  taxIdLabel: string;
  defaultExchangeRateToUsd: number; // e.g. 20.00 MXN per USD
}

export type UnitType = 'unidades' | 'kg' | 'cajas' | 'litros' | 'metros' | 'paquetes' | 'piezas';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  unit: UnitType;
  costPrice: number;
  sellingPrice: number;
  currentStock: number; // Stock global acumulado o de la sucursal actual
  branchStock?: Record<string, number>; // { 'branch-id-1': 15, 'branch-id-2': 10 }
  minStock: number;
  location?: string;
  supplierId?: string;
  supplierName?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type MovementType = 
  | 'in_purchase'    // Entrada por compra a proveedor
  | 'out_sale'       // Salida por venta
  | 'out_waste'      // Salida por merma/daño/vencimiento
  | 'out_transfer'   // Salida por traslado
  | 'return'         // Devolución de cliente (Entrada)
  | 'adjustment';    // Ajuste de inventario (+ o -)

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  type: MovementType;
  quantity: number; // Positive for IN, positive value indicating amount changed
  direction: 'in' | 'out'; // Helper to know if it increased or decreased stock
  unitCost: number;
  unitPrice: number;
  totalValue: number;
  referenceNumber: string; // Ej: Factura #1024, Ticket #401
  notes?: string;
  timestamp: string; // ISO String
  date: string; // YYYY-MM-DD
  branchId?: string;
  branchName?: string;
  targetBranchId?: string;
  targetBranchName?: string;
  userId?: string;
  userName?: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  categories: string[];
  leadTimeDays: number;
  notes?: string;
}

export interface DailySummaryStats {
  date: string;
  totalInCount: number;
  totalInValue: number;
  totalOutCount: number;
  totalOutSalesValue: number;
  totalOutCostValue: number;
  netMargin: number;
  movementCount: number;
  lowStockItemsCount: number;
  topMovedProducts: {
    productId: string;
    productName: string;
    quantityOut: number;
    totalSales: number;
  }[];
}

export interface AISummaryResponse {
  summaryMarkdown: string;
  keyInsights: string[];
  recommendations: string[];
  generatedAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface SaleReceipt {
  id: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: 'efectivo' | 'tarjeta' | 'transferencia';
  amountPaid: number;
  changeDue: number;
  customerName?: string;
  timestamp: string;
  date: string;
  branchId?: string;
  branchName?: string;
  userId?: string;
  userName?: string;
}

// --- SUSCRIPCIONES Y PLANES (SUPER ADMIN) ---
export type SubscriptionPlanId = 'gratuito' | 'pro' | 'elite';

export interface SubscriptionPlan {
  id: SubscriptionPlanId;
  name: string;
  badgeColor: string;
  priceMonthlyUsd: number;
  description: string;
  maxBranches: number; // -1 or >= 999 for unlimited
  maxProducts: number; // -1 or >= 9999 for unlimited
  maxUsers: number;    // -1 or >= 999 for unlimited
  aiDiagnostics: boolean;
  multiCurrency: boolean;
  features: string[];
}

export interface CompanySubscription {
  planId: SubscriptionPlanId;
  planName: string;
  status: 'active' | 'trial' | 'expired';
  assignedAt: string;
  expiresAt: string;
  assignedBy?: string;
  notes?: string;
}

