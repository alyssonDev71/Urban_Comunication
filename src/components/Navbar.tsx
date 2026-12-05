import React, { useState } from 'react';
import { User, AppNotification } from '../types';
import { StorageService } from '../services/storageService';
import { Bell, ShieldAlert, User as UserIcon, LogOut, Building, CheckCircle2, AlertCircle, Info } from 'lucide-react';

interface NavbarProps {
  currentUser: User | null;
  onOpenLogin: () => void;
  onLogout: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  notifications: AppNotification[];
  onRefreshData: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onOpenLogin,
  onLogout,
  activeTab,
  setActiveTab,
  notifications,
  onRefreshData,
}) => {
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleNotificationClick = (n: AppNotification) => {
    StorageService.markNotificationAsRead(n.id);
    onRefreshData();
    setShowNotifDropdown(false);
  };

  const organizations = StorageService.getOrganizations();
  const getOrgName = (orgId?: string) => {
    if (!orgId) return 'Prefeitura de Salvador';
    const org = organizations.find((o) => o.id === orgId);
    return org ? org.code : '';
  };

  return (
    <header className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white shadow-lg sticky top-0 z-40 border-b border-blue-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-400 to-amber-600 flex items-center justify-center shadow-md">
              <ShieldAlert className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <h1 className="font-bold text-base sm:text-lg tracking-tight flex items-center gap-2">
                Salvador <span className="text-amber-400 font-light">Gestão Urbana</span>
              </h1>
              <p className="text-[10px] text-blue-200 uppercase tracking-widest hidden sm:block">
                Central Inteligente de Solicitações • Prefeitura de Salvador
              </p>
            </div>
          </div>

          {/* Navigation Tabs per Role */}
          {currentUser && (
            <nav className="hidden md:flex items-center gap-1 bg-white/10 p-1 rounded-xl backdrop-blur-sm border border-white/10">
              {currentUser.role === 'cidadao' && (
                <>
                  <button
                    onClick={() => setActiveTab('cidadao-dashboard')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                      activeTab === 'cidadao-dashboard' ? 'bg-blue-600 text-white shadow-sm' : 'text-blue-100 hover:bg-white/10'
                    }`}
                  >
                    Meus Protocolos
                  </button>
                  <button
                    onClick={() => setActiveTab('cidadao-nova')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                      activeTab === 'cidadao-nova' ? 'bg-blue-600 text-white shadow-sm' : 'text-blue-100 hover:bg-white/10'
                    }`}
                  >
                    + Registrar Ocorrência
                  </button>
                </>
              )}

              {currentUser.role === 'atendente' && (
                <>
                  <button
                    onClick={() => setActiveTab('atendente-fila')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                      activeTab === 'atendente-fila' ? 'bg-amber-600 text-white shadow-sm' : 'text-blue-100 hover:bg-white/10'
                    }`}
                  >
                    Fila do Órgão ({getOrgName(currentUser.orgId)})
                  </button>
                </>
              )}

              {currentUser.role === 'gestor' && (
                <>
                  <button
                    onClick={() => setActiveTab('gestor-painel')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                      activeTab === 'gestor-painel' ? 'bg-purple-600 text-white shadow-sm' : 'text-blue-100 hover:bg-white/10'
                    }`}
                  >
                    Painel do Gestor ({getOrgName(currentUser.orgId)})
                  </button>
                </>
              )}

              {currentUser.role === 'admin' && (
                <>
                  <button
                    onClick={() => setActiveTab('admin-painel')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                      activeTab === 'admin-painel' ? 'bg-red-600 text-white shadow-sm' : 'text-blue-100 hover:bg-white/10'
                    }`}
                  >
                    Painel Administrativo & Configurações
                  </button>
                </>
              )}
            </nav>
          )}

          {/* User info & Notifications & Login Switch */}
          <div className="flex items-center gap-3">
            {currentUser ? (
              <div className="relative flex items-center gap-3">
                {/* Notifications Bell */}
                <div className="relative">
                  <button
                    onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                    className="relative p-2 rounded-xl bg-white/10 hover:bg-white/20 transition text-blue-200 hover:text-white"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Notification Dropdown */}
                  {showNotifDropdown && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-100 py-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                      <div className="px-4 pb-2 border-b border-slate-100 flex justify-between items-center">
                        <h4 className="font-bold text-sm text-slate-800">Notificações</h4>
                        <span className="text-xs text-slate-500">{notifications.length} total</span>
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                        {notifications.length === 0 ? (
                          <p className="text-xs text-slate-400 text-center py-6">Nenhuma notificação no momento.</p>
                        ) : (
                          notifications.map((n) => (
                            <div
                              key={n.id}
                              onClick={() => handleNotificationClick(n)}
                              className={`p-3 hover:bg-slate-50 cursor-pointer transition flex items-start gap-3 ${
                                !n.read ? 'bg-blue-50/60' : ''
                              }`}
                            >
                              <div className="mt-0.5 shrink-0">
                                {n.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                                {n.type === 'warning' && <AlertCircle className="w-4 h-4 text-amber-500" />}
                                {n.type === 'info' && <Info className="w-4 h-4 text-blue-600" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-slate-900">{n.title}</p>
                                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{n.message}</p>
                                <span className="text-[10px] text-slate-400 mt-1 block">
                                  {new Date(n.timestamp).toLocaleString('pt-BR')}
                                </span>
                              </div>
                              {!n.read && <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-1.5" />}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* User Info Badge */}
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-xs font-bold text-white truncate max-w-[140px]">{currentUser.name}</span>
                  <span className="text-[10px] text-blue-200 capitalize">
                    {currentUser.role} {currentUser.orgId ? `• ${getOrgName(currentUser.orgId)}` : ''}
                  </span>
                </div>

                {/* Switch / Logout Button */}
                <button
                  onClick={onOpenLogin}
                  className="flex items-center gap-1.5 bg-white/10 hover:bg-white/25 text-white px-3 py-1.5 rounded-xl text-xs font-medium transition border border-white/15"
                  title="Trocar de Perfil"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">Perfil</span>
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenLogin}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs transition shadow-md flex items-center gap-2"
              >
                <UserIcon className="w-4 h-4" /> Entrar / Trocar Perfil
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
