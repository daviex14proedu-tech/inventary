import React, { useState, useEffect } from 'react';
import { Product, MovementType } from '../../types';
import { X, ArrowLeftRight, ArrowDownLeft, ArrowUpRight, DollarSign, Calculator } from 'lucide-react';

interface MovementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    productId: string;
    type: MovementType;
    quantity: number;
    unitCost?: number;
    unitPrice?: number;
    referenceNumber: string;
    notes?: string;
  }) => void;
  products: Product[];
  defaultProductId?: string;
  defaultType?: MovementType;
}

export const MovementModal: React.FC<MovementModalProps> = ({
  isOpen,
  onClose,
  onSave,
  products,
  defaultProductId,
  defaultType = 'out_sale',
}) => {
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [movementType, setMovementType] = useState<MovementType>(defaultType);
  const [quantity, setQuantity] = useState<number>(1);
  const [unitCost, setUnitCost] = useState<number>(0);
  const [unitPrice, setUnitPrice] = useState<number>(0);
  const [referenceNumber, setReferenceNumber] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const selectedProduct = products.find((p) => p.id === selectedProductId);

  useEffect(() => {
    if (defaultProductId) {
      setSelectedProductId(defaultProductId);
    } else if (products.length > 0 && !selectedProductId) {
      setSelectedProductId(products[0].id);
    }
  }, [defaultProductId, products, isOpen]);

  useEffect(() => {
    if (defaultType) {
      setMovementType(defaultType);
    }
  }, [defaultType, isOpen]);

  useEffect(() => {
    if (selectedProduct) {
      setUnitCost(selectedProduct.costPrice);
      setUnitPrice(selectedProduct.sellingPrice);
      setReferenceNumber(
        movementType === 'out_sale' 
          ? `FAC-${Math.floor(Math.random() * 9000 + 1000)}`
          : `COMPRA-${Math.floor(Math.random() * 9000 + 1000)}`
      );
    }
  }, [selectedProductId, movementType]);

  if (!isOpen) return null;

  const isInMovement = movementType === 'in_purchase' || movementType === 'return' || (movementType === 'adjustment' && quantity > 0);
  const effectiveCostOrPrice = isInMovement ? unitCost : unitPrice;
  const totalValue = Math.max(0, quantity) * effectiveCostOrPrice;

  // Stock preview calculation
  let newStockLevel = selectedProduct ? selectedProduct.currentStock : 0;
  if (selectedProduct) {
    if (movementType === 'adjustment') {
      newStockLevel += quantity;
    } else if (isInMovement) {
      newStockLevel += quantity;
    } else {
      newStockLevel = Math.max(0, selectedProduct.currentStock - quantity);
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId || quantity <= 0) return;

    onSave({
      productId: selectedProductId,
      type: movementType,
      quantity,
      unitCost,
      unitPrice,
      referenceNumber: referenceNumber || `REF-${Date.now().toString().slice(-4)}`,
      notes,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-5 text-white shadow-2xl my-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">
              <ArrowLeftRight className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">
              Registrar Movimiento de Inventario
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
          {/* Movement Type Radio Selection */}
          <div>
            <label className="block text-slate-400 mb-1.5 font-medium">Tipo de Operación *</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMovementType('out_sale')}
                className={`p-2.5 rounded-xl border text-left flex items-center space-x-2 transition-all ${
                  movementType === 'out_sale'
                    ? 'bg-rose-500/20 border-rose-500 text-rose-300 font-bold'
                    : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <ArrowUpRight className="w-4 h-4 text-rose-400 shrink-0" />
                <div>
                  <span className="block text-xs">Salida por Venta</span>
                  <span className="text-[10px] text-slate-400 block font-normal">Reduce stock disponible</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMovementType('in_purchase')}
                className={`p-2.5 rounded-xl border text-left flex items-center space-x-2 transition-all ${
                  movementType === 'in_purchase'
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold'
                    : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <ArrowDownLeft className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <span className="block text-xs">Entrada por Compra</span>
                  <span className="text-[10px] text-slate-400 block font-normal">Aumenta stock en almacén</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMovementType('out_waste')}
                className={`p-2 rounded-xl border text-left text-xs transition-all ${
                  movementType === 'out_waste'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold'
                    : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:bg-slate-800'
                }`}
              >
                Merma / Daño
              </button>

              <button
                type="button"
                onClick={() => setMovementType('adjustment')}
                className={`p-2 rounded-xl border text-left text-xs transition-all ${
                  movementType === 'adjustment'
                    ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300 font-bold'
                    : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:bg-slate-800'
                }`}
              >
                Ajuste Manual (+ / -)
              </button>
            </div>
          </div>

          {/* Product Select */}
          <div>
            <label className="block text-slate-400 mb-1 font-medium">Seleccionar Producto *</label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-indigo-500 font-medium"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (SKU: {p.sku}) — Stock: {p.currentStock} {p.unit}
                </option>
              ))}
            </select>
          </div>

          {/* Quantity & Price */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 mb-1 font-medium">Cantidad *</label>
              <input
                type="number"
                min="1"
                required
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-medium">
                {isInMovement ? 'Costo Unitario ($)' : 'Precio Venta Unitario ($)'}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={isInMovement ? unitCost : unitPrice}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (isInMovement) setUnitCost(val);
                  else setUnitPrice(val);
                }}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Live Preview Box */}
          {selectedProduct && (
            <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-slate-300">
                <span>Stock Actual: <strong>{selectedProduct.currentStock} {selectedProduct.unit}</strong></span>
                <span>&rarr;</span>
                <span className="text-indigo-300 font-bold">
                  Nuevo Stock: <span className={newStockLevel <= selectedProduct.minStock ? 'text-amber-400' : 'text-emerald-400'}>{newStockLevel} {selectedProduct.unit}</span>
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-300 pt-1 border-t border-slate-800/80">
                <span>Importe Total de la Operación:</span>
                <span className="text-sm font-bold text-white">${totalValue.toFixed(2)}</span>
              </div>
            </div>
          )}

          {/* Reference Number */}
          <div>
            <label className="block text-slate-400 mb-1 font-medium">Comprobante / Nº Referencia</label>
            <input
              type="text"
              placeholder="Ej: Factura #1002, Ticket #401"
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-slate-400 mb-1 font-medium">Notas Adicionales</label>
            <input
              type="text"
              placeholder="Ej: Cliente frecuente, devolución por cambio de talla..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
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
              Confirmar y Registrar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
