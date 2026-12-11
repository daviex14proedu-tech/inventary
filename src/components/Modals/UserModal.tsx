import React, { useState, useEffect } from 'react';
import { X, User as UserIcon, Save, KeyRound, Building2, Shield, Mail, CheckSquare, Square, Eye, Lock } from 'lucide-react';
import { User, UserRole, Branch, RolePermissions } from '../../types';
import { ADMIN_PERMISSIONS, GERENTE_PERMISSIONS, CAJERO_PERMISSIONS, INVENTARIO_PERMISSIONS } from '../../data/initialData';

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  userToEdit?: User | null;
  branches: Branch[];
  onSaveUser: (userData: Partial<User> & { name: string; email: string; role: UserRole; permissions: RolePermissions }) => void;
}

export const UserModal: React.FC<UserModalProps> = ({
  isOpen,
  onClose,
  userToEdit,
  branches,
  onSaveUser,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('cajero');
  const [branchId, setBranchId] = useState('branch-main');
  const [pinCode, setPinCode] = useState('1234');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [permissions, setPermissions] = useState<RolePermissions>(CAJERO_PERMISSIONS);
  const [customizingPermissions, setCustomizingPermissions] = useState(false);

  const getRoleDefaultPermissions = (selectedRole: UserRole): RolePermissions => {
    switch (selectedRole) {
      case 'admin':
        return ADMIN_PERMISSIONS;
      case 'gerente':
        return GERENTE_PERMISSIONS;
      case 'inventario':
        return INVENTARIO_PERMISSIONS;
      case 'cajero':
      default:
        return CAJERO_PERMISSIONS;
    }
  };

  useEffect(() => {
    if (userToEdit) {
      setName(userToEdit.name || '');
      setEmail(userToEdit.email || '');
      setRole(userToEdit.role || 'cajero');
      setBranchId(userToEdit.branchId || 'branch-main');
      setPinCode(userToEdit.pinCode || '1234');
      setAvatarUrl(userToEdit.avatarUrl || '');
      setPermissions(userToEdit.permissions || getRoleDefaultPermissions(userToEdit.role));
      setCustomizingPermissions(true);
    } else {
      setName('');
      setEmail('');
      setRole('cajero');
      setBranchId(branches[0]?.id || 'branch-main');
      setPinCode('1234');
      setAvatarUrl('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150');
      setPermissions(CAJERO_PERMISSIONS);
      setCustomizingPermissions(false);
    }
  }, [userToEdit, isOpen, branches]);

  if (!isOpen) return null;

  const getRoleName = (selectedRole: UserRole) => {
    switch (selectedRole) {
      case 'admin':
        return 'Administrador General';
      case 'gerente':
        return 'Gerente de Sucursal';
      case 'inventario':
        return 'Auxiliar de Inventario';
      case 'cajero':
      default:
        return 'Cajero / Operador POS';
    }
  };

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    if (!customizingPermissions) {
      setPermissions(getRoleDefaultPermissions(newRole));
    }
  };

  const togglePermission = (key: keyof RolePermissions) => {
    setPermissions(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
    setCustomizingPermissions(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    const assignedBranch = branchId === 'all' 
      ? 'Todas las Sucursales' 
      : branches.find(b => b.id === branchId)?.name || 'Sucursal Asignada';

    onSaveUser({
      id: userToEdit?.id,
      name,
      email,
      role,
      roleName: getRoleName(role),
      branchId,
      branchName: assignedBranch,
      pinCode,
      avatarUrl: avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      permissions,
      isActive: true,
    });
    onClose();
  };

  const permissionItems: { key: keyof RolePermissions; label: string; desc: string }[] = [
    { key: 'canUsePOS', label: 'Terminal Punto de Venta (POS)', desc: 'Vista de caja, cobranza y generación de tickets' },
    { key: 'canManageProducts', label: 'Catálogo de Productos', desc: 'Ver, agregar y editar productos e inventarios' },
    { key: 'canCreateMovements', label: 'Entradas y Salidas', desc: 'Registrar compras, mermas y trasferencias entre sucursales' },
    { key: 'canViewReports', label: 'Reportes y Diagnósticos IA', desc: 'Ver reportes diarios, métricas de ventas e insights' },
    { key: 'canManageSuppliers', label: 'Proveedores', desc: 'Vista y gestión del catálogo de proveedores' },
    { key: 'canManageSettings', label: 'Ajustes del Sistema / País', desc: 'Configurar impuestos, moneda y datos del negocio' },
    { key: 'canManageUsers', label: 'Gestión de Usuarios y Permisos', desc: 'Crear usuarios y modificar matriz de vistas' },
    { key: 'canManageBranches', label: 'Gestión de Sucursales', desc: 'Crear, editar y habilitar puntos de venta' },
    { key: 'canViewFinancials', label: 'Precios de Costo y Márgenes', desc: 'Ver utilidad neta y costo unitario de articulos' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-150 my-auto">
        <div className="flex items-center justify-between px-5 py-4 bg-slate-800/80 border-b border-slate-700/80">
          <div className="flex items-center space-x-2">
            <UserIcon className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-white text-base">
              {userToEdit ? 'Editar Usuario y Permisos de Vista' : 'Nuevo Usuario / Asignar Cargos'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs max-h-[85vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Nombre Completo *
              </label>
              <input
                type="text"
                required
                placeholder="Ej: Carlos Mendoza"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-medium focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Correo Electrónico *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                <input
                  type="email"
                  required
                  placeholder="usuario@empresa.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-white font-medium focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Cargo Base *
              </label>
              <div className="relative">
                <Shield className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                <select
                  value={role}
                  onChange={(e) => handleRoleChange(e.target.value as UserRole)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-white font-semibold focus:outline-none focus:border-indigo-500"
                >
                  <option value="admin">Administrador General</option>
                  <option value="gerente">Gerente de Sucursal</option>
                  <option value="cajero">Cajero / POS</option>
                  <option value="inventario">Aux. Inventario</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Sucursal Asignada *
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                <select
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-white font-medium focus:outline-none focus:border-indigo-500"
                >
                  {role === 'admin' && (
                    <option value="all">Todas las Sucursales</option>
                  )}
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                PIN Cobro POS (4 Dígitos)
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                <input
                  type="text"
                  maxLength={4}
                  required
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-amber-400 font-mono font-bold tracking-widest focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* PERMISSIONS & VIEW CONFIGURATOR MATRIX */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <label className="font-bold text-white text-xs flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-indigo-400" />
                <span>Configuración de Vistas y Permisos Habilitados</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setPermissions(getRoleDefaultPermissions(role));
                  setCustomizingPermissions(false);
                }}
                className="text-[10px] text-indigo-400 hover:underline font-medium"
              >
                Restablecer por Defecto ({getRoleName(role)})
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {permissionItems.map((item) => {
                const isEnabled = Boolean(permissions[item.key]);
                return (
                  <button
                    type="button"
                    key={item.key}
                    onClick={() => togglePermission(item.key)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-start space-x-2.5 ${
                      isEnabled
                        ? 'bg-indigo-600/15 border-indigo-500/80 text-white'
                        : 'bg-slate-900/90 border-slate-800 text-slate-400 hover:bg-slate-800/80'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {isEnabled ? (
                        <CheckSquare className="w-4 h-4 text-indigo-400" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-600" />
                      )}
                    </div>
                    <div>
                      <span className={`block font-bold text-[11px] ${isEnabled ? 'text-indigo-200' : 'text-slate-400'}`}>
                        {item.label}
                      </span>
                      <span className="text-[10px] text-slate-500 block leading-tight">
                        {item.desc}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 flex justify-end space-x-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold flex items-center space-x-1.5 cursor-pointer shadow-md shadow-indigo-600/30"
            >
              <Save className="w-4 h-4" />
              <span>Guardar Configuración</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
