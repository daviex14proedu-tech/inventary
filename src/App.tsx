import React, { useState, useEffect } from 'react';
import { Product, StockMovement, Supplier, MovementType, SaleReceipt, CompanySettings, Branch, User, UserRole, CompanySubscription, SubscriptionPlan, SubscriptionPlanId } from './types';
import { 
  getProducts, 
  getMovements, 
  getSuppliers, 
  recordStockMovement, 
  saveSingleProduct, 
  deleteProduct,
  saveSuppliers,
  getCompanySettings,
  saveCompanySettings,
  getBranches,
  saveBranches,
  saveSingleBranch,
  getUsers,
  saveUsers,
  saveSingleUser,
  getCurrentUser,
  setCurrentUser as setStorageCurrentUser,
  getActiveBranchId,
  setActiveBranchId as setStorageActiveBranchId,
  getSubscription,
  saveSubscription,
  getSubscriptionPlans,
  saveSubscriptionPlans,
} from './utils/storage';

import { Header } from './components/Header';
import { Sidebar, NavigationTab } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { PosView } from './components/PosView';
import { ProductsView } from './components/ProductsView';
import { MovementsView } from './components/MovementsView';
import { DailyReportView } from './components/DailyReportView';
import { AlertsView } from './components/AlertsView';
import { SuppliersView } from './components/SuppliersView';
import { SettingsView } from './components/SettingsView';

import { ProductModal } from './components/Modals/ProductModal';
import { MovementModal } from './components/Modals/MovementModal';
import { PrintableReportModal } from './components/Modals/PrintableReportModal';
import { SaleReceiptModal } from './components/Modals/SaleReceiptModal';
import { UserSwitchModal } from './components/Modals/UserSwitchModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavigationTab>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [settings, setSettings] = useState<CompanySettings>(getCompanySettings());

  // Multi-branch & Multi-user state
  const [branches, setBranches] = useState<Branch[]>(getBranches());
  const [users, setUsers] = useState<User[]>(getUsers());
  const [currentUser, setCurrentUser] = useState<User>(getCurrentUser());
  const [activeBranchId, setActiveBranchId] = useState<string>(getActiveBranchId());
  const [subscription, setSubscription] = useState<CompanySubscription>(getSubscription());
  const [subscriptionPlans, setSubscriptionPlans] = useState<Record<SubscriptionPlanId, SubscriptionPlan>>(getSubscriptionPlans());
  const [isUserSwitchOpen, setIsUserSwitchOpen] = useState<boolean>(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals state
  const [isProductModalOpen, setIsProductModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [isMovementModalOpen, setIsMovementModalOpen] = useState<boolean>(false);
  const [movementModalProductId, setMovementModalProductId] = useState<string | undefined>(undefined);
  const [movementModalType, setMovementModalType] = useState<MovementType>('out_sale');

  const [isPrintModalOpen, setIsPrintModalOpen] = useState<boolean>(false);
  const [printDate, setPrintDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [printAiMarkdown, setPrintAiMarkdown] = useState<string | null>(null);

  // POS Sale Receipt modal
  const [activeReceipt, setActiveReceipt] = useState<SaleReceipt | null>(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState<boolean>(false);

  // Load state on mount and offer data sync
  const reloadData = () => {
    setProducts(getProducts());
    setMovements(getMovements());
    setSuppliers(getSuppliers());
    setSettings(getCompanySettings());
    setBranches(getBranches());
    setUsers(getUsers());
    setCurrentUser(getCurrentUser());
    setActiveBranchId(getActiveBranchId());
    setSubscription(getSubscription());
    setSubscriptionPlans(getSubscriptionPlans());
  };

  const handleSaveSubscription = (newSub: CompanySubscription) => {
    saveSubscription(newSub);
    setSubscription(newSub);
    showToast(`¡Plan de suscripción "${newSub.planName}" asignado exitosamente!`);
  };

  const handleSaveSubscriptionPlan = (updatedPlan: SubscriptionPlan) => {
    const newPlans = {
      ...subscriptionPlans,
      [updatedPlan.id]: updatedPlan,
    };
    saveSubscriptionPlans(newPlans);
    setSubscriptionPlans(newPlans);

    if (subscription.planId === updatedPlan.id) {
      const updatedSub: CompanySubscription = {
        ...subscription,
        planName: updatedPlan.name,
      };
      saveSubscription(updatedSub);
      setSubscription(updatedSub);
    }

    showToast(`Plan "${updatedPlan.name}" actualizado exitosamente por Daviex Super Admin (daviex14@gmail.com).`);
  };

  const handleSaveSettings = (newSettings: CompanySettings) => {
    saveCompanySettings(newSettings);
    setSettings(newSettings);
    showToast(`Configuración de ${newSettings.countryName} guardada y aplicada.`);
  };

  const handleSaveBranch = (branchData: Partial<Branch> & { name: string; code: string }) => {
    const saved = saveSingleBranch(branchData);
    reloadData();
    showToast(`Sucursal "${saved.name}" (${saved.code}) guardada.`);
  };

  const handleSaveUser = (userData: Partial<User> & { name: string; email: string; role: UserRole }) => {
    const saved = saveSingleUser(userData);
    if (saved.id === currentUser.id) {
      setCurrentUser(saved);
    }
    reloadData();
    showToast(`Usuario y matriz de permisos para "${saved.name}" (${saved.roleName}) guardados con éxito.`);
  };

  const handleSelectUser = (user: User) => {
    const updatedUser = setStorageCurrentUser(user.id);
    setCurrentUser(updatedUser);
    
    // Security restriction: if user is not admin, automatically switch active branch to their assigned branch
    if (updatedUser.role !== 'admin' && updatedUser.branchId) {
      const targetBranch = updatedUser.branchId === 'all' ? 'branch-main' : updatedUser.branchId;
      setStorageActiveBranchId(targetBranch);
      setActiveBranchId(targetBranch);
    }

    // Default to dashboard or permitted view if current tab is forbidden
    setActiveTab('dashboard');
    showToast(`Sesión cambiada a "${updatedUser.name}" (${updatedUser.roleName}). Permisos aplicados.`);
  };

  const handleSelectBranch = (branchId: string) => {
    // Security check: non-admin users cannot access branches they are not registered/assigned to
    if (currentUser.role !== 'admin' && branchId !== currentUser.branchId && currentUser.branchId !== 'all') {
      showToast(`Acceso restringido: Tu cargo (${currentUser.roleName}) solo tiene acceso a su sucursal asignada.`);
      return;
    }

    setStorageActiveBranchId(branchId);
    setActiveBranchId(branchId);
    const branchObj = branches.find(b => b.id === branchId);
    const branchName = branchId === 'all' ? 'Todas las Sucursales' : branchObj?.name || 'Sucursal';
    showToast(`Sucursal activa cambiada a: ${branchName}.`);
  };

  useEffect(() => {
    reloadData();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Handlers
  const handleOpenNewProduct = () => {
    setEditingProduct(null);
    setIsProductModalOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = (productData: Partial<Product> & { name: string; sku: string; category: string }) => {
    const saved = saveSingleProduct(productData);
    reloadData();
    showToast(editingProduct ? `Producto "${saved.name}" actualizado.` : `Nuevo producto "${saved.name}" creado con éxito.`);
  };

  const handleDeleteProduct = (productId: string) => {
    const target = products.find(p => p.id === productId);
    if (window.confirm(`¿Estás seguro de eliminar el producto "${target?.name || ''}" del catálogo?`)) {
      deleteProduct(productId);
      reloadData();
      showToast('Producto eliminado del inventario.');
    }
  };

  const handleOpenNewMovement = (productId?: string, defaultType: MovementType = 'out_sale') => {
    setMovementModalProductId(productId);
    setMovementModalType(defaultType);
    setIsMovementModalOpen(true);
  };

  const handleSaveMovement = (data: {
    productId: string;
    type: MovementType;
    quantity: number;
    unitCost?: number;
    unitPrice?: number;
    referenceNumber: string;
    notes?: string;
  }) => {
    const { movement, product } = recordStockMovement({
      ...data,
      branchId: activeBranchId === 'all' ? 'branch-main' : activeBranchId,
      userId: currentUser.id,
      userName: currentUser.name,
    });
    reloadData();
    const actionName = movement.direction === 'in' ? 'Entrada' : 'Salida';
    showToast(`Operación registrada por ${currentUser.name}: ${actionName} de ${movement.quantity} ${product.unit} de "${product.name}".`);
  };

  const handleCompletePosSale = (receipt: SaleReceipt) => {
    const effectiveBranchId = activeBranchId === 'all' ? 'branch-main' : activeBranchId;
    // Record movement for each item in the receipt
    receipt.items.forEach(item => {
      recordStockMovement({
        productId: item.product.id,
        type: 'out_sale',
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        referenceNumber: receipt.id,
        branchId: effectiveBranchId,
        userId: currentUser.id,
        userName: currentUser.name,
        notes: `Venta Terminal POS (${receipt.paymentMethod.toUpperCase()})${receipt.customerName ? ` - Cliente: ${receipt.customerName}` : ''}`,
      });
    });

    reloadData();
    setActiveReceipt({
      ...receipt,
      branchId: effectiveBranchId,
      userId: currentUser.id,
      userName: currentUser.name,
    });
    setIsReceiptModalOpen(true);
    showToast(`Venta POS registrada con éxito ($${receipt.total.toFixed(2)}).`);
  };

  const handleSaveSupplier = (supplierData: Partial<Supplier> & { name: string }) => {
    const current = getSuppliers();
    let updated: Supplier[];
    if (supplierData.id) {
      updated = current.map(s => s.id === supplierData.id ? { ...s, ...supplierData } as Supplier : s);
    } else {
      const newSup: Supplier = {
        id: `sup-${Date.now()}`,
        name: supplierData.name,
        contactPerson: supplierData.contactPerson || '',
        email: supplierData.email || '',
        phone: supplierData.phone || '',
        categories: supplierData.categories || [],
        leadTimeDays: supplierData.leadTimeDays || 3,
        notes: supplierData.notes || '',
      };
      updated = [newSup, ...current];
    }
    saveSuppliers(updated);
    reloadData();
    showToast(`Proveedor "${supplierData.name}" guardado.`);
  };

  const handleOpenPrintModal = (date: string, aiSummaryMarkdown: string) => {
    setPrintDate(date);
    setPrintAiMarkdown(aiSummaryMarkdown || null);
    setIsPrintModalOpen(true);
  };

  const lowStockCount = products.filter(p => p.currentStock <= p.minStock).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation Header */}
      <Header
        lowStockCount={lowStockCount}
        settings={settings}
        currentUser={currentUser}
        branches={branches}
        activeBranchId={activeBranchId}
        onOpenUserSwitch={() => setIsUserSwitchOpen(true)}
        onOpenNewMovement={() => handleOpenNewMovement()}
        onOpenNewProduct={handleOpenNewProduct}
        onNavigateToAlerts={() => setActiveTab('alerts')}
        onNavigateToSettings={() => setActiveTab('settings')}
        onRefreshData={reloadData}
      />

      {/* Main Container */}
      <div className="flex-1 w-full flex flex-col md:flex-row">
        {/* Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          lowStockCount={lowStockCount}
          currentUser={currentUser}
        />

        {/* Dynamic Content View */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto pb-24 md:pb-8">
          {activeTab === 'dashboard' && (
            <DashboardView
              products={products}
              movements={movements}
              settings={settings}
              onOpenNewMovement={() => handleOpenNewMovement()}
              onNavigateToReports={() => setActiveTab('reports')}
              onNavigateToAlerts={() => setActiveTab('alerts')}
              onNavigateToProducts={() => setActiveTab('products')}
            />
          )}

          {activeTab === 'pos' && (
            <PosView
              products={products}
              settings={settings}
              onCompleteSale={handleCompletePosSale}
            />
          )}

          {activeTab === 'products' && (
            <ProductsView
              products={products}
              settings={settings}
              onOpenNewProduct={handleOpenNewProduct}
              onEditProduct={handleEditProduct}
              onDeleteProduct={handleDeleteProduct}
              onQuickMovement={(pid, type) => handleOpenNewMovement(pid, type)}
            />
          )}

          {activeTab === 'movements' && (
            <MovementsView
              movements={movements}
              settings={settings}
              onOpenNewMovement={() => handleOpenNewMovement()}
            />
          )}

          {activeTab === 'reports' && (
            <DailyReportView
              products={products}
              movements={movements}
              settings={settings}
              onOpenPrintModal={handleOpenPrintModal}
            />
          )}

          {activeTab === 'alerts' && (
            <AlertsView
              products={products}
              suppliers={suppliers}
              onQuickMovement={(pid, type) => handleOpenNewMovement(pid, type)}
            />
          )}

          {activeTab === 'suppliers' && (
            <SuppliersView
              suppliers={suppliers}
              onSaveSupplier={handleSaveSupplier}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              branches={branches}
              users={users}
              productsCount={products.length}
              subscription={subscription}
              subscriptionPlans={subscriptionPlans}
              onSaveSettings={handleSaveSettings}
              onSaveBranch={handleSaveBranch}
              onSaveUser={handleSaveUser}
              onSaveSubscription={handleSaveSubscription}
              onSaveSubscriptionPlan={handleSaveSubscriptionPlan}
            />
          )}
        </main>
      </div>

      {/* Toast Notification Popup */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 border border-indigo-500/50 text-indigo-200 px-4 py-3 rounded-2xl shadow-2xl text-xs font-semibold flex items-center space-x-2 animate-bounce">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Modals */}
      <ProductModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        onSave={handleSaveProduct}
        initialProduct={editingProduct}
        suppliers={suppliers}
      />

      <MovementModal
        isOpen={isMovementModalOpen}
        onClose={() => setIsMovementModalOpen(false)}
        onSave={handleSaveMovement}
        products={products}
        defaultProductId={movementModalProductId}
        defaultType={movementModalType}
      />

      <PrintableReportModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        date={printDate}
        movements={movements}
        aiSummaryMarkdown={printAiMarkdown}
        settings={settings}
      />

      <SaleReceiptModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        receipt={activeReceipt}
        settings={settings}
      />

      <UserSwitchModal
        isOpen={isUserSwitchOpen}
        onClose={() => setIsUserSwitchOpen(false)}
        users={users}
        branches={branches}
        currentUser={currentUser}
        activeBranchId={activeBranchId}
        onSelectUser={handleSelectUser}
        onSelectBranch={handleSelectBranch}
      />
    </div>
  );
}

