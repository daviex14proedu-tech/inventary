import React, { useState } from 'react';
import { CompanySettings, CountryPreset, Branch, User, UserRole, CompanySubscription, SubscriptionPlan, SubscriptionPlanId } from '../types';
import { COUNTRY_PRESETS } from '../data/countryPresets';
import { SUBSCRIPTION_PLANS } from '../data/initialData';
import { formatCurrency } from '../utils/storage';
import { BranchModal } from './Modals/BranchModal';
import { UserModal } from './Modals/UserModal';
import { PlanModal } from './Modals/PlanModal';
import { 
  Globe, 
  Building2, 
  DollarSign, 
  Receipt, 
  Clock, 
  Check, 
  RotateCcw, 
  Sparkles,
  ShieldCheck,
  CreditCard,
  Save,
  Users,
  Plus,
  Edit2,
  Phone,
  MapPin,
  Shield,
  KeyRound,
  Lock,
  Crown,
  Zap,
  CheckCircle2,
  Award,
  AlertCircle,
  Package,
  BarChart3,
  Mail
} from 'lucide-react';

interface SettingsViewProps {
  settings: CompanySettings;
  branches: Branch[];
  users: User[];
  productsCount?: number;
  subscription: CompanySubscription;
  subscriptionPlans?: Record<SubscriptionPlanId, SubscriptionPlan>;
  onSaveSettings: (newSettings: CompanySettings) => void;
  onSaveBranch: (branchData: Partial<Branch> & { name: string; code: string }) => void;
  onSaveUser: (userData: Partial<User> & { name: string; email: string; role: UserRole }) => void;
  onSaveSubscription: (subscription: CompanySubscription) => void;
  onSaveSubscriptionPlan?: (updatedPlan: SubscriptionPlan) => void;
}

type SettingsTab = 'regional' | 'branches' | 'users' | 'subscriptions';

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  branches,
  users,
  productsCount = 0,
  subscription,
  subscriptionPlans = SUBSCRIPTION_PLANS,
  onSaveSettings,
  onSaveBranch,
  onSaveUser,
  onSaveSubscription,
  onSaveSubscriptionPlan,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('regional');
  const [formData, setFormData] = useState<CompanySettings>({ ...settings });
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Branch Modal State
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
  const [branchToEdit, setBranchToEdit] = useState<Branch | null>(null);

  // User Modal State
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<User | null>(null);

  // Plan Modal State (Super Admin daviex14@gmail.com)
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [planToEdit, setPlanToEdit] = useState<SubscriptionPlan | null>(null);

  // Handle Country Selection Preset
  const handleSelectCountry = (countryCode: string) => {
    const preset = COUNTRY_PRESETS.find(p => p.code === countryCode);
    if (!preset) return;

    setFormData(prev => ({
      ...prev,
      countryCode: preset.code,
      countryName: preset.name,
      flagEmoji: preset.flag,
      timezone: preset.timezone,
      language: preset.language,
      primaryCurrency: { ...preset.primaryCurrency },
      taxName: preset.taxName,
      taxRate: preset.taxRate,
      taxIdLabel: preset.taxIdLabel,
      exchangeRate: preset.defaultExchangeRateToUsd,
    }));
  };

  const handleSaveRegional = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  // Sample calculation for live preview
  const sampleAmount = 1000;
  const sampleTax = sampleAmount * (formData.taxRate / 100);
  const sampleTotal = sampleAmount + sampleTax;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            Administración y Configuración del Sistema
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
          </h2>
          <p className="text-xs text-slate-400">
            Ajustes regionales, multimoneda, gestión de sucursales y control de usuarios por cargos.
          </p>
        </div>

        {/* Sub-tabs Navigation */}
        <div className="flex items-center space-x-1.5 bg-slate-800/80 p-1.5 rounded-xl border border-slate-700/80">
          <button
            onClick={() => setActiveTab('regional')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'regional'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-700/60'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>País e Impuestos</span>
          </button>

          <button
            onClick={() => setActiveTab('branches')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'branches'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-700/60'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Sucursales ({branches.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'users'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-700/60'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Usuarios y Cargos ({users.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('subscriptions')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'subscriptions'
                ? 'bg-amber-600 text-white shadow-md'
                : 'text-slate-400 hover:text-amber-300 hover:bg-slate-700/60'
            }`}
          >
            <Crown className="w-3.5 h-3.5 text-amber-400" />
            <span>Suscripciones (Super Admin)</span>
          </button>
        </div>
      </div>

      {/* TAB 1: REGIONAL, CURRENCY & TAXES */}
      {activeTab === 'regional' && (
        <form onSubmit={handleSaveRegional} className="space-y-6">
          {savedSuccess && (
            <div className="px-4 py-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-bold flex items-center space-x-2">
              <Check className="w-4 h-4" />
              <span>¡Configuración regional e impuestos guardada correctamente!</span>
            </div>
          )}

          {/* SECTION 1: COUNTRY PRESET SELECTOR */}
          <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-white flex items-center space-x-2">
                <span className="text-base">{formData.flagEmoji}</span>
                <span>1. Seleccionar País de Operación</span>
              </label>
              <span className="text-[11px] text-slate-400">
                Al cambiar de país se auto-configuran moneda, impuesto y zona horaria
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {COUNTRY_PRESETS.map((preset) => {
                const isSelected = formData.countryCode === preset.code;
                return (
                  <button
                    type="button"
                    key={preset.code}
                    onClick={() => handleSelectCountry(preset.code)}
                    className={`p-3 rounded-xl border text-left flex flex-col items-center justify-center space-y-1 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-lg shadow-indigo-600/20 ring-1 ring-indigo-500'
                        : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700/80 hover:border-slate-600'
                    }`}
                  >
                    <span className="text-2xl">{preset.flag}</span>
                    <span className="text-xs font-bold text-center line-clamp-1">{preset.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {preset.primaryCurrency.code} ({preset.taxName} {preset.taxRate}%)
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* SECTION 2: BUSINESS IDENTIFICATION & TAX DATA */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 space-y-4">
              <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
                <Building2 className="w-4 h-4 text-indigo-400" />
                Datos del Negocio o Empresa
              </h3>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Nombre Comercial de la Empresa</label>
                  <input
                    type="text"
                    required
                    value={formData.businessName}
                    onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-medium focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Etiqueta ID Fiscal</label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: RFC, RUC, NIT"
                      value={formData.taxIdLabel}
                      onChange={(e) => setFormData({ ...formData, taxIdLabel: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-medium focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Número ID Fiscal ({formData.taxIdLabel})</label>
                    <input
                      type="text"
                      required
                      value={formData.taxIdNumber}
                      onChange={(e) => setFormData({ ...formData, taxIdNumber: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-medium focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Teléfono de Contacto</label>
                    <input
                      type="text"
                      value={formData.phone || ''}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-medium focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Dirección Física</label>
                    <input
                      type="text"
                      value={formData.address || ''}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-medium focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 3: TAX & TIMEZONE SETTINGS */}
            <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 space-y-4">
              <h3 className="text-xs font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
                <Receipt className="w-4 h-4 text-emerald-400" />
                Impuestos y Zona Horaria
              </h3>

              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Nombre del Impuesto</label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: IVA, IGV, ITBIS"
                      value={formData.taxName}
                      onChange={(e) => setFormData({ ...formData, taxName: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-medium focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Porcentaje (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="100"
                      required
                      value={formData.taxRate}
                      onChange={(e) => setFormData({ ...formData, taxRate: Number(e.target.value) })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold text-emerald-400 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Zona Horaria Oficial</label>
                  <div className="relative">
                    <Clock className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                    <input
                      type="text"
                      required
                      placeholder="Ej: America/Mexico_City, America/Bogota"
                      value={formData.timezone}
                      onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-white font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Código de Idioma / Formato Regional</label>
                  <select
                    value={formData.language}
                    onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-medium focus:outline-none focus:border-indigo-500"
                  >
                    <option value="es-MX">Español (México / es-MX)</option>
                    <option value="es-CO">Español (Colombia / es-CO)</option>
                    <option value="es-PE">Español (Perú / es-PE)</option>
                    <option value="es-CL">Español (Chile / es-CL)</option>
                    <option value="es-AR">Español (Argentina / es-AR)</option>
                    <option value="es-ES">Español (España / es-ES)</option>
                    <option value="en-US">English (United States / en-US)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 4: PRIMARY & SECONDARY CURRENCY CONFIGURATION */}
          <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
              <DollarSign className="w-4 h-4 text-amber-400" />
              Configuración de Moneda Principal y Segunda Moneda (USD)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Primary Currency */}
              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/80 space-y-3 text-xs">
                <span className="font-bold text-slate-200 block border-b border-slate-700 pb-1">
                  Moneda Principal del Sistema
                </span>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">Código (ISO)</label>
                    <input
                      type="text"
                      required
                      placeholder="MXN, COP..."
                      value={formData.primaryCurrency.code}
                      onChange={(e) => setFormData({
                        ...formData,
                        primaryCurrency: { ...formData.primaryCurrency, code: e.target.value.toUpperCase() }
                      })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">Símbolo</label>
                    <input
                      type="text"
                      required
                      placeholder="$, S/, €"
                      value={formData.primaryCurrency.symbol}
                      onChange={(e) => setFormData({
                        ...formData,
                        primaryCurrency: { ...formData.primaryCurrency, symbol: e.target.value }
                      })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-bold text-center"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">Decimales</label>
                    <input
                      type="number"
                      min="0"
                      max="4"
                      value={formData.primaryCurrency.decimals}
                      onChange={(e) => setFormData({
                        ...formData,
                        primaryCurrency: { ...formData.primaryCurrency, decimals: Number(e.target.value) }
                      })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-bold text-center"
                    />
                  </div>
                </div>
              </div>

              {/* Secondary Currency (USD default) */}
              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/80 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-slate-700 pb-1">
                  <span className="font-bold text-slate-200">
                    Segunda Moneda (Multimoneda)
                  </span>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.enableSecondaryCurrency}
                      onChange={(e) => setFormData({ ...formData, enableSecondaryCurrency: e.target.checked })}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-900 border-slate-700"
                    />
                    <span className="text-[11px] font-semibold text-indigo-300">Habilitar Referencia USD</span>
                  </label>
                </div>

                {formData.enableSecondaryCurrency ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-slate-400 text-[11px] mb-1">Código Segunda</label>
                        <input
                          type="text"
                          value={formData.secondaryCurrency.code}
                          onChange={(e) => setFormData({
                            ...formData,
                            secondaryCurrency: { ...formData.secondaryCurrency, code: e.target.value.toUpperCase() }
                          })}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono font-bold"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 text-[11px] mb-1">Símbolo</label>
                        <input
                          type="text"
                          value={formData.secondaryCurrency.symbol}
                          onChange={(e) => setFormData({
                            ...formData,
                            secondaryCurrency: { ...formData.secondaryCurrency, symbol: e.target.value }
                          })}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-bold text-center"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 text-[11px] mb-1">Tasa Cambio ($1 {formData.secondaryCurrency.code} =)</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0.0001"
                          required={formData.enableSecondaryCurrency}
                          value={formData.exchangeRate}
                          onChange={(e) => setFormData({ ...formData, exchangeRate: Number(e.target.value) })}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-amber-400 font-bold text-right"
                        />
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-400">
                      Equivalencia actual: <strong>1 {formData.secondaryCurrency.code} = {formData.exchangeRate} {formData.primaryCurrency.code}</strong>.
                    </p>
                  </div>
                ) : (
                  <p className="text-slate-500 py-3 text-[11px] italic text-center">
                    Segunda moneda deshabilitada.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/30 flex items-center space-x-2 cursor-pointer transition-all active:scale-95"
            >
              <Save className="w-4 h-4" />
              <span>Guardar Configuración Regional</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: BRANCHES MANAGEMENT */}
      {activeTab === 'branches' && (
        <div className="space-y-4">
          <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Building2 className="w-5 h-5 text-indigo-400" />
                Catálogo de Sucursales y Puntos de Venta
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Administre las sedes del negocio, asigne códigos únicos e identifique la casa matriz.
              </p>
            </div>

            <button
              onClick={() => {
                setBranchToEdit(null);
                setIsBranchModalOpen(true);
              }}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md flex items-center space-x-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nueva Sucursal</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {branches.map((branch) => (
              <div
                key={branch.id}
                className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 space-y-3 relative overflow-hidden flex flex-col justify-between"
              >
                {branch.isMain && (
                  <span className="absolute top-0 right-0 bg-amber-500 text-slate-950 text-[10px] font-black px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                    Sede Matriz
                  </span>
                )}

                <div className="space-y-1 pr-12">
                  <span className="text-[11px] font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 inline-block">
                    {branch.code}
                  </span>
                  <h4 className="text-base font-bold text-white leading-snug">{branch.name}</h4>
                </div>

                <div className="space-y-1.5 text-xs text-slate-300 pt-2 border-t border-slate-800">
                  {branch.address && (
                    <div className="flex items-start space-x-2">
                      <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                      <span className="text-slate-400">{branch.address}</span>
                    </div>
                  )}
                  {branch.phone && (
                    <div className="flex items-center space-x-2">
                      <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                      <span className="text-slate-400 font-mono">{branch.phone}</span>
                    </div>
                  )}
                </div>

                <div className="pt-3 flex items-center justify-between border-t border-slate-800">
                  <span className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Activa
                  </span>

                  <button
                    onClick={() => {
                      setBranchToEdit(branch);
                      setIsBranchModalOpen(true);
                    }}
                    className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer flex items-center space-x-1 text-xs"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Editar</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: USERS, ROLES & PERMISSIONS */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-400" />
                Gestión de Usuarios, Cargos y Permisos por Vista
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Asigne y configure de forma personalizada qué pantallas y funciones puede ver cada tipo de usuario en el sistema.
              </p>
            </div>

            <button
              onClick={() => {
                setUserToEdit(null);
                setIsUserModalOpen(true);
              }}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md flex items-center space-x-1.5 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Usuario</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {users.map((user) => (
              <div
                key={user.id}
                className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 space-y-4 flex flex-col justify-between hover:border-slate-700 transition-all"
              >
                <div className="flex items-start space-x-3.5">
                  <img
                    src={user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                    alt={user.name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-indigo-500/50 shrink-0 shadow-md"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-sm text-white truncate">{user.name}</h4>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold shrink-0">
                        PIN: {user.pinCode}
                      </span>
                    </div>

                    <p className="text-xs text-indigo-300 font-semibold">{user.roleName}</p>
                    <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                    <p className="text-[10px] text-slate-500 mt-1 font-medium flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-slate-400" />
                      <span>Sucursal:</span>
                      <span className="text-slate-300 font-semibold">{user.branchName}</span>
                    </p>
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 text-[11px] text-slate-400 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-300 block">Vistas y Permisos Habilitados:</span>
                    <button
                      onClick={() => {
                        setUserToEdit(user);
                        setIsUserModalOpen(true);
                      }}
                      className="text-[10px] text-indigo-400 hover:underline font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Shield className="w-3 h-3" />
                      <span>Configurar Vistas</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1 text-[10px]">
                    {user.permissions.canUsePOS && (
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">Caja POS</span>
                    )}
                    {user.permissions.canManageProducts && (
                      <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-medium">Catálogo Productos</span>
                    )}
                    {user.permissions.canCreateMovements && (
                      <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30 font-medium">Entradas/Salidas</span>
                    )}
                    {user.permissions.canViewReports && (
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-medium">Reportes IA</span>
                    )}
                    {user.permissions.canManageSuppliers && (
                      <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 font-medium">Proveedores</span>
                    )}
                    {user.permissions.canManageSettings && (
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 font-medium">Ajustes / País</span>
                    )}
                    {user.permissions.canManageUsers && (
                      <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 font-medium">Gestión Permisos</span>
                    )}
                    {user.permissions.canManageBranches && (
                      <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-medium">Sucursales</span>
                    )}
                    {user.permissions.canViewFinancials && (
                      <span className="px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30 font-medium">Márgenes/Costos</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Activo
                  </span>

                  <button
                    onClick={() => {
                      setUserToEdit(user);
                      setIsUserModalOpen(true);
                    }}
                    className="p-1.5 text-indigo-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer flex items-center space-x-1 text-xs font-semibold"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Editar Usuario / Permisos</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SUSCRIPCIONES Y PLANES (SUPER ADMIN) */}
      {activeTab === 'subscriptions' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Super Admin Notice Banner */}
          <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
                <Crown className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                  Consola de Licenciamiento & Suscripciones (Super Admin)
                </h4>
                <p className="text-xs text-slate-300 mt-0.5">
                  Super Administrador Autorizado: <span className="font-bold text-white bg-slate-900 px-2 py-0.5 rounded border border-amber-500/40">daviex14@gmail.com</span>
                </p>
              </div>
            </div>
            <span className="text-[11px] font-medium text-slate-400 bg-slate-950/80 px-3 py-1 rounded-lg border border-slate-800">
              ⚡ Control total de límites, precios y módulos por plan
            </span>
          </div>

          {/* Active Plan Banner & Meters */}
          <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
                  <Crown className="w-7 h-7" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Estado de Licencia Empresa</span>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase border ${
                      subscription.status === 'active' 
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' 
                        : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                    }`}>
                      {subscription.status === 'active' ? '✓ Activa' : 'Expirada'}
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-white tracking-tight mt-0.5">
                    {subscription.planName}
                  </h3>
                </div>
              </div>

              <div className="text-right text-xs text-slate-400 space-y-1">
                <div><span className="text-slate-500">Asignado Por:</span> <span className="font-semibold text-slate-200">{subscription.assignedBy || 'Daviex Super Admin (daviex14@gmail.com)'}</span></div>
                <div><span className="text-slate-500">Vencimiento:</span> <span className="font-semibold text-emerald-400">{new Date(subscription.expiresAt).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}</span></div>
              </div>
            </div>

            {/* Live Usage Counters vs Plan Limits */}
            <div>
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-indigo-400" />
                Consumo de Recursos vs Límites del Plan Asignado
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Branches Gauge */}
                {(() => {
                  const plan = subscriptionPlans[subscription.planId] || SUBSCRIPTION_PLANS[subscription.planId];
                  const maxB = plan.maxBranches;
                  const currentB = branches.length;
                  const pct = maxB >= 999 ? 10 : Math.min(100, Math.round((currentB / maxB) * 100));

                  return (
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-slate-400 flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-indigo-400" /> Sucursales Activas
                        </span>
                        <span className="text-white font-bold">
                          {currentB} / {maxB >= 999 ? '∞ Ilimitadas' : maxB}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })()}

                {/* Products Gauge */}
                {(() => {
                  const plan = subscriptionPlans[subscription.planId] || SUBSCRIPTION_PLANS[subscription.planId];
                  const maxP = plan.maxProducts;
                  const currentP = productsCount;
                  const pct = maxP >= 99999 ? 15 : Math.min(100, Math.round((currentP / maxP) * 100));

                  return (
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-slate-400 flex items-center gap-1.5">
                          <Package className="w-3.5 h-3.5 text-blue-400" /> Catálogo SKUs
                        </span>
                        <span className="text-white font-bold">
                          {currentP} / {maxP >= 99999 ? '∞ Ilimitados' : maxP}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })()}

                {/* Users Gauge */}
                {(() => {
                  const plan = subscriptionPlans[subscription.planId] || SUBSCRIPTION_PLANS[subscription.planId];
                  const maxU = plan.maxUsers;
                  const currentU = users.length;
                  const pct = maxU >= 999 ? 12 : Math.min(100, Math.round((currentU / maxU) * 100));

                  return (
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-slate-400 flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-emerald-400" /> Usuarios Registrados
                        </span>
                        <span className="text-white font-bold">
                          {currentU} / {maxU >= 999 ? '∞ Ilimitados' : maxU}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>

          {/* Matriz de Suscripciones (Planes Gratuito, Pro y Élite) */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Crown className="w-5 h-5 text-amber-400" />
                  Matriz de Suscripciones Edición Super Admin (daviex14@gmail.com)
                </h3>
                <p className="text-xs text-slate-400">
                  Puedes editar los precios, límites y características de cualquiera de los planes, o asignar el plan activo a la empresa.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {(Object.keys(subscriptionPlans) as SubscriptionPlanId[]).map((planKey) => {
                const plan = subscriptionPlans[planKey];
                const isCurrent = subscription.planId === plan.id;

                return (
                  <div 
                    key={plan.id}
                    className={`p-5 rounded-2xl border transition-all relative flex flex-col justify-between ${
                      isCurrent
                        ? 'bg-slate-900 border-amber-500/80 shadow-2xl shadow-amber-500/10 ring-1 ring-amber-500/50'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                    }`}
                  >
                    {isCurrent && (
                      <div className="absolute -top-3 right-4 px-3 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black text-[10px] tracking-wider uppercase shadow-md flex items-center gap-1">
                        <Crown className="w-3 h-3" />
                        Plan Asignado
                      </div>
                    )}

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold border ${plan.badgeColor}`}>
                            {plan.name}
                          </span>

                          <button
                            type="button"
                            onClick={() => {
                              setPlanToEdit(plan);
                              setIsPlanModalOpen(true);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[11px] font-bold transition-all cursor-pointer flex items-center space-x-1"
                            title="Super Admin: Editar precios, capacidades y módulos de este plan"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Editar Plan</span>
                          </button>
                        </div>

                        <div className="flex items-baseline space-x-1 pt-1">
                          <span className="text-2xl font-black text-white">
                            {plan.priceMonthlyUsd === 0 ? 'Gratis' : `$${plan.priceMonthlyUsd}`}
                          </span>
                          {plan.priceMonthlyUsd > 0 && <span className="text-xs text-slate-400 font-semibold">USD / mes</span>}
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {plan.description}
                        </p>
                      </div>

                      <div className="space-y-2 pt-3 border-t border-slate-800/80">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Características e Inclusiones:</p>
                        <ul className="space-y-2 text-xs text-slate-300">
                          {plan.features.map((feat, idx) => (
                            <li key={idx} className="flex items-start space-x-2">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                              <span className="text-slate-200">{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-6">
                      <button
                        onClick={() => {
                          const updatedSub: CompanySubscription = {
                            planId: plan.id,
                            planName: plan.name,
                            status: 'active',
                            assignedAt: new Date().toISOString(),
                            expiresAt: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString(),
                            assignedBy: 'Daviex Super Admin (daviex14@gmail.com)',
                            notes: `Plan ${plan.name} asignado desde la consola por Daviex Super Admin (daviex14@gmail.com).`,
                          };
                          onSaveSubscription(updatedSub);
                        }}
                        disabled={isCurrent}
                        className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs transition-all cursor-pointer flex items-center justify-center space-x-2 ${
                          isCurrent
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 cursor-default opacity-80'
                            : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg hover:shadow-indigo-500/20'
                        }`}
                      >
                        {isCurrent ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>Plan Actual Activo</span>
                          </>
                        ) : (
                          <>
                            <Zap className="w-4 h-4 text-amber-300" />
                            <span>Asignar {plan.name}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <BranchModal
        isOpen={isBranchModalOpen}
        onClose={() => setIsBranchModalOpen(false)}
        branchToEdit={branchToEdit}
        onSaveBranch={onSaveBranch}
      />

      <UserModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        userToEdit={userToEdit}
        branches={branches}
        onSaveUser={onSaveUser}
      />

      <PlanModal
        isOpen={isPlanModalOpen}
        onClose={() => setIsPlanModalOpen(false)}
        planToEdit={planToEdit}
        onSavePlan={(updatedPlan) => {
          if (onSaveSubscriptionPlan) {
            onSaveSubscriptionPlan(updatedPlan);
          }
        }}
      />
    </div>
  );
};

