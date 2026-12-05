import React, { useState } from 'react';
import { User, UserRole } from '../../types';
import { StorageService } from '../../services/storageService';
import { Shield, User as UserIcon, Building2, CheckCircle2, UserPlus, LogIn, X } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: User) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onLogin }) => {
  const [users, setUsers] = useState<User[]>(StorageService.getUsers());
  const [selectedUserId, setSelectedUserId] = useState<string>(users[0]?.id || '');
  const [isRegistering, setIsRegistering] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newCpf, setNewCpf] = useState('');
  const [newPhone, setNewPhone] = useState('');

  if (!isOpen) return null;

  const handleSelectUser = (e: React.FormEvent) => {
    e.preventDefault();
    const found = users.find((u) => u.id === selectedUserId);
    if (found) {
      StorageService.setCurrentUser(found);
      onLogin(found);
      onClose();
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newEmail) return;
    const newUser: User = {
      id: `user-${Date.now()}`,
      name: newName,
      email: newEmail,
      role: 'cidadao',
      cpf: newCpf || '000.000.000-00',
      phone: newPhone || '(71) 90000-0000',
    };
    StorageService.addUser(newUser);
    StorageService.setCurrentUser(newUser);
    setUsers(StorageService.getUsers());
    onLogin(newUser);
    onClose();
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'cidadao':
        return <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full font-medium">Cidadão</span>;
      case 'atendente':
        return <span className="bg-amber-100 text-amber-800 text-xs px-2 py-0.5 rounded-full font-medium">Atendente do Órgão</span>;
      case 'gestor':
        return <span className="bg-purple-100 text-purple-800 text-xs px-2 py-0.5 rounded-full font-medium">Gestor do Órgão</span>;
      case 'admin':
        return <span className="bg-red-100 text-red-800 text-xs px-2 py-0.5 rounded-full font-medium">Administrador</span>;
    }
  };

  const organizations = StorageService.getOrganizations();
  const getOrgName = (orgId?: string) => {
    if (!orgId) return 'Prefeitura de Salvador';
    const org = organizations.find((o) => o.id === orgId);
    return org ? org.code : '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-gradient-to-r from-blue-700 to-indigo-800 px-6 py-5 text-white flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Shield className="w-5 h-5 text-amber-300" />
              Central de Solicitações Urbanas
            </h3>
            <p className="text-xs text-blue-100 mt-1">Prefeitura Municipal de Salvador</p>
          </div>
          <button
            onClick={onClose}
            className="text-blue-100 hover:text-white bg-white/10 hover:bg-white/20 p-1.5 rounded-full transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {!isRegistering ? (
            <form onSubmit={handleSelectUser} className="space-y-4">
              <div className="flex justify-between items-center mb-1">
                <label className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                  <LogIn className="w-4 h-4 text-blue-600" />
                  Selecione um Perfil de Demonstração
                </label>
                <button
                  type="button"
                  onClick={() => setIsRegistering(true)}
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Criar nova conta
                </button>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {users.map((u) => (
                  <label
                    key={u.id}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                      selectedUserId === u.id
                        ? 'border-blue-600 bg-blue-50/50 shadow-xs'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="selectedUser"
                      value={u.id}
                      checked={selectedUserId === u.id}
                      onChange={() => setSelectedUserId(u.id)}
                      className="mt-1 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-bold text-slate-900 truncate">{u.name}</p>
                        {getRoleBadge(u.role)}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{u.email}</p>
                      {u.orgId && (
                        <p className="text-xs text-indigo-700 font-medium mt-1 flex items-center gap-1">
                          <Building2 className="w-3 h-3" /> Órgão: {getOrgName(u.orgId)}
                        </p>
                      )}
                    </div>
                  </label>
                ))}
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-xl transition shadow-sm flex items-center justify-center gap-2 mt-4"
              >
                <CheckCircle2 className="w-4 h-4" /> Entrar no Sistema
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="flex justify-between items-center mb-1">
                <h4 className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
                  <UserPlus className="w-4 h-4 text-blue-600" />
                  Cadastrar Novo Cidadão
                </h4>
                <button
                  type="button"
                  onClick={() => setIsRegistering(false)}
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                >
                  Voltar à seleção
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Nome Completo</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ex: Maria da Silva"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">E-mail</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="exemplo@email.com"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">CPF</label>
                  <input
                    type="text"
                    value={newCpf}
                    onChange={(e) => setNewCpf(e.target.value)}
                    placeholder="000.000.000-00"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Telefone / WhatsApp</label>
                  <input
                    type="text"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="(71) 99999-9999"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 rounded-xl transition shadow-sm flex items-center justify-center gap-2 mt-4"
              >
                <UserIcon className="w-4 h-4" /> Concluir Cadastro e Entrar
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
