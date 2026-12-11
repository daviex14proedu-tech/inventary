import React, { useState } from 'react';
import { StockMovement, MovementType, CompanySettings } from '../types';
import { formatCurrency } from '../utils/storage';
import { 
  ArrowLeftRight, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Search, 
  Filter, 
  Download, 
  PlusCircle, 
  Calendar 
} from 'lucide-react';

interface MovementsViewProps {
  movements: StockMovement[];
  settings: CompanySettings;
  onOpenNewMovement: () => void;
}

export const MovementsView: React.FC<MovementsViewProps> = ({
  movements,
  settings,
  onOpenNewMovement,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('');

  // Filter logic
  const filteredMovements = movements.filter((m) => {
    const matchesSearch =
      m.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.productSku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.referenceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (m.notes || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = typeFilter === 'all' || m.type === typeFilter;
    const matchesDate = !dateFilter || m.date === dateFilter;

    return matchesSearch && matchesType && matchesDate;
  });

  // Calculate stats for current view
  const totalEntriesValue = filteredMovements
    .filter((m) => m.direction === 'in')
    .reduce((sum, m) => sum + m.totalValue, 0);

  const totalExitsValue = filteredMovements
    .filter((m) => m.direction === 'out')
    .reduce((sum, m) => sum + m.totalValue, 0);

  // CSV Export
  const handleExportCSV = () => {
    const headers = [
      'ID',
      'Fecha',
      'Hora',
      'Tipo',
      'Direccion',
      'SKU',
      'Producto',
      'Cantidad',
      'Costo/Precio Unitario',
      'Valor Total',
      'Referencia/Comprobante',
      'Notas',
    ];

    const rows = filteredMovements.map((m) => [
      m.id,
      m.date,
      new Date(m.timestamp).toLocaleTimeString('es-MX'),
      m.type,
      m.direction,
      m.productSku,
      `"${m.productName.replace(/"/g, '""')}"`,
      m.quantity,
      m.direction === 'in' ? m.unitCost : m.unitPrice,
      m.totalValue,
      `"${m.referenceNumber.replace(/"/g, '""')}"`,
      `"${(m.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `movimientos_inventario_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-md">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            Registro de Entradas y Salidas
            <ArrowLeftRight className="w-5 h-5 text-indigo-400" />
          </h2>
          <p className="text-xs text-slate-400">
            Kardex y trazabilidad completa de compras, ventas, mermas y ajustes de inventario.
          </p>
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto justify-end">
          <button
            onClick={handleExportCSV}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 transition-colors flex items-center space-x-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Exportar CSV</span>
          </button>
          <button
            onClick={onOpenNewMovement}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md shadow-indigo-600/30 transition-all flex items-center space-x-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Nuevo Movimiento</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Strip for Current Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-slate-400 block font-medium">Total Entradas (Compras)</span>
            <span className="text-lg font-bold text-emerald-400">${totalEntriesValue.toFixed(2)}</span>
          </div>
          <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
            <ArrowDownLeft className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-slate-400 block font-medium">Total Salidas (Ventas)</span>
            <span className="text-lg font-bold text-rose-400">${totalExitsValue.toFixed(2)}</span>
          </div>
          <div className="p-2 bg-rose-500/10 rounded-lg text-rose-400">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-slate-400 block font-medium">Movimientos Encontrados</span>
            <span className="text-lg font-bold text-white">{filteredMovements.length} registros</span>
          </div>
          <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
            <ArrowLeftRight className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
            <input
              type="text"
              placeholder="Buscar por Producto, SKU o Referencia..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-800 text-white placeholder-slate-500 text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Type Filter */}
          <div className="relative">
            <Filter className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full bg-slate-800 text-slate-200 text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500 appearance-none"
            >
              <option value="all">Todos los Tipos de Movimiento</option>
              <option value="in_purchase">Entrada por Compra</option>
              <option value="out_sale">Salida por Venta</option>
              <option value="out_waste">Salida por Merma / Daño</option>
              <option value="return">Devolución de Cliente</option>
              <option value="adjustment">Ajuste Manual</option>
            </select>
          </div>

          {/* Date Filter */}
          <div className="relative">
            <Calendar className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full bg-slate-800 text-slate-200 text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {(searchTerm || typeFilter !== 'all' || dateFilter) && (
          <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
            <span>Filtros activos aplicados</span>
            <button
              onClick={() => {
                setSearchTerm('');
                setTypeFilter('all');
                setDateFilter('');
              }}
              className="text-indigo-400 hover:underline"
            >
              Limpiar Todos los Filtros
            </button>
          </div>
        )}
      </div>

      {/* Movements Table */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 shadow-md overflow-hidden">
        <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
          <table className="w-full text-left text-xs text-slate-300 border-collapse">
            <thead className="bg-slate-800 sticky top-0 z-10 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800 shadow-sm">
              <tr>
                <th className="px-4 py-3">Fecha / Hora</th>
                <th className="px-4 py-3">Tipo de Operación</th>
                <th className="px-4 py-3">Producto & SKU</th>
                <th className="px-4 py-3 text-right">Cantidad</th>
                <th className="px-4 py-3 text-right">Unitario</th>
                <th className="px-4 py-3 text-right">Total ($)</th>
                <th className="px-4 py-3">Nº Referencia</th>
                <th className="px-4 py-3">Notas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredMovements.map((m) => {
                const isEntry = m.direction === 'in';
                const timeFormatted = new Date(m.timestamp).toLocaleTimeString('es-MX', {
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <tr key={m.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap text-slate-300">
                      <span className="font-semibold block">{m.date}</span>
                      <span className="text-[10px] text-slate-500">{timeFormatted}</span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                        isEntry
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      }`}>
                        {isEntry ? <ArrowDownLeft className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
                        {m.type === 'in_purchase' && 'Entrada Compra'}
                        {m.type === 'out_sale' && 'Salida Venta'}
                        {m.type === 'out_waste' && 'Merma / Daño'}
                        {m.type === 'return' && 'Devolución'}
                        {m.type === 'adjustment' && 'Ajuste'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-100">
                      <div>{m.productName}</div>
                      <div className="text-[10px] text-slate-500 font-mono">SKU: {m.productSku}</div>
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-100">
                      {isEntry ? `+${m.quantity}` : `-${m.quantity}`}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-300">
                      {formatCurrency(isEntry ? m.unitCost : m.unitPrice, settings)}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-100">
                      {formatCurrency(m.totalValue, settings)}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-400">
                      {m.referenceNumber}
                    </td>
                    <td className="px-4 py-3 text-slate-400 max-w-xs truncate">
                      {m.notes || '-'}
                    </td>
                  </tr>
                );
              })}
              {filteredMovements.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                    No hay movimientos que coincidan con los criterios de búsqueda.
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
