import { Product, StockMovement, Supplier, DailySummaryStats, MovementType, CompanySettings, Branch, User, CompanySubscription, SubscriptionPlan, SubscriptionPlanId } from '../types';
import { INITIAL_PRODUCTS, INITIAL_MOVEMENTS, INITIAL_SUPPLIERS, INITIAL_BRANCHES, INITIAL_USERS, INITIAL_SUBSCRIPTION, SUBSCRIPTION_PLANS } from '../data/initialData';
import { DEFAULT_COMPANY_SETTINGS } from '../data/countryPresets';

const STORAGE_KEYS = {
  PRODUCTS: 'pyme_inventory_products_v1',
  MOVEMENTS: 'pyme_inventory_movements_v1',
  SUPPLIERS: 'pyme_inventory_suppliers_v1',
  SETTINGS: 'pyme_company_settings_v1',
  BRANCHES: 'pyme_branches_v1',
  USERS: 'pyme_users_v1',
  CURRENT_USER_ID: 'pyme_current_user_id_v1',
  ACTIVE_BRANCH_ID: 'pyme_active_branch_id_v1',
  SUBSCRIPTION: 'pyme_company_subscription_v1',
  PLANS: 'pyme_subscription_plans_v1',
};

// --- SUCURSALES (BRANCHES) ---
export function getBranches(): Branch[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.BRANCHES);
    if (!data) {
      saveBranches(INITIAL_BRANCHES);
      return INITIAL_BRANCHES;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error('Error loading branches', e);
    return INITIAL_BRANCHES;
  }
}

export function saveBranches(branches: Branch[]): void {
  localStorage.setItem(STORAGE_KEYS.BRANCHES, JSON.stringify(branches));
}

export function getActiveBranchId(): string {
  try {
    const branchId = localStorage.getItem(STORAGE_KEYS.ACTIVE_BRANCH_ID);
    if (!branchId) return 'branch-main';
    return branchId;
  } catch {
    return 'branch-main';
  }
}

export function setActiveBranchId(branchId: string): void {
  localStorage.setItem(STORAGE_KEYS.ACTIVE_BRANCH_ID, branchId);
}

export function saveSingleBranch(branchData: Partial<Branch> & { name: string; code: string }): Branch {
  const branches = getBranches();
  const now = new Date().toISOString();

  if (branchData.id) {
    const idx = branches.findIndex(b => b.id === branchData.id);
    if (idx !== -1) {
      const updated: Branch = { ...branches[idx], ...branchData };
      branches[idx] = updated;
      saveBranches(branches);
      return updated;
    }
  }

  const newBranch: Branch = {
    id: `branch-${Date.now()}`,
    code: branchData.code.toUpperCase().trim(),
    name: branchData.name.trim(),
    address: branchData.address || '',
    phone: branchData.phone || '',
    isMain: branchData.isMain || false,
    isActive: true,
    createdAt: now,
  };

  saveBranches([...branches, newBranch]);
  return newBranch;
}

// --- USUARIOS Y SESIÓN ---
export function getUsers(): User[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.USERS);
    if (!data) {
      saveUsers(INITIAL_USERS);
      return INITIAL_USERS;
    }
    const parsed: User[] = JSON.parse(data);
    const adminIndex = parsed.findIndex(u => u.id === 'user-1' || u.role === 'admin');
    if (adminIndex !== -1 && parsed[adminIndex].email.includes('controlpyme.com')) {
      parsed[adminIndex].email = 'daviex14@gmail.com';
      parsed[adminIndex].name = 'Daviex (Super Admin)';
      parsed[adminIndex].roleName = 'Super Administrador';
      saveUsers(parsed);
    }
    return parsed;
  } catch (e) {
    console.error('Error loading users', e);
    return INITIAL_USERS;
  }
}

export function saveUsers(users: User[]): void {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

export function getCurrentUser(): User {
  const users = getUsers();
  const currentId = localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID);
  if (currentId) {
    const found = users.find(u => u.id === currentId && u.isActive);
    if (found) return found;
  }
  return users[0] || INITIAL_USERS[0];
}

export function setCurrentUser(userId: string): User {
  const users = getUsers();
  const found = users.find(u => u.id === userId);
  if (found) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, userId);
    return found;
  }
  return getCurrentUser();
}

export function saveSingleUser(userData: Partial<User> & { name: string; email: string; role: any }): User {
  const users = getUsers();
  const now = new Date().toISOString();

  if (userData.id) {
    const idx = users.findIndex(u => u.id === userData.id);
    if (idx !== -1) {
      const updated: User = { ...users[idx], ...userData };
      users[idx] = updated;
      saveUsers(users);
      return updated;
    }
  }

  const newUser: User = {
    id: `user-${Date.now()}`,
    name: userData.name.trim(),
    email: userData.email.trim(),
    role: userData.role,
    roleName: userData.roleName || userData.role,
    branchId: userData.branchId || 'branch-main',
    branchName: userData.branchName || 'Sucursal Centro (Matriz)',
    pinCode: userData.pinCode || '1234',
    avatarUrl: userData.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    isActive: true,
    permissions: userData.permissions || INITIAL_USERS[0].permissions,
    createdAt: now,
  };

  saveUsers([...users, newUser]);
  return newUser;
}

// Initialize or load Company Settings
export function getCompanySettings(): CompanySettings {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!data) {
      saveCompanySettings(DEFAULT_COMPANY_SETTINGS);
      return DEFAULT_COMPANY_SETTINGS;
    }
    return { ...DEFAULT_COMPANY_SETTINGS, ...JSON.parse(data) };
  } catch (e) {
    console.error('Error loading company settings', e);
    return DEFAULT_COMPANY_SETTINGS;
  }
}

export function saveCompanySettings(settings: CompanySettings): void {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}

// Format primary currency with optional secondary currency conversion
export function formatCurrency(
  amount: number,
  settings?: CompanySettings,
  options?: { compact?: boolean; showSecondary?: boolean }
): string {
  const cfg = settings || getCompanySettings();
  const primaryCode = cfg.primaryCurrency.code || 'MXN';
  const primarySymbol = cfg.primaryCurrency.symbol || '$';
  const decimals = cfg.primaryCurrency.decimals ?? 2;

  const formattedPrimary = `${primarySymbol}${amount.toLocaleString('es-MX', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })} ${primaryCode}`;

  if (options?.showSecondary && cfg.enableSecondaryCurrency && cfg.exchangeRate > 0) {
    const secCode = cfg.secondaryCurrency?.code || 'USD';
    const secSymbol = cfg.secondaryCurrency?.symbol || '$';
    const secDecimals = cfg.secondaryCurrency?.decimals ?? 2;

    // Amount in secondary currency = amount in primary / exchangeRate
    const secondaryAmount = amount / cfg.exchangeRate;
    const formattedSecondary = `${secSymbol}${secondaryAmount.toLocaleString('es-MX', {
      minimumFractionDigits: secDecimals,
      maximumFractionDigits: secDecimals,
    })} ${secCode}`;

    if (options.compact) {
      return `${formattedPrimary} (${formattedSecondary})`;
    }
    return `${formattedPrimary} ~ ${formattedSecondary}`;
  }

  return formattedPrimary;
}

// Initialize or load products
export function getProducts(): Product[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (!data) {
      saveProducts(INITIAL_PRODUCTS);
      return INITIAL_PRODUCTS;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error('Error loading products', e);
    return INITIAL_PRODUCTS;
  }
}

export function saveProducts(products: Product[]): void {
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
}

// Initialize or load movements
export function getMovements(): StockMovement[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.MOVEMENTS);
    if (!data) {
      saveMovements(INITIAL_MOVEMENTS);
      return INITIAL_MOVEMENTS;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error('Error loading movements', e);
    return INITIAL_MOVEMENTS;
  }
}

export function saveMovements(movements: StockMovement[]): void {
  localStorage.setItem(STORAGE_KEYS.MOVEMENTS, JSON.stringify(movements));
}

// Initialize or load suppliers
export function getSuppliers(): Supplier[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SUPPLIERS);
    if (!data) {
      saveSuppliers(INITIAL_SUPPLIERS);
      return INITIAL_SUPPLIERS;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error('Error loading suppliers', e);
    return INITIAL_SUPPLIERS;
  }
}

export function saveSuppliers(suppliers: Supplier[]): void {
  localStorage.setItem(STORAGE_KEYS.SUPPLIERS, JSON.stringify(suppliers));
}

// Helper to format date YYYY-MM-DD
export function formatDate(d: Date = new Date()): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Record a new Stock Movement and update the Product Stock atomically (with branch & user attribution)
export function recordStockMovement(data: {
  productId: string;
  type: MovementType;
  quantity: number;
  unitCost?: number;
  unitPrice?: number;
  referenceNumber: string;
  notes?: string;
  date?: string;
  branchId?: string;
  branchName?: string;
  targetBranchId?: string;
  targetBranchName?: string;
  userId?: string;
  userName?: string;
}): { movement: StockMovement; product: Product } {
  const products = getProducts();
  const movements = getMovements();
  const currentBranchId = data.branchId || getActiveBranchId();

  const productIndex = products.findIndex((p) => p.id === data.productId);
  if (productIndex === -1) {
    throw new Error('Producto no encontrado');
  }

  const product = { ...products[productIndex] };
  if (!product.branchStock) {
    product.branchStock = { [currentBranchId]: product.currentStock };
  }

  const isInMovement = data.type === 'in_purchase' || data.type === 'return' || (data.type === 'adjustment' && data.quantity > 0);
  const direction: 'in' | 'out' = isInMovement ? 'in' : 'out';

  const cost = data.unitCost ?? product.costPrice;
  const price = data.unitPrice ?? product.sellingPrice;
  const totalValue = direction === 'out' ? data.quantity * price : data.quantity * cost;

  // Branch Stock update
  const currentBranchQty = product.branchStock[currentBranchId] ?? product.currentStock;

  if (data.type === 'out_transfer' && data.targetBranchId) {
    // Transfer stock from currentBranchId to targetBranchId
    product.branchStock[currentBranchId] = Math.max(0, currentBranchQty - data.quantity);
    const targetBranchQty = product.branchStock[data.targetBranchId] ?? 0;
    product.branchStock[data.targetBranchId] = targetBranchQty + data.quantity;
  } else if (data.type === 'adjustment') {
    product.branchStock[currentBranchId] = Math.max(0, currentBranchQty + data.quantity);
    if (direction === 'in') product.currentStock += data.quantity;
    else product.currentStock = Math.max(0, product.currentStock - data.quantity);
  } else if (direction === 'in') {
    product.branchStock[currentBranchId] = currentBranchQty + data.quantity;
    product.currentStock += data.quantity;
  } else {
    product.branchStock[currentBranchId] = Math.max(0, currentBranchQty - data.quantity);
    product.currentStock = Math.max(0, product.currentStock - data.quantity);
  }

  // Recalculate global total currentStock from sum of branch stock
  const branchStockSum = Object.values(product.branchStock).reduce((sum, val) => sum + val, 0);
  product.currentStock = branchStockSum;

  product.updatedAt = new Date().toISOString();
  if (data.unitCost && data.unitCost !== product.costPrice) {
    product.costPrice = data.unitCost;
  }
  if (data.unitPrice && data.unitPrice !== product.sellingPrice) {
    product.sellingPrice = data.unitPrice;
  }

  products[productIndex] = product;
  saveProducts(products);

  const now = new Date();
  const targetDate = data.date || formatDate(now);
  const currentUser = getCurrentUser();

  const newMovement: StockMovement = {
    id: `mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    productId: product.id,
    productName: product.name,
    productSku: product.sku,
    type: data.type,
    quantity: Math.abs(data.quantity),
    direction,
    unitCost: cost,
    unitPrice: price,
    totalValue,
    referenceNumber: data.referenceNumber.trim() || `REF-${Math.floor(Math.random() * 9000 + 1000)}`,
    notes: data.notes,
    timestamp: now.toISOString(),
    date: targetDate,
    branchId: currentBranchId,
    branchName: data.branchName || 'Sucursal Actual',
    targetBranchId: data.targetBranchId,
    targetBranchName: data.targetBranchName,
    userId: data.userId || currentUser.id,
    userName: data.userName || currentUser.name,
  };

  const updatedMovements = [newMovement, ...movements];
  saveMovements(updatedMovements);

  return { movement: newMovement, product };
}

// Add or Update Product
export function saveSingleProduct(productData: Partial<Product> & { name: string; sku: string; category: string }): Product {
  const products = getProducts();
  const now = new Date().toISOString();

  if (productData.id) {
    // Update existing
    const index = products.findIndex(p => p.id === productData.id);
    if (index !== -1) {
      const updatedProduct: Product = {
        ...products[index],
        ...productData,
        updatedAt: now,
      };
      products[index] = updatedProduct;
      saveProducts(products);
      return updatedProduct;
    }
  }

  // Create new
  const newProduct: Product = {
    id: `prod-${Date.now()}`,
    sku: productData.sku.toUpperCase().trim(),
    name: productData.name.trim(),
    category: productData.category.trim(),
    unit: productData.unit || 'unidades',
    costPrice: Number(productData.costPrice) || 0,
    sellingPrice: Number(productData.sellingPrice) || 0,
    currentStock: Number(productData.currentStock) || 0,
    minStock: Number(productData.minStock) || 5,
    location: productData.location || '',
    supplierId: productData.supplierId || '',
    supplierName: productData.supplierName || '',
    notes: productData.notes || '',
    createdAt: now,
    updatedAt: now,
  };

  saveProducts([newProduct, ...products]);
  return newProduct;
}

// Delete Product
export function deleteProduct(productId: string): void {
  const products = getProducts().filter(p => p.id !== productId);
  saveProducts(products);
}

// Calculate Daily Report Stats for a given date
export function getDailySummary(targetDate: string): DailySummaryStats {
  const movements = getMovements().filter(m => m.date === targetDate);
  const products = getProducts();

  let totalInCount = 0;
  let totalInValue = 0;
  let totalOutCount = 0;
  let totalOutSalesValue = 0;
  let totalOutCostValue = 0;

  const productOutMap: Record<string, { name: string; qty: number; sales: number }> = {};

  movements.forEach((m) => {
    if (m.direction === 'in') {
      totalInCount += m.quantity;
      totalInValue += m.quantity * m.unitCost;
    } else {
      totalOutCount += m.quantity;
      totalOutSalesValue += m.quantity * m.unitPrice;
      totalOutCostValue += m.quantity * m.unitCost;

      if (!productOutMap[m.productId]) {
        productOutMap[m.productId] = { name: m.productName, qty: 0, sales: 0 };
      }
      productOutMap[m.productId].qty += m.quantity;
      productOutMap[m.productId].sales += m.quantity * m.unitPrice;
    }
  });

  const topMovedProducts = Object.entries(productOutMap)
    .map(([productId, val]) => ({
      productId,
      productName: val.name,
      quantityOut: val.qty,
      totalSales: val.sales,
    }))
    .sort((a, b) => b.quantityOut - a.quantityOut);

  const lowStockItemsCount = products.filter(p => p.currentStock <= p.minStock).length;

  return {
    date: targetDate,
    totalInCount,
    totalInValue,
    totalOutCount,
    totalOutSalesValue,
    totalOutCostValue,
    netMargin: totalOutSalesValue - totalOutCostValue,
    movementCount: movements.length,
    lowStockItemsCount,
    topMovedProducts,
  };
}

// Export Backup JSON
export function exportBackupJSON(): string {
  const backup = {
    products: getProducts(),
    movements: getMovements(),
    suppliers: getSuppliers(),
    exportedAt: new Date().toISOString(),
    version: '1.0',
  };
  return JSON.stringify(backup, null, 2);
}

// Import Backup JSON
export function importBackupJSON(jsonStr: string): boolean {
  try {
    const data = JSON.parse(jsonStr);
    if (data.products && Array.isArray(data.products)) {
      saveProducts(data.products);
    }
    if (data.movements && Array.isArray(data.movements)) {
      saveMovements(data.movements);
    }
    if (data.suppliers && Array.isArray(data.suppliers)) {
      saveSuppliers(data.suppliers);
    }
    return true;
  } catch (e) {
    console.error('Error importing backup', e);
    return false;
  }
}

// Reset Data to Initial
export function resetDataToDefault(): void {
  saveProducts(INITIAL_PRODUCTS);
  saveMovements(INITIAL_MOVEMENTS);
  saveSuppliers(INITIAL_SUPPLIERS);
  saveSubscription(INITIAL_SUBSCRIPTION);
  saveSubscriptionPlans(SUBSCRIPTION_PLANS);
}

// --- SUSCRIPCIONES Y PLANES (SUPER ADMIN: daviex14@gmail.com) ---
export function getSubscriptionPlans(): Record<SubscriptionPlanId, SubscriptionPlan> {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.PLANS);
    if (!data) {
      saveSubscriptionPlans(SUBSCRIPTION_PLANS);
      return SUBSCRIPTION_PLANS;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error('Error loading subscription plans', e);
    return SUBSCRIPTION_PLANS;
  }
}

export function saveSubscriptionPlans(plans: Record<SubscriptionPlanId, SubscriptionPlan>): void {
  localStorage.setItem(STORAGE_KEYS.PLANS, JSON.stringify(plans));
}

export function getSubscription(): CompanySubscription {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SUBSCRIPTION);
    if (!data) {
      saveSubscription(INITIAL_SUBSCRIPTION);
      return INITIAL_SUBSCRIPTION;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error('Error loading subscription', e);
    return INITIAL_SUBSCRIPTION;
  }
}

export function saveSubscription(sub: CompanySubscription): void {
  localStorage.setItem(STORAGE_KEYS.SUBSCRIPTION, JSON.stringify(sub));
}
