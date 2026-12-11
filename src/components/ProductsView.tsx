import React, { useState } from 'react';
import { Product, CompanySettings } from '../types';
import { formatCurrency } from '../utils/storage';
import { 
  Search, 
  Filter, 
  Plus, 
  Edit3, 
  Trash2, 
  AlertTriangle, 
  Grid, 
  List, 
  ArrowUpDown, 
  Download,
  PlusCircle,
  MinusCircle
} from 'lucide-react';

interface ProductsViewProps {
  products: Product[];
  settings: CompanySettings;
  onOpenNewProduct: () => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onQuickMovement: (productId: string, defaultType: 'in_purchase' | 'out_sale') => void;
}

export const ProductsView: React.FC<ProductsViewProps> = ({
  products,
  settings,
  onOpenNewProduct,
  onEditProduct,
  onDeleteProduct,
  onQuickMovement,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'normal' | 'low' | 'out'>('all');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [sortBy, setSortBy] = useState<'name' | 'stock' | 'price'>('name');

  // Categories list
  const categories = Array.from(new Set(products.map(p => p.category)));

  // Filter logic
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;

    let matchesStock = true;
    if (stockFilter === 'normal') matchesStock = p.currentStock > p.minStock;
    if (stockFilter === 'low') matchesStock = p.currentStock <= p.minStock && p.currentStock > 0;
    if (stockFilter === 'out') matchesStock = p.currentStock === 0;

    return matchesSearch && matchesCategory && matchesStock;
  });

  // Sort logic
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'stock') return a.currentStock - b.currentStock;
    if (sortBy === 'price') return b.sellingPrice - a.sellingPrice;
    return 0;
  });

  // Export CSV of products catalog
  const handleExportCSV = () => {
    const headers = ['SKU', 'Nombre', 'Categoria', 'Unidad', 'Costo', 'Precio Venta', 'Stock Actual', 'Stock Minimo', 'Ubicacion', 'Proveedor'];
    const rows = sortedProducts.map(p => [
      p.sku,
      `"${p.name.replace(/"/g, '""')}"`,
      p.category,
      p.unit,
      p.costPrice,
      p.sellingPrice,
      p.currentStock,
      p.minStock,
      `"${(p.location || '').replace(/"/g, '""')}"`,
      `"${(p.supplierName || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `inventario_productos_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Search Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-md">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">Catálogo de Productos & Stock</h2>
          <p className="text-xs text-slate-400">Administre precios, umbrales mínimos y ubicaciones de inventario.</p>
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto justify-end">
          <button
            onClick={handleExportCSV}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 transition-colors flex items-center space-x-1.5"
          >
            <Download className="w-4 h-4" />
            <span>CSV</span>
          </button>
          <button
            onClick={onOpenNewProduct}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md shadow-indigo-600/30 transition-all flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Producto</span>
          </button>
        </div>
      </div>

      {/* Filter and View Toggle Controls */}
      <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
            <input
              type="text"
              placeholder="Buscar por Nombre, SKU o Categoría..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-800 text-white placeholder-slate-500 text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <Filter className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-slate-800 text-slate-200 text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500 appearance-none"
            >
              <option value="all">Todas las Categorías</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Stock Filter */}
          <div>
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value as any)}
              className="w-full bg-slate-800 text-slate-200 text-xs px-3 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">Todos los Niveles de Stock</option>
              <option value="normal">En Stock Óptimo</option>
              <option value="low">Stock Bajo (Alerta)</option>
              <option value="out">Agotado (0 Unidades)</option>
            </select>
          </div>

          {/* Sorting & Layout mode */}
          <div className="flex items-center justify-between space-x-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full bg-slate-800 text-slate-200 text-xs px-3 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500"
            >
              <option value="name">Ordenar por Nombre</option>
              <option value="stock">Ordenar por Stock</option>
              <option value="price">Ordenar por Precio</option>
            </select>

            <div className="flex items-center space-x-1 bg-slate-800 p-1 rounded-xl border border-slate-700">
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg text-slate-300 transition-colors ${viewMode === 'table' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-700'}`}
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg text-slate-300 transition-colors ${viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-700'}`}
              >
                <Grid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-400 flex items-center justify-between pt-1">
          <span>Mostrando {sortedProducts.length} de {products.length} productos</span>
          {stockFilter !== 'all' && (
            <button 
              onClick={() => { setStockFilter('all'); setSelectedCategory('all'); setSearchTerm(''); }}
              className="text-indigo-400 hover:underline"
            >
              Limpiar Filtros
            </button>
          )}
        </div>
      </div>

      {/* Table View */}
      {viewMode === 'table' ? (
        <div className="bg-slate-900/90 rounded-2xl border border-slate-800 shadow-md overflow-hidden">
          <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
            <table className="w-full text-left text-xs text-slate-300 border-collapse">
              <thead className="bg-slate-800 sticky top-0 z-10 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800 shadow-sm">
                <tr>
                  <th className="px-4 py-3">SKU / Producto</th>
                  <th className="px-4 py-3">Categoría</th>
                  <th className="px-4 py-3 text-right">Costo</th>
                  <th className="px-4 py-3 text-right">Precio Venta</th>
                  <th className="px-4 py-3 text-center">Stock Actual</th>
                  <th className="px-4 py-3">Ubicación</th>
                  <th className="px-4 py-3 text-center">Acciones Rápidas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {sortedProducts.map((p) => {
                  const isLow = p.currentStock <= p.minStock;
                  const isOut = p.currentStock === 0;

                  return (
                    <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3 font-medium text-slate-200">
                        <div className="flex items-center space-x-2">
                          <div>
                            <span className="font-bold text-white block">{p.name}</span>
                            <span className="text-[10px] text-slate-500 font-mono">SKU: {p.sku}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-300">
                        <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-[11px]">
                          {p.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-slate-300">
                        {formatCurrency(p.costPrice, settings)}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-emerald-400">
                        {formatCurrency(p.sellingPrice, settings, { showSecondary: true, compact: true })}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold text-xs ${
                          isOut
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : isLow
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        }`}>
                          {isLow && <AlertTriangle className="w-3 h-3" />}
                          {p.currentStock} {p.unit}
                        </span>
                        <span className="text-[10px] text-slate-500 block mt-0.5">Mín: {p.minStock}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-400">
                        {p.location || 'N/D'}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center space-x-1">
                          {/* Quick Entry */}
                          <button
                            onClick={() => onQuickMovement(p.id, 'in_purchase')}
                            title="Entrada rápida de stock"
                            className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg transition-colors"
                          >
                            <PlusCircle className="w-4 h-4" />
                          </button>
                          {/* Quick Exit */}
                          <button
                            onClick={() => onQuickMovement(p.id, 'out_sale')}
                            title="Salida rápida de stock"
                            className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg transition-colors"
                          >
                            <MinusCircle className="w-4 h-4" />
                          </button>
                          {/* Edit */}
                          <button
                            onClick={() => onEditProduct(p)}
                            title="Editar producto"
                            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          {/* Delete */}
                          <button
                            onClick={() => onDeleteProduct(p.id)}
                            title="Eliminar producto"
                            className="p-1.5 bg-slate-800 hover:bg-rose-900/30 text-rose-400 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {sortedProducts.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                      No se encontraron productos con los filtros seleccionados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedProducts.map((p) => {
            const isLow = p.currentStock <= p.minStock;
            const isOut = p.currentStock === 0;

            return (
              <div
                key={p.id}
                className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 shadow-md flex flex-col justify-between hover:border-slate-700 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">SKU: {p.sku}</span>
                      <h3 className="font-bold text-white text-sm mt-0.5">{p.name}</h3>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] text-slate-300 whitespace-nowrap">
                      {p.category}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 bg-slate-800/40 p-3 rounded-xl border border-slate-800/80">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Costo / Venta</span>
                      <span className="text-xs font-semibold text-slate-300">
                        ${p.costPrice.toFixed(2)} / <span className="text-emerald-400 font-bold">${p.sellingPrice.toFixed(2)}</span>
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Stock Actual</span>
                      <span className={`text-xs font-bold ${
                        isOut ? 'text-rose-400' : isLow ? 'text-amber-400' : 'text-emerald-400'
                      }`}>
                        {p.currentStock} {p.unit} (Mín: {p.minStock})
                      </span>
                    </div>
                  </div>

                  {p.location && (
                    <p className="text-[11px] text-slate-400 mt-2">
                      📍 Ubicación: <span className="text-slate-300">{p.location}</span>
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => onQuickMovement(p.id, 'in_purchase')}
                      className="px-2.5 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg text-xs font-semibold transition-colors flex items-center space-x-1"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Entrada</span>
                    </button>
                    <button
                      onClick={() => onQuickMovement(p.id, 'out_sale')}
                      className="px-2.5 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg text-xs font-semibold transition-colors flex items-center space-x-1"
                    >
                      <MinusCircle className="w-3.5 h-3.5" />
                      <span>Salida</span>
                    </button>
                  </div>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => onEditProduct(p)}
                      className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteProduct(p.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
