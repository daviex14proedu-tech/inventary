import React from 'react';
import { Product, StockMovement, CompanySettings } from '../types';
import { formatCurrency } from '../utils/storage';
import { 
  DollarSign, 
  PackageCheck, 
  AlertOctagon, 
  ArrowUpRight, 
  ArrowDownLeft, 
  TrendingUp, 
  PlusCircle, 
  FileText 
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell, 
  PieChart, 
  Pie 
} from 'recharts';

interface DashboardViewProps {
  products: Product[];
  movements: StockMovement[];
  settings: CompanySettings;
  onOpenNewMovement: () => void;
  onNavigateToReports: () => void;
  onNavigateToAlerts: () => void;
  onNavigateToProducts: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  products,
  movements,
  settings,
  onOpenNewMovement,
  onNavigateToReports,
  onNavigateToAlerts,
  onNavigateToProducts,
}) => {
  // Calculations
  const totalProducts = products.length;
  const totalStockUnits = products.reduce((sum, p) => sum + p.currentStock, 0);
  const totalInventoryValuation = products.reduce((sum, p) => sum + (p.currentStock * p.costPrice), 0);
  const totalRetailValuation = products.reduce((sum, p) => sum + (p.currentStock * p.sellingPrice), 0);
  const lowStockItems = products.filter(p => p.currentStock <= p.minStock);

  // Today's Date ISO string YYYY-MM-DD
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayMovements = movements.filter(m => m.date === todayStr);

  const todayIn = todayMovements.filter(m => m.direction === 'in');
  const todayOut = todayMovements.filter(m => m.direction === 'out');

  const todaySalesTotal = todayOut.reduce((sum, m) => sum + m.totalValue, 0);

  // Category Valuation Breakdown for Chart
  const categoryData = products.reduce((acc: Record<string, number>, p) => {
    const val = p.currentStock * p.costPrice;
    acc[p.category] = (acc[p.category] || 0) + val;
    return acc;
  }, {});

  const barChartData = Object.entries(categoryData).map(([category, value]) => ({
    category,
    valor: Number(value.toFixed(2)),
  }));

  // Stock status pie data
  const inStockCount = products.filter(p => p.currentStock > p.minStock).length;
  const lowStockCount = products.filter(p => p.currentStock <= p.minStock && p.currentStock > 0).length;
  const outOfStockCount = products.filter(p => p.currentStock === 0).length;

  const pieChartData = [
    { name: 'En Stock Óptimo', value: inStockCount, color: '#10b981' },
    { name: 'Stock Bajo', value: lowStockCount, color: '#f59e0b' },
    { name: 'Agotado', value: outOfStockCount, color: '#ef4444' },
  ].filter(d => d.value > 0);

  const COLORS = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

  return (
    <div className="space-[#0f172a] space-y-6">
      {/* Top Banner / Welcome */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 rounded-2xl border border-indigo-900/40 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            Panel de Control de Inventario
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Resumen en tiempo real del valor del almacén, rotación de mercancías y alertas de reposición.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={onOpenNewMovement}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-indigo-600/30 transition-all flex items-center space-x-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Registrar Movimiento</span>
          </button>
          <button
            onClick={onNavigateToReports}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-colors flex items-center space-x-1.5"
          >
            <FileText className="w-4 h-4 text-indigo-400" />
            <span>Reporte del Día</span>
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Valuation */}
        <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Valor de Costo Total</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-xl sm:text-2xl font-bold text-white tracking-tight block truncate">
              {formatCurrency(totalInventoryValuation, settings, { showSecondary: true, compact: true })}
            </span>
            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              Valor Venta: {formatCurrency(totalRetailValuation, settings)}
            </p>
          </div>
        </div>

        {/* Metric 2: Total Products */}
        <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total de Catálogo</span>
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20">
              <PackageCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-white tracking-tight">{totalProducts} SKU</span>
            <p className="text-[11px] text-slate-400 mt-1">
              {totalStockUnits} unidades físicas almacenadas
            </p>
          </div>
        </div>

        {/* Metric 3: Today Sales */}
        <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Ventas Registradas Hoy</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <ArrowUpRight className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-emerald-400 tracking-tight">
              ${todaySalesTotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </span>
            <p className="text-[11px] text-slate-400 mt-1">
              {todayOut.length} salidas registradas en la fecha
            </p>
          </div>
        </div>

        {/* Metric 4: Low Stock Alert */}
        <div 
          onClick={onNavigateToAlerts}
          className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-md cursor-pointer hover:border-amber-500/40 transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Alertas de Reposición</span>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
              lowStockItems.length > 0 
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/30 group-hover:scale-105 transition-transform' 
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}>
              <AlertOctagon className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <span className={`text-2xl font-bold tracking-tight ${lowStockItems.length > 0 ? 'text-amber-400' : 'text-slate-200'}`}>
              {lowStockItems.length} {lowStockItems.length === 1 ? 'Producto' : 'Productos'}
            </span>
            <p className="text-[11px] text-slate-400 mt-1 group-hover:text-amber-300 transition-colors">
              {lowStockItems.length > 0 ? 'Haz clic para revisar orden de compra' : 'Todos con stock adecuado'}
            </p>
          </div>
        </div>
      </div>

      {/* Low Stock Urgent Warning Box (If any) */}
      {lowStockItems.length > 0 && (
        <div className="bg-amber-950/40 border border-amber-800/60 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-200 text-xs">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-amber-500/20 rounded-lg shrink-0">
              <AlertOctagon className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <p className="font-semibold text-amber-300">
                Atención: Hay {lowStockItems.length} producto(s) igual o por debajo del límite mínimo.
              </p>
              <p className="text-slate-300 text-[11px] mt-0.5">
                Ejemplos: {lowStockItems.slice(0, 3).map(p => `${p.name} (${p.currentStock} ${p.unit})`).join(', ')}.
              </p>
            </div>
          </div>
          <button
            onClick={onNavigateToAlerts}
            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg transition-colors whitespace-nowrap self-end sm:self-auto"
          >
            Ver Reposición
          </button>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Value Bar Chart */}
        <div className="lg:col-span-2 bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-md flex flex-col">
          <h3 className="text-sm font-semibold text-slate-200 mb-4 flex items-center justify-between">
            <span>Valorización por Categoría ($ Costo)</span>
            <span className="text-xs text-slate-400 font-normal">Distribución Financiera</span>
          </h3>
          <div className="h-64 w-full">
            {barChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="category" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc', fontSize: '12px' }}
                    itemStyle={{ color: '#38bdf8', fontWeight: 'bold' }}
                    labelStyle={{ color: '#f8fafc', fontWeight: 'bold' }}
                    formatter={(val: any) => [`$${val.toLocaleString('es-MX')}`, 'Valor Costo']}
                  />
                  <Bar dataKey="valor" radius={[6, 6, 0, 0]}>
                    {barChartData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 text-xs">
                Sin datos de categorías disponibles.
              </div>
            )}
          </div>
        </div>

        {/* Pie Chart: Stock Status */}
        <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-md flex flex-col">
          <h3 className="text-sm font-semibold text-slate-200 mb-4">Estado del Stock</h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                >
                  {pieChartData.map((entry, index) => (
                    <Cell key={`pie-cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc', fontSize: '12px' }}
                  itemStyle={{ color: '#38bdf8', fontWeight: 'bold' }}
                  labelStyle={{ color: '#f8fafc', fontWeight: 'bold' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-1.5 text-xs">
            {pieChartData.map((item, i) => (
              <div key={i} className="flex items-center justify-between text-slate-300">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span>{item.name}</span>
                </div>
                <span className="font-semibold text-slate-100">{item.value} productos</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Movements Log */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 shadow-md overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-200">Últimos Movimientos Registrados</h3>
            <p className="text-xs text-slate-400 mt-0.5">Historial reciente de entradas y salidas de almacén</p>
          </div>
          <button
            onClick={onNavigateToReports}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
          >
            Ver Reporte Completo &rarr;
          </button>
        </div>

        <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
          <table className="w-full text-left text-xs text-slate-300 border-collapse">
            <thead className="bg-slate-800 sticky top-0 z-10 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800 shadow-sm">
              <tr>
                <th className="px-4 py-3">Hora / Fecha</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Producto</th>
                <th className="px-4 py-3 text-right">Cantidad</th>
                <th className="px-4 py-3 text-right">Valor Total</th>
                <th className="px-4 py-3">Referencia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {movements.slice(0, 6).map((m) => {
                const isEntry = m.direction === 'in';
                const timeFormatted = new Date(m.timestamp).toLocaleTimeString('es-MX', {
                  hour: '2-digit',
                  minute: '2-digit',
                });
                return (
                  <tr key={m.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap text-slate-400">
                      {m.date} <span className="text-[10px] text-slate-500">({timeFormatted})</span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        isEntry
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      }`}>
                        {isEntry ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                        {m.type === 'in_purchase' && 'Entrada Compra'}
                        {m.type === 'out_sale' && 'Salida Venta'}
                        {m.type === 'out_waste' && 'Merma / Daño'}
                        {m.type === 'return' && 'Devolución'}
                        {m.type === 'adjustment' && 'Ajuste'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-200">
                      {m.productName} <span className="text-[10px] text-slate-500 block">SKU: {m.productSku}</span>
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-200">
                      {isEntry ? `+${m.quantity}` : `-${m.quantity}`}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-100">
                      ${m.totalValue.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-slate-400 font-mono text-[11px]">
                      {m.referenceNumber}
                    </td>
                  </tr>
                );
              })}
              {movements.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No hay movimientos registrados. Utiliza el botón "+ Registrar Movimiento".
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
