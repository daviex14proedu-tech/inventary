import React, { useState } from 'react';
import { SaleReceipt, CompanySettings } from '../../types';
import { formatCurrency } from '../../utils/storage';
import { X, Printer, Check, ShoppingBag, Store, Copy } from 'lucide-react';

interface SaleReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  receipt: SaleReceipt | null;
  settings?: CompanySettings;
}

export const SaleReceiptModal: React.FC<SaleReceiptModalProps> = ({
  isOpen,
  onClose,
  receipt,
  settings,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !receipt) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleCopyText = () => {
    let text = `=================================\n`;
    text += `  ${settings?.businessName || 'CONTROL PYME - POS'}  \n`;
    if (settings?.taxIdNumber) text += `  ${settings.taxIdLabel}: ${settings.taxIdNumber}  \n`;
    text += `=================================\n`;
    text += `Ticket #: ${receipt.id}\n`;
    text += `Fecha: ${receipt.date} ${new Date(receipt.timestamp).toLocaleTimeString('es-MX')}\n`;
    if (receipt.customerName) text += `Cliente: ${receipt.customerName}\n`;
    text += `---------------------------------\n`;
    receipt.items.forEach(item => {
      text += `${item.product.name} x${item.quantity}\n`;
      text += `  @ ${formatCurrency(item.unitPrice, settings)} = ${formatCurrency(item.subtotal, settings)}\n`;
    });
    text += `---------------------------------\n`;
    text += `Subtotal:  ${formatCurrency(receipt.subtotal, settings)}\n`;
    if (receipt.discount > 0) text += `Descuento: -${formatCurrency(receipt.discount, settings)}\n`;
    if (receipt.tax > 0) text += `${settings?.taxName || 'Impuesto'}: +${formatCurrency(receipt.tax, settings)}\n`;
    text += `TOTAL:     ${formatCurrency(receipt.total, settings)}\n`;
    if (settings?.enableSecondaryCurrency) {
      text += `TOTAL (USD): ${formatCurrency(receipt.total, settings, { showSecondary: true })}\n`;
    }
    text += `Pago (${receipt.paymentMethod.toUpperCase()}): ${formatCurrency(receipt.amountPaid, settings)}\n`;
    if (receipt.paymentMethod === 'efectivo') {
      text += `Cambio:    ${formatCurrency(receipt.changeDue, settings)}\n`;
    }
    text += `=================================\n`;
    text += `  ¡Gracias por su compra!        \n`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-5 text-white shadow-2xl my-8">
        {/* Header Controls */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 print:hidden">
          <div className="flex items-center space-x-2">
            <Store className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-bold text-white">Comprobante de Venta</h3>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopyText}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl flex items-center space-x-1"
              title="Copiar texto de ticket"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copiado' : 'Copiar'}</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md flex items-center space-x-1"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Paper Ticket */}
        <div className="bg-white text-slate-900 p-6 rounded-xl shadow-inner font-mono text-xs space-y-4 max-w-xs mx-auto border border-slate-200">
          <div className="text-center space-y-1 border-b border-dashed border-slate-300 pb-3">
            <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center mx-auto font-bold mb-1">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <h2 className="font-bold text-sm tracking-wider uppercase text-slate-900">
              {settings?.businessName || 'ControlPyme Store'}
            </h2>
            <p className="text-[10px] text-slate-500">
              {settings?.taxIdLabel || 'RFC'}: {settings?.taxIdNumber || 'XAXX010101000'} | {settings?.flagEmoji} {settings?.countryName || 'México'}
            </p>
            <p className="text-[10px] text-slate-600">Ticket #: <strong className="text-slate-900">{receipt.id}</strong></p>
            <p className="text-[10px] text-slate-500">{receipt.date} — {new Date(receipt.timestamp).toLocaleTimeString('es-MX')}</p>
            {receipt.customerName && (
              <p className="text-[11px] font-semibold text-indigo-900 mt-1">Cliente: {receipt.customerName}</p>
            )}
          </div>

          {/* Items */}
          <div className="space-y-2 border-b border-dashed border-slate-300 pb-3">
            {receipt.items.map((item, idx) => (
              <div key={idx} className="flex items-start justify-between text-[11px]">
                <div>
                  <span className="font-bold block text-slate-900">{item.product.name}</span>
                  <span className="text-[10px] text-slate-500">
                    {item.quantity} x {formatCurrency(item.unitPrice, settings)}
                  </span>
                </div>
                <span className="font-bold text-slate-900">{formatCurrency(item.subtotal, settings)}</span>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="space-y-1 text-[11px] pt-1">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal:</span>
              <span>{formatCurrency(receipt.subtotal, settings)}</span>
            </div>
            {receipt.discount > 0 && (
              <div className="flex justify-between text-rose-600">
                <span>Descuento:</span>
                <span>-{formatCurrency(receipt.discount, settings)}</span>
              </div>
            )}
            {receipt.tax > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>{settings?.taxName || 'Impuesto'} ({settings?.taxRate || 16}%):</span>
                <span>+{formatCurrency(receipt.tax, settings)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-bold text-slate-900 border-t border-slate-300 pt-1.5 mt-1">
              <span>TOTAL:</span>
              <span>{formatCurrency(receipt.total, settings)}</span>
            </div>
            {settings?.enableSecondaryCurrency && (
              <div className="flex justify-between text-[10px] font-bold text-indigo-700 bg-indigo-50 p-1 rounded">
                <span>Ref. {settings.secondaryCurrency.code}:</span>
                <span>{formatCurrency(receipt.total / settings.exchangeRate, undefined, { compact: true })}</span>
              </div>
            )}
          </div>

          {/* Payment breakdown */}
          <div className="bg-slate-50 p-2.5 rounded border border-slate-200 text-[10px] space-y-1">
            <div className="flex justify-between text-slate-700">
              <span>Forma de Pago:</span>
              <span className="font-bold uppercase text-slate-900">{receipt.paymentMethod}</span>
            </div>
            <div className="flex justify-between text-slate-700">
              <span>Monto Recibido:</span>
              <span className="font-bold text-slate-900">{formatCurrency(receipt.amountPaid, settings)}</span>
            </div>
            {receipt.paymentMethod === 'efectivo' && (
              <div className="flex justify-between text-emerald-700 font-bold border-t border-slate-200 pt-1">
                <span>Cambio:</span>
                <span>{formatCurrency(receipt.changeDue, settings)}</span>
              </div>
            )}
          </div>

          {/* Footer Note */}
          <div className="text-center pt-2 text-[10px] text-slate-400 italic">
            ¡Gracias por su preferencia!
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs transition-colors"
        >
          Cerrar e Iniciar Nueva Venta
        </button>
      </div>
    </div>
  );
};
