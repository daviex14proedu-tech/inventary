import React, { useState } from 'react';
import { 
  Package, 
  PlusCircle, 
  AlertTriangle, 
  Download, 
  Upload, 
  RotateCcw,
  Globe,
  User as UserIcon,
  Building2,
  ChevronDown
} from 'lucide-react';
import { exportBackupJSON, importBackupJSON, resetDataToDefault } from '../utils/storage';
import { CompanySettings, User, Branch } from '../types';

interface HeaderProps {
  lowStockCount: number;
  settings: CompanySettings;
  currentUser: User;
  branches: Branch[];
  activeBranchId: string;
  onOpenUserSwitch: () => void;
  onOpenNewMovement: () => void;
  onOpenNewProduct: () => void;
  onNavigateToAlerts: () => void;
  onNavigateToSettings: () => void;
  onRefreshData: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  lowStockCount,
  settings,
  currentUser,
  branches,
  activeBranchId,
  onOpenUserSwitch,
  onOpenNewMovement,
  onOpenNewProduct,
  onNavigateToAlerts,
  onNavigateToSettings,
  onRefreshData,
}) => {
  const [showBackupMsg, setShowBackupMsg] = useState<string | null>(null);

  const activeBranchObj = branches.find(b => b.id === activeBranchId);
  const activeBranchName = activeBranchId === 'all'
    ? 'Todas las Sucursales'
    : activeBranchObj?.name || 'Sucursal Principal';

  const handleExport = () => {
    const json = exportBackupJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventario_respaldo_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setShowBackupMsg('Respaldo descargado con éxito.');
    setTimeout(() => setShowBackupMsg(null), 3000);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const success = importBackupJSON(content);
        if (success) {
          setShowBackupMsg('Datos importados correctamente.');
          onRefreshData();
        } else {
          setShowBackupMsg('Error al importar el archivo JSON.');
        }
        setTimeout(() => setShowBackupMsg(null), 3000);
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (window.confirm('¿Deseas restablecer los datos de inventario a los valores de demostración iniciales?')) {
      resetDataToDefault();
      onRefreshData();
      setShowBackupMsg('Datos de demostración cargados.');
      setTimeout(() => setShowBackupMsg(null), 3000);
    }
  };

  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30 text-white px-3 sm:px-6 py-2.5 shadow-md w-full">
      <div className="w-full flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5">
        
        {/* ROW 1 / LEFT SECTION: BRAND LOGO & USER SWITCHER (MOBILE + DESKTOP) */}
        <div className="flex items-center justify-between gap-3 min-w-0">
          {/* Brand logo & Info */}
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 shrink-0">
              <Package className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white flex items-center gap-1.5 leading-tight">
                <span className="truncate max-w-[160px] sm:max-w-[280px]">{settings.businessName || 'ControlPyme'}</span>
                <span className="text-[10px] sm:text-xs font-semibold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 shrink-0">
                  {settings.primaryCurrency.code}
                </span>
              </h1>
              <p className="text-[11px] text-slate-400 flex items-center gap-1 leading-none mt-0.5 font-medium truncate">
                <span>{settings.flagEmoji} {settings.countryName}</span>
                <span>•</span>
                <span className="text-emerald-400 font-semibold">{settings.taxName} {settings.taxRate}%</span>
                {settings.enableSecondaryCurrency && (
                  <span className="hidden sm:inline-block text-amber-400 font-semibold ml-1">
                    • 1 USD = ${settings.exchangeRate} {settings.primaryCurrency.code}
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* User & Branch Selector Trigger (Mobile & Tablet) */}
          <button
            onClick={onOpenUserSwitch}
            className="lg:hidden flex items-center space-x-2 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700/90 border border-slate-700 text-left transition-all cursor-pointer shrink-0"
            title="Cambiar Usuario o Sucursal"
          >
            <div className="relative">
              <img
                src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                alt={currentUser.name}
                className="w-7 h-7 rounded-full object-cover border border-indigo-500"
              />
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border border-slate-900 rounded-full"></span>
            </div>
            <div className="text-left hidden xs:block max-w-[90px]">
              <span className="font-bold text-white text-[11px] block truncate leading-none">
                {currentUser.name}
              </span>
              <span className="text-[9px] text-indigo-300 font-mono block truncate mt-0.5">
                {activeBranchObj ? activeBranchObj.code : 'Matriz'}
              </span>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
          </button>
        </div>

        {/* ROW 2 / ACTION TOOLBAR (DESKTOP & MOBILE WRAPPED CONTROL BAR) */}
        <div className="flex items-center flex-wrap gap-2 w-full lg:w-auto justify-start lg:justify-end border-t border-slate-800/80 lg:border-t-0 pt-1.5 lg:pt-0">
          
          {/* Active Branch Pill */}
          <button
            onClick={onOpenUserSwitch}
            className="flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-950/80 hover:bg-indigo-900 text-indigo-300 border border-indigo-800/80 transition-all cursor-pointer shrink-0 shadow-sm"
            title="Cambiar Sucursal Activa"
          >
            <Building2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="whitespace-nowrap max-w-[120px] sm:max-w-[160px] truncate">{activeBranchName}</span>
            <ChevronDown className="w-3 h-3 text-indigo-400 shrink-0" />
          </button>

          {/* Active User Switcher Pill (Desktop Only) */}
          <button
            onClick={onOpenUserSwitch}
            className="hidden lg:flex items-center space-x-2 px-3 py-1.5 rounded-xl text-xs bg-slate-800 hover:bg-slate-700/90 border border-slate-700 transition-all cursor-pointer shrink-0 shadow-sm"
            title="Cambiar Perfil de Usuario y Cargo"
          >
            <img
              src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
              alt={currentUser.name}
              className="w-6 h-6 rounded-full object-cover border border-indigo-400 shrink-0"
            />
            <div className="text-left">
              <span className="font-bold text-white block text-[11px] leading-tight truncate max-w-[100px]">
                {currentUser.name}
              </span>
              <span className="text-[10px] text-indigo-300 font-medium block leading-tight truncate">
                {currentUser.roleName}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>

          {/* Country Flag Button */}
          <button
            onClick={onNavigateToSettings}
            className="hidden xl:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 transition-all cursor-pointer shrink-0"
            title="Configuración de País e Impuestos"
          >
            <Globe className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span className="whitespace-nowrap">{settings.flagEmoji} {settings.countryName}</span>
          </button>

          {/* Low Stock Alert Badge */}
          <button
            onClick={onNavigateToAlerts}
            className={`flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
              lowStockCount > 0
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                : 'bg-slate-800/80 text-slate-400 border border-slate-700/60 hover:text-white'
            }`}
          >
            <AlertTriangle className={`w-3.5 h-3.5 shrink-0 ${lowStockCount > 0 ? 'text-amber-400 animate-pulse' : ''}`} />
            <span className="whitespace-nowrap">{lowStockCount > 0 ? `${lowStockCount} Alertas` : 'Sin Alertas'}</span>
          </button>

          {/* Backup / Export / Import Tools */}
          <div className="flex items-center space-x-1 bg-slate-800/80 rounded-xl p-1 border border-slate-700/80 shrink-0">
            <button
              onClick={handleExport}
              title="Exportar Respaldo JSON"
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-colors flex items-center space-x-1 text-xs"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xl:inline">Exportar</span>
            </button>
            <label
              title="Importar Respaldo JSON"
              className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-colors cursor-pointer flex items-center space-x-1 text-xs"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xl:inline">Importar</span>
              <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
            <button
              onClick={handleReset}
              title="Restablecer Datos Demo"
              className="p-1.5 text-slate-400 hover:text-amber-300 hover:bg-slate-700 rounded-lg transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>

          {/* Add Product Button */}
          {currentUser.permissions.canManageProducts && (
            <button
              onClick={onOpenNewProduct}
              className="px-2.5 sm:px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-colors flex items-center space-x-1.5 cursor-pointer shrink-0"
            >
              <Package className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span className="whitespace-nowrap">+ Producto</span>
            </button>
          )}

          {/* Quick Record Movement Button */}
          {currentUser.permissions.canCreateMovements && (
            <button
              onClick={onOpenNewMovement}
              className="px-3 sm:px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md shadow-indigo-600/30 transition-all flex items-center space-x-1.5 cursor-pointer shrink-0 active:scale-95"
            >
              <PlusCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap">Movimiento</span>
            </button>
          )}
        </div>
      </div>

      {showBackupMsg && (
        <div className="w-full mt-2 text-center text-xs text-indigo-300 bg-indigo-950/60 border border-indigo-800/80 rounded-lg py-1 px-3">
          {showBackupMsg}
        </div>
      )}
    </header>
  );
};

