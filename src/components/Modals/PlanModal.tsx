import React, { useState, useEffect } from 'react';
import { X, Crown, Save, CheckSquare, Square, DollarSign, Building2, Package, Users, Sparkles, Globe, AlignLeft, ListPlus } from 'lucide-react';
import { SubscriptionPlan, SubscriptionPlanId } from '../../types';

interface PlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  planToEdit: SubscriptionPlan | null;
  onSavePlan: (updatedPlan: SubscriptionPlan) => void;
}

export const PlanModal: React.FC<PlanModalProps> = ({
  isOpen,
  onClose,
  planToEdit,
  onSavePlan,
}) => {
  const [name, setName] = useState('');
  const [priceMonthlyUsd, setPriceMonthlyUsd] = useState<number>(0);
  const [description, setDescription] = useState('');
  const [maxBranches, setMaxBranches] = useState<number>(1);
  const [unlimitedBranches, setUnlimitedBranches] = useState<boolean>(false);
  const [maxProducts, setMaxProducts] = useState<number>(50);
  const [unlimitedProducts, setUnlimitedProducts] = useState<boolean>(false);
  const [maxUsers, setMaxUsers] = useState<number>(2);
  const [unlimitedUsers, setUnlimitedUsers] = useState<boolean>(false);
  const [aiDiagnostics, setAiDiagnostics] = useState<boolean>(false);
  const [multiCurrency, setMultiCurrency] = useState<boolean>(false);
  const [featuresText, setFeaturesText] = useState<string>('');

  useEffect(() => {
    if (planToEdit) {
      setName(planToEdit.name || '');
      setPriceMonthlyUsd(planToEdit.priceMonthlyUsd ?? 0);
      setDescription(planToEdit.description || '');

      setUnlimitedBranches((planToEdit.maxBranches ?? 1) >= 999);
      setMaxBranches((planToEdit.maxBranches ?? 1) >= 999 ? 10 : (planToEdit.maxBranches ?? 1));

      setUnlimitedProducts((planToEdit.maxProducts ?? 50) >= 99999);
      setMaxProducts((planToEdit.maxProducts ?? 50) >= 99999 ? 1000 : (planToEdit.maxProducts ?? 50));

      setUnlimitedUsers((planToEdit.maxUsers ?? 2) >= 999);
      setMaxUsers((planToEdit.maxUsers ?? 2) >= 999 ? 20 : (planToEdit.maxUsers ?? 2));

      setAiDiagnostics(!!planToEdit.aiDiagnostics);
      setMultiCurrency(!!planToEdit.multiCurrency);
      setFeaturesText((planToEdit.features || []).join('\n'));
    }
  }, [planToEdit, isOpen]);

  if (!isOpen || !planToEdit) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const featuresList = featuresText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    const updatedPlan: SubscriptionPlan = {
      ...planToEdit,
      name: name.trim(),
      priceMonthlyUsd: Number(priceMonthlyUsd),
      description: description.trim(),
      maxBranches: unlimitedBranches ? 999 : Number(maxBranches),
      maxProducts: unlimitedProducts ? 999999 : Number(maxProducts),
      maxUsers: unlimitedUsers ? 999 : Number(maxUsers),
      aiDiagnostics,
      multiCurrency,
      features: featuresList,
    };

    onSavePlan(updatedPlan);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Editar Plan de Suscripción: <span className="text-amber-400">{planToEdit.name}</span>
              </h3>
              <p className="text-xs text-slate-400">
                Ajuste los límites operativos, precios e inclusiones del plan para la empresa (Daviex Super Admin).
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* Plan Name & Price */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Nombre del Plan *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Plan Pro Negocio"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                Precio Mensual (USD) *
              </label>
              <input
                type="number"
                min="0"
                step="1"
                required
                value={priceMonthlyUsd}
                onChange={(e) => setPriceMonthlyUsd(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <AlignLeft className="w-3.5 h-3.5 text-indigo-400" />
              Descripción Resumida
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descripción para informar al cliente o equipo sobre el alcance del plan..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Limits: Branches, Products, Users */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-4">
            <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider">
              Límites Operativos de la Empresa
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Branch limit */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-300 flex items-center justify-between">
                  <span className="flex items-center gap-1"><Building2 className="w-3 h-3 text-indigo-400" /> Sucursales</span>
                  <button
                    type="button"
                    onClick={() => setUnlimitedBranches(!unlimitedBranches)}
                    className="text-[10px] text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {unlimitedBranches ? <CheckSquare className="w-3 h-3" /> : <Square className="w-3 h-3" />}
                    <span>Ilimitadas</span>
                  </button>
                </label>
                <input
                  type="number"
                  disabled={unlimitedBranches}
                  min="1"
                  value={unlimitedBranches ? 999 : maxBranches}
                  onChange={(e) => setMaxBranches(parseInt(e.target.value) || 1)}
                  className={`w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white ${
                    unlimitedBranches ? 'opacity-50 cursor-not-allowed' : 'focus:border-amber-500'
                  }`}
                />
              </div>

              {/* Product limit */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-300 flex items-center justify-between">
                  <span className="flex items-center gap-1"><Package className="w-3 h-3 text-blue-400" /> Productos SKU</span>
                  <button
                    type="button"
                    onClick={() => setUnlimitedProducts(!unlimitedProducts)}
                    className="text-[10px] text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {unlimitedProducts ? <CheckSquare className="w-3 h-3" /> : <Square className="w-3 h-3" />}
                    <span>Ilimitados</span>
                  </button>
                </label>
                <input
                  type="number"
                  disabled={unlimitedProducts}
                  min="1"
                  value={unlimitedProducts ? 999999 : maxProducts}
                  onChange={(e) => setMaxProducts(parseInt(e.target.value) || 1)}
                  className={`w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white ${
                    unlimitedProducts ? 'opacity-50 cursor-not-allowed' : 'focus:border-amber-500'
                  }`}
                />
              </div>

              {/* User limit */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-300 flex items-center justify-between">
                  <span className="flex items-center gap-1"><Users className="w-3 h-3 text-emerald-400" /> Usuarios/Cajeros</span>
                  <button
                    type="button"
                    onClick={() => setUnlimitedUsers(!unlimitedUsers)}
                    className="text-[10px] text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {unlimitedUsers ? <CheckSquare className="w-3 h-3" /> : <Square className="w-3 h-3" />}
                    <span>Ilimitados</span>
                  </button>
                </label>
                <input
                  type="number"
                  disabled={unlimitedUsers}
                  min="1"
                  value={unlimitedUsers ? 999 : maxUsers}
                  onChange={(e) => setMaxUsers(parseInt(e.target.value) || 1)}
                  className={`w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white ${
                    unlimitedUsers ? 'opacity-50 cursor-not-allowed' : 'focus:border-amber-500'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Module Toggles: AI & MultiCurrency */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700">
              <div className="flex items-center space-x-2.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <div>
                  <span className="text-xs font-bold text-white block">Diagnósticos IA</span>
                  <span className="text-[10px] text-slate-400 block">Reportes inteligentes e insights automáticos</span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={aiDiagnostics}
                onChange={(e) => setAiDiagnostics(e.target.checked)}
                className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer hover:border-slate-700">
              <div className="flex items-center space-x-2.5">
                <Globe className="w-4 h-4 text-indigo-400" />
                <div>
                  <span className="text-xs font-bold text-white block">Soporte Multimoneda</span>
                  <span className="text-[10px] text-slate-400 block">Facturación dual en USD y Moneda Local</span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={multiCurrency}
                onChange={(e) => setMultiCurrency(e.target.checked)}
                className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
              />
            </label>
          </div>

          {/* Features lines */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <ListPlus className="w-3.5 h-3.5 text-amber-400" />
              Inclusiones y Viñetas del Plan (Una por línea)
            </label>
            <textarea
              rows={4}
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              placeholder="Una característica por línea...&#10;Ejemplo:&#10;Sucursal Única (Matriz)&#10;Hasta 50 Productos registrados&#10;Terminal Punto de Venta POS"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center space-x-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Guardar Plan (Super Admin)</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
