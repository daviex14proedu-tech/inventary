import React from 'react';
import { Product, StockMovement, CompanySettings } from '../../types';
import { getDailySummary, formatCurrency } from '../../utils/storage';
import { X, Printer, Package } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface PrintableReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  date: string;
  movements: StockMovement[];
  aiSummaryMarkdown?: string | null;
  settings?: CompanySettings;
}

export const PrintableReportModal: React.FC<PrintableReportModalProps> = ({
  isOpen,
  onClose,
  date,
  movements,
  aiSummaryMarkdown,
  settings,
}) => {
  if (!isOpen) return null;

  const stats = getDailySummary(date);
  const dayMovements = movements.filter((m) => m.date === date);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl p-6 space-y-6 text-white shadow-2xl my-8">
        {/* Modal Controls (Hidden during actual print via print styles) */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 print:hidden">
          <div className="flex items-center space-x-2">
            <Printer className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white">Vista Previa de Impresión - Reporte Diario</h3>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md flex items-center space-x-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / Guardar en PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Paper Document Container */}
        <div id="printable-report" className="bg-white text-slate-900 p-8 rounded-xl shadow-inner text-xs space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-300 pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold">
                <Package className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900">
                  {settings?.businessName || 'ControlPyme'} — Reporte Diario
                </h1>
                <p className="text-slate-500">
                  {settings?.taxIdLabel || 'RFC'}: {settings?.taxIdNumber || 'XAXX010101000'} | {settings?.flagEmoji} {settings?.countryName || 'México'}
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-slate-700 block">FECHA DE REPORTE: {date}</span>
              <span className="text-[10px] text-slate-400">Impreso: {new Date().toLocaleString('es-MX')}</span>
            </div>
          </div>

          {/* Key Metrics Table */}
          <div>
            <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Resumen Financiero del Día</h2>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="p-3 bg-slate-100 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 block uppercase font-medium">Entradas</span>
                <span className="text-sm font-bold text-slate-800">{formatCurrency(stats.totalInValue, settings)}</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">{stats.totalInCount} uds.</span>
              </div>
              <div className="p-3 bg-slate-100 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 block uppercase font-medium">Ventas</span>
                <span className="text-sm font-bold text-indigo-700">{formatCurrency(stats.totalOutSalesValue, settings)}</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">{stats.totalOutCount} uds.</span>
              </div>
              <div className="p-3 bg-slate-100 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 block uppercase font-medium">Margen Est.</span>
                <span className="text-sm font-bold text-emerald-700">{formatCurrency(stats.netMargin, settings)}</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">Utilidad Bruta</span>
              </div>
              <div className="p-3 bg-slate-100 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 block uppercase font-medium">Operaciones</span>
                <span className="text-sm font-bold text-slate-800">{stats.movementCount}</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">Movimientos</span>
              </div>
            </div>
          </div>

          {/* AI Executive Report (if present) */}
          {aiSummaryMarkdown && (
            <div className="border border-indigo-200 bg-indigo-50/50 p-4 rounded-xl space-y-2">
              <h2 className="text-xs font-bold text-indigo-900 uppercase tracking-wider border-b border-indigo-200 pb-1">
                Análisis Ejecutivo y Recomendaciones
              </h2>
              <div className="text-slate-800 leading-relaxed text-[11px] prose max-w-none">
                <ReactMarkdown>{aiSummaryMarkdown}</ReactMarkdown>
              </div>
            </div>
          )}

          {/* Movement Log */}
          <div>
            <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Kardex Detallado de Transacciones
            </h2>
            <table className="w-full text-left border-collapse border border-slate-200 text-[11px]">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <th className="p-2 border-r border-slate-200">Hora</th>
                  <th className="p-2 border-r border-slate-200">Tipo</th>
                  <th className="p-2 border-r border-slate-200">Producto</th>
                  <th className="p-2 border-r border-slate-200 text-right">Cant.</th>
                  <th className="p-2 border-r border-slate-200 text-right">Unitario</th>
                  <th className="p-2 border-r border-slate-200 text-right">Total ($)</th>
                  <th className="p-2">Referencia</th>
                </tr>
              </thead>
              <tbody>
                {dayMovements.map((m, idx) => (
                  <tr key={idx} className="border-b border-slate-200">
                    <td className="p-2 border-r border-slate-200 font-mono">
                      {new Date(m.timestamp).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="p-2 border-r border-slate-200 font-semibold">
                      {m.direction === 'in' ? 'Entrada' : 'Salida'} ({m.type})
                    </td>
                    <td className="p-2 border-r border-slate-200 font-medium">
                      {m.productName} <span className="text-slate-400">({m.productSku})</span>
                    </td>
                    <td className="p-2 border-r border-slate-200 text-right font-bold">
                      {m.direction === 'in' ? `+${m.quantity}` : `-${m.quantity}`}
                    </td>
                    <td className="p-2 border-r border-slate-200 text-right">
                      {formatCurrency(m.direction === 'in' ? m.unitCost : m.unitPrice, settings)}
                    </td>
                    <td className="p-2 border-r border-slate-200 text-right font-bold">
                      {formatCurrency(m.totalValue, settings)}
                    </td>
                    <td className="p-2 font-mono text-[10px] text-slate-600">
                      {m.referenceNumber}
                    </td>
                  </tr>
                ))}
                {dayMovements.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-4 text-center text-slate-400 italic">
                      Sin movimientos en la fecha.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Signatures */}
          <div className="pt-8 grid grid-cols-2 gap-8 text-center text-slate-500 text-[10px] border-t border-slate-200 mt-8">
            <div>
              <div className="border-b border-slate-400 w-48 mx-auto mb-1"></div>
              <span>Firma Encargado de Almacén</span>
            </div>
            <div>
              <div className="border-b border-slate-400 w-48 mx-auto mb-1"></div>
              <span>Firma Gerencia / Supervisión</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
