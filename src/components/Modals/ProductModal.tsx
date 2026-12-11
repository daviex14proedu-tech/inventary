import React, { useState, useEffect } from 'react';
import { Product, Supplier, UnitType } from '../../types';
import { X, Package, DollarSign, MapPin, Truck } from 'lucide-react';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: Partial<Product> & { name: string; sku: string; category: string }) => void;
  initialProduct?: Product | null;
  suppliers: Supplier[];
}

export const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialProduct,
  suppliers,
}) => {
  const [formData, setFormData] = useState<Partial<Product>>({
    sku: '',
    name: '',
    category: 'General',
    unit: 'unidades',
    costPrice: 0,
    sellingPrice: 0,
    currentStock: 0,
    minStock: 5,
    location: '',
    supplierId: '',
    supplierName: '',
    notes: '',
  });

  useEffect(() => {
    if (initialProduct) {
      setFormData(initialProduct);
    } else {
      setFormData({
        sku: `PROD-${Math.floor(Math.random() * 900 + 100)}`,
        name: '',
        category: 'General',
        unit: 'unidades',
        costPrice: 0,
        sellingPrice: 0,
        currentStock: 0,
        minStock: 5,
        location: 'Estante A',
        supplierId: '',
        supplierName: '',
        notes: '',
      });
    }
  }, [initialProduct, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.sku) return;

    // Find supplier name if supplierId selected
    let supplierName = formData.supplierName || '';
    if (formData.supplierId) {
      const sup = suppliers.find(s => s.id === formData.supplierId);
      if (sup) supplierName = sup.name;
    }

    onSave({
      ...formData,
      name: formData.name,
      sku: formData.sku,
      category: formData.category || 'General',
      unit: (formData.unit as UnitType) || 'unidades',
      costPrice: Number(formData.costPrice) || 0,
      sellingPrice: Number(formData.sellingPrice) || 0,
      currentStock: Number(formData.currentStock) || 0,
      minStock: Number(formData.minStock) || 5,
      supplierName,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-5 text-white shadow-2xl my-8">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">
              <Package className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">
              {initialProduct ? 'Editar Producto' : 'Agregar Nuevo Producto'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* SKU and Name */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-400 mb-1 font-medium">SKU / Código *</label>
              <input
                type="text"
                required
                placeholder="SKU-001"
                value={formData.sku || ''}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-indigo-500 uppercase"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-slate-400 mb-1 font-medium">Nombre del Producto *</label>
              <input
                type="text"
                required
                placeholder="Ej: Teclado Inalámbrico Ergonomico"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Category & Unit */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 mb-1 font-medium">Categoría *</label>
              <input
                type="text"
                required
                placeholder="Ej: Electrónica, Oficina..."
                value={formData.category || ''}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-medium">Unidad de Medida *</label>
              <select
                value={formData.unit || 'unidades'}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value as UnitType })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="unidades">Unidades</option>
                <option value="kg">Kilogramos (kg)</option>
                <option value="cajas">Cajas</option>
                <option value="litros">Litros</option>
                <option value="metros">Metros</option>
                <option value="paquetes">Paquetes</option>
                <option value="piezas">Piezas</option>
              </select>
            </div>
          </div>

          {/* Prices */}
          <div className="grid grid-cols-2 gap-3 bg-slate-800/40 p-3 rounded-xl border border-slate-800">
            <div>
              <label className="block text-slate-400 mb-1 font-medium flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                Precio de Costo ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.costPrice ?? 0}
                onChange={(e) => setFormData({ ...formData, costPrice: Number(e.target.value) })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-emerald-400 mb-1 font-medium flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                Precio de Venta ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.sellingPrice ?? 0}
                onChange={(e) => setFormData({ ...formData, sellingPrice: Number(e.target.value) })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-bold"
              />
            </div>
          </div>

          {/* Stock Levels */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 mb-1 font-medium">Stock Inicial / Actual</label>
              <input
                type="number"
                min="0"
                value={formData.currentStock ?? 0}
                onChange={(e) => setFormData({ ...formData, currentStock: Number(e.target.value) })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-amber-400 mb-1 font-medium">Stock Mínimo (Alerta)</label>
              <input
                type="number"
                min="1"
                value={formData.minStock ?? 5}
                onChange={(e) => setFormData({ ...formData, minStock: Number(e.target.value) })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Location & Supplier */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 mb-1 font-medium flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                Ubicación en Bodega
              </label>
              <input
                type="text"
                placeholder="Ej: Estante B-3"
                value={formData.location || ''}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-medium flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-slate-400" />
                Proveedor Habitual
              </label>
              <select
                value={formData.supplierId || ''}
                onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="">-- Sin proveedor --</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-slate-400 mb-1 font-medium">Notas / Observaciones</label>
            <textarea
              rows={2}
              placeholder="Especificaciones técnicas, marca o detalles..."
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold shadow-md shadow-indigo-600/30"
            >
              {initialProduct ? 'Guardar Cambios' : 'Crear Producto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
