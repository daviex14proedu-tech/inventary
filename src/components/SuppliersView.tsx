import React, { useState } from 'react';
import { Supplier } from '../types';
import { 
  Truck, 
  Mail, 
  Phone, 
  User, 
  Clock, 
  Plus, 
  Search, 
  FileText 
} from 'lucide-react';

interface SuppliersViewProps {
  suppliers: Supplier[];
  onSaveSupplier: (supplier: Partial<Supplier> & { name: string }) => void;
}

export const SuppliersView: React.FC<SuppliersViewProps> = ({
  suppliers,
  onSaveSupplier,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<Supplier>>({
    name: '',
    contactPerson: '',
    email: '',
    phone: '',
    categories: [],
    leadTimeDays: 3,
    notes: '',
  });

  const filteredSuppliers = suppliers.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;
    onSaveSupplier({
      id: formData.id,
      name: formData.name,
      contactPerson: formData.contactPerson || '',
      email: formData.email || '',
      phone: formData.phone || '',
      categories: typeof formData.categories === 'string' 
        ? (formData.categories as string).split(',').map(c => c.trim()) 
        : formData.categories || [],
      leadTimeDays: Number(formData.leadTimeDays) || 3,
      notes: formData.notes || '',
    });
    setIsModalOpen(false);
    setFormData({ name: '', contactPerson: '', email: '', phone: '', categories: [], leadTimeDays: 3, notes: '' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-md">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            Directorio de Proveedores
            <Truck className="w-5 h-5 text-indigo-400" />
          </h2>
          <p className="text-xs text-slate-400">
            Contactos, canales de pedido y tiempos de entrega estimados (Lead Time).
          </p>
        </div>

        <button
          onClick={() => {
            setFormData({ name: '', contactPerson: '', email: '', phone: '', categories: [], leadTimeDays: 3, notes: '' });
            setIsModalOpen(true);
          }}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md shadow-indigo-600/30 transition-all flex items-center space-x-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Proveedor</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
          <input
            type="text"
            placeholder="Buscar por Nombre, Contacto o Email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-800 text-white placeholder-slate-500 text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Grid of Supplier Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSuppliers.map((s) => (
          <div
            key={s.id}
            className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-md flex flex-col justify-between space-y-4 hover:border-slate-700 transition-colors"
          >
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-white text-sm">{s.name}</h3>
                  <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                    <User className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{s.contactPerson || 'Contacto no especificado'}</span>
                  </p>
                </div>
                <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">
                  <Truck className="w-4 h-4" />
                </div>
              </div>

              <div className="mt-4 space-y-2 text-xs text-slate-300">
                {s.email && (
                  <div className="flex items-center space-x-2">
                    <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <a href={`mailto:${s.email}`} className="text-indigo-400 hover:underline truncate">
                      {s.email}
                    </a>
                  </div>
                )}
                {s.phone && (
                  <div className="flex items-center space-x-2">
                    <Phone className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>{s.phone}</span>
                  </div>
                )}
                <div className="flex items-center space-x-2">
                  <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>Tiempo de entrega: <strong className="text-slate-200">{s.leadTimeDays} días</strong></span>
                </div>
              </div>

              {s.categories && s.categories.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {s.categories.map((cat, i) => (
                    <span key={i} className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] text-slate-300">
                      {cat}
                    </span>
                  ))}
                </div>
              )}

              {s.notes && (
                <p className="mt-3 text-[11px] text-slate-400 italic bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/80">
                  "{s.notes}"
                </p>
              )}
            </div>
          </div>
        ))}

        {filteredSuppliers.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500 text-xs">
            No hay proveedores registrados.
          </div>
        )}
      </div>

      {/* Supplier Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 text-white">
            <h3 className="text-base font-bold text-white">
              {formData.id ? 'Editar Proveedor' : 'Nuevo Proveedor'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Nombre de la Empresa *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Distribuidora Nacional"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Persona de Contacto</label>
                <input
                  type="text"
                  placeholder="Ej: Laura Pérez"
                  value={formData.contactPerson || ''}
                  onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="contacto@empresa.com"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Teléfono</label>
                  <input
                    type="text"
                    placeholder="+52 55..."
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Tiempo de Entrega (Días)</label>
                <input
                  type="number"
                  min="1"
                  value={formData.leadTimeDays || 3}
                  onChange={(e) => setFormData({ ...formData, leadTimeDays: Number(e.target.value) })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Categorías que Suministra (separadas por coma)</label>
                <input
                  type="text"
                  placeholder="Ej: Electrónica, Accesorios, Papelería"
                  value={Array.isArray(formData.categories) ? formData.categories.join(', ') : formData.categories || ''}
                  onChange={(e) => setFormData({ ...formData, categories: e.target.value as any })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Notas</label>
                <textarea
                  rows={2}
                  placeholder="Horarios de pedido, condiciones de pago..."
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold"
                >
                  Guardar Proveedor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
