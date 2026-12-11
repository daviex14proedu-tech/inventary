import React, { useState } from 'react';
import { Product, CartItem, SaleReceipt, MovementType, CompanySettings } from '../types';
import { formatCurrency } from '../utils/storage';
import { 
  Store, 
  Search, 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  CreditCard, 
  Banknote, 
  QrCode, 
  CheckCircle2, 
  AlertCircle, 
  Tag,
  User,
  Zap,
  RotateCcw
} from 'lucide-react';

interface PosViewProps {
  products: Product[];
  settings: CompanySettings;
  onCompleteSale: (receipt: SaleReceipt) => void;
}

export const PosView: React.FC<PosViewProps> = ({
  products,
  settings,
  onCompleteSale,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [includeTax, setIncludeTax] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<'efectivo' | 'tarjeta' | 'transferencia'>('efectivo');
  const [amountPaidInput, setAmountPaidInput] = useState<string>('');

  // Get categories
  const categories = ['all', ...Array.from(new Set(products.map(p => p.category)))];

  // Filter products for catalog view
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Cart operations
  const handleAddToCart = (product: Product) => {
    if (product.currentStock <= 0) return;

    setCart(prevCart => {
      const existing = prevCart.find(item => item.product.id === product.id);
      if (existing) {
        // Don't exceed available stock
        const newQty = Math.min(existing.quantity + 1, product.currentStock);
        return prevCart.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: newQty, subtotal: newQty * item.unitPrice }
            : item
        );
      } else {
        return [
          ...prevCart,
          {
            product,
            quantity: 1,
            unitPrice: product.sellingPrice,
            subtotal: product.sellingPrice,
          },
        ];
      }
    });
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setCart(prevCart => {
      return prevCart
        .map(item => {
          if (item.product.id === productId) {
            const maxStock = item.product.currentStock;
            const newQty = Math.max(0, Math.min(item.quantity + delta, maxStock));
            if (newQty === 0) return null;
            return {
              ...item,
              quantity: newQty,
              subtotal: newQty * item.unitPrice,
            };
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
    setDiscountAmount(0);
    setAmountPaidInput('');
    setCustomerName('');
  };

  // Calculations
  const rawSubtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const discount = Math.min(discountAmount, rawSubtotal);
  const subtotalAfterDiscount = Math.max(0, rawSubtotal - discount);
  const taxRatePercent = settings.taxRate || 16;
  const tax = includeTax ? subtotalAfterDiscount * (taxRatePercent / 100) : 0;
  const total = subtotalAfterDiscount + tax;

  const amountPaidNum = Number(amountPaidInput) || 0;
  const changeDue = paymentMethod === 'efectivo' ? Math.max(0, amountPaidNum - total) : 0;

  const isSaleValid = cart.length > 0 && (
    paymentMethod !== 'efectivo' || amountPaidNum >= total
  );

  const handleCheckout = () => {
    if (!isSaleValid) return;

    const receipt: SaleReceipt = {
      id: `POS-${Math.floor(Math.random() * 900000 + 100000)}`,
      items: cart,
      subtotal: rawSubtotal,
      discount,
      tax,
      total,
      paymentMethod,
      amountPaid: paymentMethod === 'efectivo' ? amountPaidNum : total,
      changeDue,
      customerName: customerName.trim() || undefined,
      timestamp: new Date().toISOString(),
      date: new Date().toISOString().slice(0, 10),
    };

    onCompleteSale(receipt);
    handleClearCart();
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-md">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            Terminal de Punto de Venta (POS)
            <Store className="w-5 h-5 text-emerald-400" />
          </h2>
          <p className="text-xs text-slate-400">
            Registro rápido de ventas de caja, tickets instantáneos y descuento de stock automático.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="px-3 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-semibold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Caja Abierta
          </span>
        </div>
      </div>

      {/* POS Two-Column Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT 7 COLS: PRODUCT SELECTION & SEARCH */}
        <div className="lg:col-span-7 space-y-4">
          {/* Search & Category Bar */}
          <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar por Nombre o SKU (Ej: PROD-101)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-800 text-white placeholder-slate-500 text-xs pl-10 pr-4 py-3 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500 font-medium"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-3 text-slate-400 hover:text-white text-xs"
                >
                  Limpiar
                </button>
              )}
            </div>

            {/* Category Pills */}
            <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar pb-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                  }`}
                >
                  {cat === 'all' ? 'Todas las Categorías' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Product Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[560px] overflow-y-auto pr-1">
            {filteredProducts.map((p) => {
              const inCart = cart.find(item => item.product.id === p.id);
              const cartQty = inCart ? inCart.quantity : 0;
              const isOutOfStock = p.currentStock <= 0;
              const isLowStock = p.currentStock > 0 && p.currentStock <= p.minStock;

              return (
                <button
                  key={p.id}
                  disabled={isOutOfStock}
                  onClick={() => handleAddToCart(p)}
                  className={`group relative p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between space-y-3 cursor-pointer ${
                    isOutOfStock
                      ? 'bg-slate-900/40 border-slate-800 opacity-50 cursor-not-allowed'
                      : cartQty > 0
                      ? 'bg-indigo-950/40 border-indigo-500 shadow-md shadow-indigo-950/50'
                      : 'bg-slate-900/90 border-slate-800 hover:border-slate-700 hover:bg-slate-800/80'
                  }`}
                >
                  {/* Badge in Cart */}
                  {cartQty > 0 && (
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shadow-lg border border-slate-900">
                      {cartQty}
                    </span>
                  )}

                  <div>
                    <span className="text-[10px] text-slate-500 font-mono block uppercase">{p.sku}</span>
                    <h4 className="font-bold text-white text-xs line-clamp-2 mt-0.5 group-hover:text-indigo-300 transition-colors">
                      {p.name}
                    </h4>
                  </div>

                  <div className="flex items-end justify-between pt-2 border-t border-slate-800/80">
                    <div>
                      <span className="text-sm font-bold text-emerald-400 block">${p.sellingPrice.toFixed(2)}</span>
                      <span className={`text-[10px] font-semibold ${
                        isOutOfStock 
                          ? 'text-rose-400' 
                          : isLowStock 
                          ? 'text-amber-400' 
                          : 'text-slate-400'
                      }`}>
                        {isOutOfStock ? 'Sin Stock' : `${p.currentStock} ${p.unit}`}
                      </span>
                    </div>

                    {!isOutOfStock && (
                      <div className="p-1.5 rounded-lg bg-indigo-600/20 text-indigo-300 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                        <Plus className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>
                </button>
              );
            })}

            {filteredProducts.length === 0 && (
              <div className="col-span-full py-12 text-center text-slate-500 text-xs bg-slate-900/50 rounded-2xl border border-slate-800">
                No se encontraron productos que coincidan con la búsqueda.
              </div>
            )}
          </div>
        </div>

        {/* RIGHT 5 COLS: SHOPPING CART & CHECKOUT TERMINAL */}
        <div className="lg:col-span-5 bg-slate-900/90 rounded-2xl border border-slate-800 p-5 shadow-lg flex flex-col justify-between space-y-4">
          <div>
            {/* Cart Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <ShoppingCart className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-bold text-white">Orden de Compra / Carrito</h3>
                <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-xs font-bold">
                  {cart.reduce((s, i) => s + i.quantity, 0)} items
                </span>
              </div>

              {cart.length > 0 && (
                <button
                  onClick={handleClearCart}
                  className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Vaciar</span>
                </button>
              )}
            </div>

            {/* Optional Customer Name */}
            <div className="mt-3">
              <div className="relative">
                <User className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Nombre del Cliente (Opcional)..."
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-slate-800 text-slate-200 placeholder-slate-500 text-xs pl-8 pr-3 py-1.5 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Cart Items List */}
            <div className="mt-3 space-y-2 max-h-[220px] overflow-y-auto pr-1 divide-y divide-slate-800/60">
              {cart.map((item) => (
                <div key={item.product.id} className="pt-2 first:pt-0 flex items-center justify-between text-xs gap-2">
                  <div className="flex-1 min-w-0">
                    <span className="font-bold text-white block truncate">{item.product.name}</span>
                    <span className="text-[10px] text-slate-400">
                      ${item.unitPrice.toFixed(2)} c/u
                    </span>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center space-x-1.5 bg-slate-800 px-2 py-1 rounded-xl border border-slate-700">
                    <button
                      onClick={() => handleUpdateQuantity(item.product.id, -1)}
                      className="text-slate-400 hover:text-white p-0.5"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-bold text-white text-xs px-1">{item.quantity}</span>
                    <button
                      onClick={() => handleUpdateQuantity(item.product.id, 1)}
                      className="text-slate-400 hover:text-white p-0.5"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Subtotal & Delete */}
                  <div className="text-right shrink-0">
                    <span className="font-bold text-emerald-400 block">${item.subtotal.toFixed(2)}</span>
                  </div>

                  <button
                    onClick={() => handleRemoveFromCart(item.product.id)}
                    className="text-slate-500 hover:text-rose-400 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {cart.length === 0 && (
                <div className="py-8 text-center text-slate-500 text-xs space-y-1">
                  <ShoppingCart className="w-8 h-8 text-slate-700 mx-auto" />
                  <p>El carrito está vacío.</p>
                  <p className="text-[10px] text-slate-600">Seleccione productos del catálogo a la izquierda para iniciar la venta.</p>
                </div>
              )}
            </div>
          </div>

          {/* Checkout Controls */}
          <div className="space-y-3 border-t border-slate-800 pt-3">
            {/* Discount & Tax Options */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="block text-slate-400 text-[11px] mb-1">Descuento ($)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={discountAmount || ''}
                  onChange={(e) => setDiscountAmount(Number(e.target.value))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-1.5 text-white font-semibold focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-[11px] mb-1">Impuesto ({settings.taxName} {settings.taxRate}%)</label>
                <button
                  type="button"
                  onClick={() => setIncludeTax(!includeTax)}
                  className={`w-full py-1.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-between transition-colors ${
                    includeTax 
                      ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300' 
                      : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  <span>+{settings.taxRate}% {settings.taxName}</span>
                  <input type="checkbox" checked={includeTax} onChange={() => {}} className="pointer-events-none" />
                </button>
              </div>
            </div>

            {/* Subtotal & Total Display */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal:</span>
                <span>{formatCurrency(rawSubtotal, settings)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-rose-400">
                  <span>Descuento Aplicado:</span>
                  <span>-{formatCurrency(discount, settings)}</span>
                </div>
              )}
              {tax > 0 && (
                <div className="flex justify-between text-slate-400">
                  <span>{settings.taxName} ({settings.taxRate}%):</span>
                  <span>+{formatCurrency(tax, settings)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline text-base font-bold text-white border-t border-slate-800 pt-1.5 mt-1">
                <span>TOTAL A COBRAR:</span>
                <span className="text-emerald-400 font-extrabold text-sm sm:text-base text-right">
                  {formatCurrency(total, settings, { showSecondary: true, compact: true })}
                </span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div>
              <label className="block text-slate-400 text-[11px] mb-1.5 font-medium">Método de Pago</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('efectivo')}
                  className={`py-2 px-2 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center space-y-1 transition-all ${
                    paymentMethod === 'efectivo'
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  <Banknote className="w-4 h-4" />
                  <span>Efectivo</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('tarjeta')}
                  className={`py-2 px-2 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center space-y-1 transition-all ${
                    paymentMethod === 'tarjeta'
                      ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Tarjeta</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('transferencia')}
                  className={`py-2 px-2 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center space-y-1 transition-all ${
                    paymentMethod === 'transferencia'
                      ? 'bg-blue-500/20 border-blue-500 text-blue-300'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                  <span>Transfer.</span>
                </button>
              </div>
            </div>

            {/* Cash Paid & Change Calculator */}
            {paymentMethod === 'efectivo' && cart.length > 0 && (
              <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/80 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs text-slate-300 font-medium shrink-0">Monto Recibido ($):</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder={total > 0 ? total.toFixed(2) : '0.00'}
                    value={amountPaidInput}
                    onChange={(e) => setAmountPaidInput(e.target.value)}
                    className="w-32 bg-slate-900 border border-slate-600 rounded-lg px-2.5 py-1 text-white font-bold text-right text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* Quick Preset Cash Buttons */}
                <div className="flex items-center space-x-1 justify-end">
                  <button
                    type="button"
                    onClick={() => setAmountPaidInput(total.toString())}
                    className="px-2 py-0.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-[10px] rounded font-semibold"
                  >
                    Exacto
                  </button>
                  <button
                    type="button"
                    onClick={() => setAmountPaidInput((Math.ceil(total / 50) * 50).toString())}
                    className="px-2 py-0.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-[10px] rounded font-semibold"
                  >
                    $50
                  </button>
                  <button
                    type="button"
                    onClick={() => setAmountPaidInput((Math.ceil(total / 100) * 100).toString())}
                    className="px-2 py-0.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-[10px] rounded font-semibold"
                  >
                    $100
                  </button>
                  <button
                    type="button"
                    onClick={() => setAmountPaidInput('500')}
                    className="px-2 py-0.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-[10px] rounded font-semibold"
                  >
                    $500
                  </button>
                </div>

                {/* Change indicator */}
                {amountPaidNum > 0 && (
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-700">
                    <span className="text-slate-400">Cambio a entregar:</span>
                    <span className={`font-bold text-sm ${amountPaidNum >= total ? 'text-emerald-400' : 'text-rose-400'}`}>
                      ${changeDue.toFixed(2)}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Complete Sale CTA Button */}
            <button
              disabled={!isSaleValid}
              onClick={handleCheckout}
              className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 disabled:opacity-40 text-white font-bold rounded-xl text-xs transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center space-x-2 active:scale-95 cursor-pointer"
            >
              <Zap className="w-4 h-4 fill-current" />
              <span>
                {cart.length === 0
                  ? 'Agregue productos para cobrar'
                  : `PROCESAR VENTA ($${total.toFixed(2)})`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
