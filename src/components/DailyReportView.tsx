import React, { useState } from 'react';
import { Product, StockMovement, CompanySettings } from '../types';
import { getDailySummary, formatDate, formatCurrency } from '../utils/storage';
import { 
  Calendar, 
  Sparkles, 
  Printer, 
  Download, 
  TrendingUp, 
  ArrowDownLeft, 
  ArrowUpRight, 
  AlertTriangle, 
  Copy, 
  Check, 
  FileText 
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface DailyReportViewProps {
  products: Product[];
  movements: StockMovement[];
  settings: CompanySettings;
  onOpenPrintModal: (date: string, aiSummaryMarkdown: string) => void;
}

export const DailyReportView: React.FC<DailyReportViewProps> = ({
  products,
  movements,
  settings,
  onOpenPrintModal,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(formatDate(new Date()));
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  // Compute daily summary stats for selected date
  const stats = getDailySummary(selectedDate);
  const dayMovements = movements.filter(m => m.date === selectedDate);

  // Generate AI Executive Report
  const handleGenerateAiSummary = async () => {
    setIsLoadingAi(true);
    setAiError(null);
    try {
      const response = await fetch('/api/reports/ai-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: selectedDate,
          stats,
          movements: dayMovements,
          products,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Error al comunicarse con el servidor AI.');
      }

      const data = await response.json();
      setAiSummary(data.summaryMarkdown);
    } catch (err: any) {
      console.error('Error al generar resumen IA:', err);
      setAiError(err.message || 'No se pudo conectar con el servicio de IA. Intente nuevamente.');
    } finally {
      setIsLoadingAi(false);
    }
  };

  const handleCopyAiReport = () => {
    if (aiSummary) {
      navigator.clipboard.writeText(aiSummary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Date Selector & Header Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-md">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            Reporte Operativo Diario
            <FileText className="w-5 h-5 text-indigo-400" />
          </h2>
          <p className="text-xs text-slate-400">
            Consolidado diario de inventario, flujo de ventas, entradas y análisis inteligente.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
          {/* Date Picker Control */}
          <div className="flex items-center space-x-2 bg-slate-800 px-3 py-2 rounded-xl border border-slate-700">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setAiSummary(null); // Reset AI summary when date changes
              }}
              className="bg-transparent text-slate-100 text-xs font-semibold focus:outline-none"
            />
          </div>

          {/* Today shortcut */}
          <button
            onClick={() => {
              setSelectedDate(formatDate(new Date()));
              setAiSummary(null);
            }}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 transition-colors"
          >
            Hoy
          </button>

          {/* Print / PDF Button */}
          <button
            onClick={() => onOpenPrintModal(selectedDate, aiSummary || '')}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-colors flex items-center space-x-1.5"
          >
            <Printer className="w-4 h-4 text-slate-300" />
            <span>Imprimir / PDF</span>
          </button>
        </div>
      </div>

      {/* Daily Metrics Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Entradas */}
        <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Entradas del Día</span>
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-xl font-bold text-white tracking-tight block truncate">
              {formatCurrency(stats.totalInValue, settings)}
            </span>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {stats.totalInCount} unidades ingresadas
            </p>
          </div>
        </div>

        {/* Ventas */}
        <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Ventas del Día</span>
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-xl font-bold text-indigo-400 tracking-tight block truncate">
              {formatCurrency(stats.totalOutSalesValue, settings, { showSecondary: true, compact: true })}
            </span>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {stats.totalOutCount} unidades vendidas
            </p>
          </div>
        </div>

        {/* Margen Est. */}
        <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Margen Bruto Est.</span>
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <span className={`text-xl font-bold tracking-tight block truncate ${stats.netMargin >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {formatCurrency(stats.netMargin, settings)}
            </span>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Ventas minus Costo Directo
            </p>
          </div>
        </div>

        {/* Movimientos */}
        <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Transacciones</span>
            <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-xl font-bold text-white tracking-tight">
              {stats.movementCount} Operaciones
            </span>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Registradas en la fecha {selectedDate}
            </p>
          </div>
        </div>
      </div>

      {/* AI Executive Report Generator Banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 p-6 rounded-2xl border border-indigo-800/80 shadow-lg space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-5 h-5 animate-spin-slow" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Análisis Ejecutivo con IA (Gemini)
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Genera un informe analítico inteligente con diagnóstico de stock, productos críticos y sugerencias de compra.
              </p>
            </div>
          </div>

          <button
            onClick={handleGenerateAiSummary}
            disabled={isLoadingAi}
            className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center space-x-2 whitespace-nowrap active:scale-95"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isLoadingAi ? 'Analizando inventario...' : 'Generar Informe con IA'}</span>
          </button>
        </div>

        {/* Loading Spinner */}
        {isLoadingAi && (
          <div className="py-8 text-center text-xs text-indigo-300 space-y-2">
            <div className="inline-block w-8 h-8 border-3 border-indigo-400 border-t-transparent rounded-full animate-spin" />
            <p>Gemini AI está evaluando los datos de ventas, compras y niveles de stock de la fecha...</p>
          </div>
        )}

        {/* AI Error */}
        {aiError && (
          <div className="p-3 bg-rose-950/60 border border-rose-800 rounded-xl text-rose-300 text-xs">
            ⚠️ {aiError}
          </div>
        )}

        {/* AI Markdown Report Output */}
        {aiSummary && !isLoadingAi && (
          <div className="mt-4 bg-slate-900 p-5 rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                Informe Ejecutivo de Inteligencia de Inventario
              </span>
              <button
                onClick={handleCopyAiReport}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs flex items-center space-x-1"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copiado' : 'Copiar Texto'}</span>
              </button>
            </div>

            <div className="text-xs text-slate-300 space-y-2 leading-relaxed prose prose-invert max-w-none">
              <ReactMarkdown>{aiSummary}</ReactMarkdown>
            </div>
          </div>
        )}
      </div>

      {/* Movement Table for Selected Date */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 shadow-md overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-200">
            Detalle de Operaciones del Día ({selectedDate})
          </h3>
          <span className="text-xs text-slate-400">{dayMovements.length} movimientos</span>
        </div>

        <div className="overflow-x-auto max-h-[480px] overflow-y-auto">
          <table className="w-full text-left text-xs text-slate-300 border-collapse">
            <thead className="bg-slate-800 sticky top-0 z-10 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800 shadow-sm">
              <tr>
                <th className="px-4 py-3">Hora</th>
                <th className="px-4 py-3">Operación</th>
                <th className="px-4 py-3">Producto</th>
                <th className="px-4 py-3 text-right">Cantidad</th>
                <th className="px-4 py-3 text-right">Precio/Costo Unit.</th>
                <th className="px-4 py-3 text-right">Total ($)</th>
                <th className="px-4 py-3">Referencia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {dayMovements.map((m) => {
                const isEntry = m.direction === 'in';
                const timeFormatted = new Date(m.timestamp).toLocaleTimeString('es-MX', {
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <tr key={m.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap text-slate-400 font-mono">
                      {timeFormatted}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        isEntry
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      }`}>
                        {isEntry ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                        {m.type === 'in_purchase' && 'Entrada Compra'}
                        {m.type === 'out_sale' && 'Salida Venta'}
                        {m.type === 'out_waste' && 'Merma'}
                        {m.type === 'return' && 'Devolución'}
                        {m.type === 'adjustment' && 'Ajuste'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-100">
                      {m.productName} <span className="text-[10px] text-slate-500 font-mono">({m.productSku})</span>
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-100">
                      {isEntry ? `+${m.quantity}` : `-${m.quantity}`}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-300">
                      ${(isEntry ? m.unitCost : m.unitPrice).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-100">
                      ${m.totalValue.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-400">
                      {m.referenceNumber}
                    </td>
                  </tr>
                );
              })}

              {dayMovements.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No se registraron movimientos en la fecha {selectedDate}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
