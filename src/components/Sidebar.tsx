import React from 'react';
import { User } from '../types';
import { 
  LayoutDashboard, 
  Store,
  Boxes, 
  ArrowLeftRight, 
  FileSpreadsheet, 
  AlertTriangle, 
  Truck,
  Settings,
  ShieldAlert,
  Lock
} from 'lucide-react';

export type NavigationTab = 'dashboard' | 'pos' | 'products' | 'movements' | 'reports' | 'alerts' | 'suppliers' | 'settings';

interface SidebarProps {
  activeTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
  lowStockCount: number;
  currentUser: User;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  lowStockCount,
  currentUser,
}) => {
  const allMenuItems = [
    {
      id: 'dashboard' as NavigationTab,
      label: 'Resumen',
      fullLabel: 'Resumen General',
      icon: LayoutDashboard,
      requiredPermission: null,
    },
    {
      id: 'pos' as NavigationTab,
      label: 'POS',
      fullLabel: 'Punto de Venta (POS)',
      icon: Store,
      requiredPermission: 'canUsePOS' as keyof typeof currentUser.permissions,
    },
    {
      id: 'products' as NavigationTab,
      label: 'Catálogo',
      fullLabel: 'Catálogo & Inventario',
      icon: Boxes,
      requiredPermission: 'canManageProducts' as keyof typeof currentUser.permissions,
    },
    {
      id: 'movements' as NavigationTab,
      label: 'Movimientos',
      fullLabel: 'Entradas y Salidas',
      icon: ArrowLeftRight,
      requiredPermission: 'canCreateMovements' as keyof typeof currentUser.permissions,
    },
    {
      id: 'reports' as NavigationTab,
      label: 'Reportes',
      fullLabel: 'Reportes Diarios & IA',
      icon: FileSpreadsheet,
      requiredPermission: 'canViewReports' as keyof typeof currentUser.permissions,
    },
    {
      id: 'alerts' as NavigationTab,
      label: 'Alertas',
      fullLabel: 'Alertas de Stock',
      icon: AlertTriangle,
      badge: lowStockCount > 0 ? lowStockCount : undefined,
      requiredPermission: null,
    },
    {
      id: 'suppliers' as NavigationTab,
      label: 'Proveedores',
      fullLabel: 'Proveedores',
      icon: Truck,
      requiredPermission: 'canManageSuppliers' as keyof typeof currentUser.permissions,
    },
    {
      id: 'settings' as NavigationTab,
      label: 'Ajustes',
      fullLabel: 'Configuración & Usuarios',
      icon: Settings,
      requiredPermission: 'canManageSettings' as keyof typeof currentUser.permissions,
    },
  ];

  // Filter items based on user permissions
  const menuItems = allMenuItems.filter((item) => {
    if (!item.requiredPermission) return true;
    return Boolean(currentUser.permissions[item.requiredPermission]);
  });

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex w-64 bg-slate-900/95 border-r border-slate-800 p-3 flex-col justify-between shrink-0 min-h-[calc(100vh-65px)]">
        <nav className="flex flex-col space-y-1 w-full">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="truncate">{item.fullLabel}</span>
                {item.badge !== undefined && (
                  <span className={`ml-auto px-2 py-0.5 rounded-full text-xs font-bold ${
                    isActive
                      ? 'bg-white text-indigo-700'
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Info Box */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 px-2 text-slate-400 text-xs">
          <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-800">
            <p className="font-semibold text-slate-300">ControlPyme POS</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Gestione entradas/salidas en tiempo real con sincronización local y caja registradora.
            </p>
          </div>
        </div>
      </aside>

      {/* MOBILE iOS-STYLE BOTTOM TAB BAR */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/90 backdrop-blur-xl border-t border-slate-800/80 px-2 py-2 shadow-2xl">
        <div className="flex items-center justify-around overflow-x-auto no-scrollbar gap-1 max-w-md mx-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`relative flex flex-col items-center justify-center py-1.5 px-2.5 rounded-2xl transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? 'text-indigo-400 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {/* Active Indicator Background Pill */}
                {isActive && (
                  <span className="absolute inset-0 bg-indigo-500/15 rounded-2xl border border-indigo-500/30" />
                )}

                <div className="relative">
                  <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110 text-indigo-400' : 'text-slate-400'}`} />
                  {item.badge !== undefined && (
                    <span className="absolute -top-1.5 -right-2.5 px-1.5 py-0.2 bg-amber-500 text-slate-950 text-[10px] font-black rounded-full border border-slate-900 shadow">
                      {item.badge}
                    </span>
                  )}
                </div>

                <span className={`text-[10px] mt-1 tracking-tight ${isActive ? 'text-indigo-300 font-bold' : 'text-slate-400 font-medium'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
