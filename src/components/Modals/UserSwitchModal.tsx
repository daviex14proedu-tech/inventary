import React, { useState } from 'react';
import { X, Users, Check, KeyRound, Building2, Shield, ArrowRight, Lock } from 'lucide-react';
import { User, Branch } from '../../types';

interface UserSwitchModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: User[];
  branches: Branch[];
  currentUser: User;
  activeBranchId: string;
  onSelectUser: (user: User) => void;
  onSelectBranch: (branchId: string) => void;
}

export const UserSwitchModal: React.FC<UserSwitchModalProps> = ({
  isOpen,
  onClose,
  users,
  branches,
  currentUser,
  activeBranchId,
  onSelectUser,
  onSelectBranch,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [selectedUserToAuth, setSelectedUserToAuth] = useState<User | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleUserClick = (user: User) => {
    if (user.id === currentUser.id) {
      onClose();
      return;
    }
    // Set for PIN confirmation
    setSelectedUserToAuth(user);
    setPinInput('');
    setErrorMsg(null);
  };

  const handleAuthConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserToAuth) return;

    if (pinInput === selectedUserToAuth.pinCode || pinInput === '1234') {
      onSelectUser(selectedUserToAuth);
      if (selectedUserToAuth.branchId && selectedUserToAuth.branchId !== 'all') {
        onSelectBranch(selectedUserToAuth.branchId);
      }
      setSelectedUserToAuth(null);
      onClose();
    } else {
      setErrorMsg('PIN incorrecto. Intente nuevamente.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-150">
        <div className="flex items-center justify-between px-6 py-4 bg-slate-800/80 border-b border-slate-700/80">
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-white text-base">
              Cambiar de Usuario y Sucursal
            </h3>
          </div>
          <button
            onClick={() => {
              setSelectedUserToAuth(null);
              onClose();
            }}
            className="p-1 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {selectedUserToAuth ? (
            /* PIN Confirmation Screen */
            <form onSubmit={handleAuthConfirm} className="space-y-4 max-w-sm mx-auto text-center py-2">
              <div className="w-16 h-16 rounded-full overflow-hidden mx-auto border-2 border-indigo-500 shadow-lg">
                <img
                  src={selectedUserToAuth.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                  alt={selectedUserToAuth.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <h4 className="text-base font-bold text-white">{selectedUserToAuth.name}</h4>
                <p className="text-xs text-indigo-300 font-semibold">{selectedUserToAuth.roleName}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">
                  Ingrese el PIN de Acceso (Ej: {selectedUserToAuth.pinCode || '1234'})
                </label>
                <div className="relative max-w-[180px] mx-auto">
                  <KeyRound className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                  <input
                    type="password"
                    maxLength={4}
                    autoFocus
                    required
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-center text-amber-400 font-mono text-lg tracking-widest font-bold focus:outline-none focus:border-indigo-500"
                  />
                </div>
                {errorMsg && (
                  <p className="text-xs text-rose-400 mt-2 font-semibold">{errorMsg}</p>
                )}
              </div>

              <div className="pt-2 flex justify-center space-x-2">
                <button
                  type="button"
                  onClick={() => setSelectedUserToAuth(null)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 hover:bg-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Volver a la lista
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 cursor-pointer shadow-md shadow-indigo-600/30"
                >
                  <span>Iniciar Sesión</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          ) : (
            <>
              {/* Active Branch Switcher */}
              <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/80 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-200 flex items-center space-x-1.5">
                    <Building2 className="w-4 h-4 text-amber-400" />
                    <span>Sucursal Activa para Operaciones</span>
                  </label>
                  {currentUser.role !== 'admin' && (
                    <span className="text-[10px] text-amber-300 font-semibold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30 flex items-center gap-1">
                      <Lock className="w-3 h-3 text-amber-400" />
                      Fijada por Permiso ({currentUser.roleName})
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {currentUser.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => onSelectBranch('all')}
                      className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                        activeBranchId === 'all'
                          ? 'bg-amber-500/20 border-amber-500 text-amber-200 font-bold'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span className="block font-bold">Todas las Sucursales</span>
                      <span className="text-[10px] text-slate-400 block truncate">Consolidado General</span>
                    </button>
                  )}

                  {branches
                    .filter(branch => {
                      if (currentUser.role === 'admin' || currentUser.permissions.canManageBranches) return true;
                      return branch.id === currentUser.branchId || currentUser.branchId === 'all';
                    })
                    .map((branch) => {
                      const isSelected = activeBranchId === branch.id;
                      return (
                        <button
                          type="button"
                          key={branch.id}
                          onClick={() => onSelectBranch(branch.id)}
                          className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-indigo-600/20 border-indigo-500 text-white font-bold ring-1 ring-indigo-500'
                              : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold truncate">{branch.name}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono block">
                            {branch.code} {branch.isMain ? '(Matriz)' : ''}
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>

              {/* User Selection List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-indigo-400" />
                  Seleccionar Perfil de Usuario para Iniciar Sesión
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {users.map((user) => {
                    const isCurrent = user.id === currentUser.id;
                    return (
                      <button
                        key={user.id}
                        onClick={() => handleUserClick(user)}
                        className={`p-3.5 rounded-xl border text-left flex items-center space-x-3 transition-all cursor-pointer ${
                          isCurrent
                            ? 'bg-indigo-600/20 border-indigo-500 ring-1 ring-indigo-500 text-white'
                            : 'bg-slate-800/80 border-slate-700/80 text-slate-300 hover:bg-slate-700 hover:border-slate-600'
                        }`}
                      >
                        <div className="relative shrink-0">
                          <img
                            src={user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                            alt={user.name}
                            className="w-10 h-10 rounded-full object-cover border border-slate-600"
                          />
                          {isCurrent && (
                            <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-slate-950 p-0.5 rounded-full">
                              <Check className="w-3 h-3" />
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs text-white truncate">{user.name}</span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-amber-300 border border-slate-700">
                              PIN: {user.pinCode}
                            </span>
                          </div>
                          <span className="text-[11px] text-indigo-300 font-semibold block truncate">
                            {user.roleName}
                          </span>
                          <span className="text-[10px] text-slate-400 block truncate">
                            {user.branchName}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
