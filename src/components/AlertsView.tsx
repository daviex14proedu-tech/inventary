import React, { useState } from 'react';
import { Product, Supplier } from '../types';
import { 
  AlertOctagon, 
  ShoppingCart, 
  Copy, 
  Check, 
  Send, 
  Truck, 
  CheckCircle, 
  PlusCircle 
} from 'lucide-react';

interface AlertsViewProps {
  products: Product[];
  suppliers: Supplier[];
  onQuickMovement: (productId: string, defaultType: 'in_purchase') => void;
}

export const AlertsView: React.FC<AlertsViewProps> = ({
  products,
  suppliers,
  onQuickMovement,
}) => {
  const [copiedDraft, setCopiedDraft] = useState<boolean>(false);
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>('all');

  // Low stock products
  const lowStockProducts = products.filter((p) => p.currentStock <= p.minStock);

  const filteredLowStock = lowStockProducts.filter((p) => {
    if (selectedSupplierId === 'all') return true;
    return p.supplierId === selectedSupplierId;
  });

  // Calculate suggested purchase amounts: (minStock * 2) - currentStock
  const reorderList = filteredLowStock.map((p) => {
    const suggestedQty = Math.max(1, p.minStock * 2 - p.currentStock);
    const estimatedCost = suggestedQty * p.costPrice;
    return {
      product: p,
      suggestedQty,
      estimatedCost,
    };
  });

  const totalEstimatedRestockCost = reorderList.reduce((sum, item) => sum + item.estimatedCost, 0);

  // Generate Purchase Order Draft Text
  const generatePODraft = () => {
    let draft = `📋 *ORDEN DE COMPRA Y REPOSICIÓN DE STOCK*\n`;
    draft += `Fecha: ${new Date().toLocaleDateString('es-MX')}\n`;
    draft += `-----------------------------------------------\n\n`;

    reorderList.forEach((item, idx) => {
      draft += `${idx + 1}. *${item.product.name}* (SKU: ${item.product.sku})\n`;
      draft += `   - Stock Actual: ${item.product.currentStock} ${item.product.unit}\n`;
      draft += `   - Cantidad a Solicitar: *${item.suggestedQty} ${item.product.unit}*\n`;
      draft += `   - Costo Est. Unitario: $${item.product.costPrice.toFixed(2)}\n\n`;
    });

    draft += `-----------------------------------------------\n`;
    draft += `*COSTO TOTAL ESTIMADO: $${totalEstimatedRestockCost.toFixed(2)}*\n`;
    return draft;
  };

  const handleCopyPODraft = () => {
    const draftText = generatePODraft();
    navigator.clipboard.writeText(draftText);
    setCopiedDraft(true);
    setTimeout(() => setCopiedDraft(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-md">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            Control de Reposición y Stock Crítico
            <AlertOctagon className="w-5 h-5 text-amber-400" />
          </h2>
          <p className="text-xs text-slate-400">
            Productos igual o por debajo del stock mínimo. Genere borradores de órdenes de compra para sus proveedores.
          </p>
        </div>

        {lowStockProducts.length > 0 && (
          <button
            onClick={handleCopyPODraft}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl shadow-md transition-all flex items-center space-x-1.5"
          >
            {copiedDraft ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedDraft ? '¡Borrador Copiado!' : 'Copiar Orden de Compra'}</span>
          </button>
        )}
      </div>

      {/* Supplier Filter */}
      {lowStockProducts.length > 0 && (
        <div className="flex items-center space-x-3 bg-slate-900/90 p-4 rounded-xl border border-slate-800 text-xs text-slate-300">
          <Truck className="w-4 h-4 text-indigo-400 shrink-0" />
          <span>Filtrar por Proveedor:</span>
          <select
            value={selectedSupplierId}
            onChange={(e) => setSelectedSupplierId(e.target.value)}
            className="bg-slate-800 text-white px-3 py-1.5 rounded-lg border border-slate-700 focus:outline-none"
          >
            <option value="all">Todos los Proveedores ({lowStockProducts.length})</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
      )}

      {/* Main Content */}
      {reorderList.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Reorder Table */}
          <div className="lg:col-span-2 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-md overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-200">
                Lista de Productos a Reaprovisionar ({reorderList.length})
              </h3>
              <span className="text-xs text-amber-400 font-bold">
                Costo Est.: ${totalEstimatedRestockCost.toFixed(2)}
              </span>
            </div>

            <div className="overflow-x-auto max-h-[480px] overflow-y-auto">
              <table className="w-full text-left text-xs text-slate-300 border-collapse">
                <thead className="bg-slate-800 sticky top-0 z-10 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800 shadow-sm">
                  <tr>
                    <th className="px-4 py-3">Producto / SKU</th>
                    <th className="px-4 py-3 text-center">Stock / Mín.</th>
                    <th className="px-4 py-3 text-center">Pedido Sugerido</th>
                    <th className="px-4 py-3 text-right">Inversión Est.</th>
                    <th className="px-4 py-3 text-center">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {reorderList.map(({ product: p, suggestedQty, estimatedCost }) => (
                    <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3">
                        <span className="font-bold text-white block">{p.name}</span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          SKU: {p.sku} | Proveedor: {p.supplierName || 'Sin asignar'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-0.5 rounded font-bold ${
                          p.currentStock === 0 ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
                        }`}>
                          {p.currentStock} {p.unit}
                        </span>
                        <span className="text-[10px] text-slate-500 block mt-0.5">Mín: {p.minStock}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="px-2.5 py-1 bg-indigo-500/20 text-indigo-300 font-bold rounded-lg border border-indigo-500/30">
                          +{suggestedQty} {p.unit}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-slate-100">
                        ${estimatedCost.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => onQuickMovement(p.id, 'in_purchase')}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg text-xs transition-colors inline-flex items-center space-x-1"
                        >
                          <PlusCircle className="w-3.5 h-3.5" />
                          <span>Registrar Entrada</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* PO Preview Draft Card */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 shadow-md flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <ShoppingCart className="w-4 h-4 text-amber-400" />
                  Borrador para Proveedor
                </h3>
                <button
                  onClick={handleCopyPODraft}
                  className="p-1.5 text-slate-300 hover:text-white bg-slate-800 rounded transition-colors"
                  title="Copiar texto de orden"
                >
                  {copiedDraft ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>

              <div className="mt-3 bg-slate-950 p-4 rounded-xl border border-slate-800 text-[11px] font-mono text-slate-300 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
                {generatePODraft()}
              </div>
            </div>

            <button
              onClick={handleCopyPODraft}
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-all flex items-center justify-center space-x-2 shadow-md"
            >
              <Send className="w-4 h-4" />
              <span>Copiar para enviar por WhatsApp / Email</span>
            </button>
          </div>
        </div>
      ) : (
        /* Empty State */
        <div className="bg-slate-900/90 p-12 rounded-2xl border border-slate-800 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/20">
            <CheckCircle className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">¡Excelente! El inventario está saludable</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Ningún producto se encuentra por debajo del umbral de stock mínimo configurado.
          </p>
        </div>
      )}
    </div>
  );
};
