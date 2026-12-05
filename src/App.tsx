import React, { useState, useEffect } from 'react';
import { User, UrbanRequest } from './types';
import { StorageService } from './services/storageService';
import { Navbar } from './components/Navbar';
import { LoginModal } from './components/auth/LoginModal';
import { CitizenDashboard } from './components/citizen/CitizenDashboard';
import { NewRequestForm } from './components/citizen/NewRequestForm';
import { AttendantQueue } from './components/attendant/AttendantQueue';
import { ManagerDashboard } from './components/manager/ManagerDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { RequestDetailsModal } from './components/common/RequestDetailsModal';

export default function App() {
  StorageService.initStorage();

  const [currentUser, setCurrentUser] = useState<User | null>(StorageService.getCurrentUser());
  const [activeTab, setActiveTab] = useState<string>('cidadao-dashboard');
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<UrbanRequest | null>(null);
  const [requests, setRequests] = useState<UrbanRequest[]>(StorageService.getRequests());
  const [notifications, setNotifications] = useState(currentUser ? StorageService.getNotifications(currentUser.id) : []);

  const refreshData = () => {
    setRequests(StorageService.getRequests());
    if (currentUser) {
      setNotifications(StorageService.getNotifications(currentUser.id));
    }
  };

  useEffect(() => {
    refreshData();
  }, [currentUser]);

  // Handle role defaults when user changes
  const handleLogin = (user: User) => {
    setCurrentUser(user);
    if (user.role === 'cidadao') setActiveTab('cidadao-dashboard');
    else if (user.role === 'atendente') setActiveTab('atendente-fila');
    else if (user.role === 'gestor') setActiveTab('gestor-painel');
    else if (user.role === 'admin') setActiveTab('admin-painel');
    refreshData();
  };

  const handleLogout = () => {
    StorageService.setCurrentUser(null);
    setCurrentUser(null);
    setIsLoginOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900 selection:bg-blue-600 selection:text-white pb-16">
      <Navbar
        currentUser={currentUser}
        onOpenLogin={() => setIsLoginOpen(true)}
        onLogout={handleLogout}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        notifications={notifications}
        onRefreshData={refreshData}
      />

      <main>
        {!currentUser ? (
          <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
            <div className="bg-white rounded-3xl p-10 shadow-xl border border-slate-200 max-w-xl mx-auto space-y-6">
              <h2 className="text-2xl font-extrabold text-slate-900">Central de Solicitações Urbanas de Salvador</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Sistema integrado para gestão de ocorrências urbanas da Prefeitura Municipal de Salvador, conectando cidadãos, CODESAL, SEINFRA, EMBASA, COELBA e LIMPURB.
              </p>
              <button
                onClick={() => setIsLoginOpen(true)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-md transition"
              >
                Entrar com Perfil de Demonstração
              </button>
            </div>
          </div>
        ) : (
          <>
            {currentUser.role === 'cidadao' && (
              <>
                {activeTab === 'cidadao-dashboard' && (
                  <CitizenDashboard
                    currentUser={currentUser}
                    onNavigateNew={() => setActiveTab('cidadao-nova')}
                    onSelectRequest={(req) => setSelectedRequest(req)}
                    requests={requests}
                    onRefresh={refreshData}
                  />
                )}
                {activeTab === 'cidadao-nova' && (
                  <NewRequestForm
                    currentUser={currentUser}
                    onBack={() => setActiveTab('cidadao-dashboard')}
                    onSuccess={() => {
                      refreshData();
                      setActiveTab('cidadao-dashboard');
                    }}
                  />
                )}
              </>
            )}

            {currentUser.role === 'atendente' && (
              <AttendantQueue
                currentUser={currentUser}
                onSelectRequest={(req) => setSelectedRequest(req)}
                requests={requests}
                onRefresh={refreshData}
              />
            )}

            {currentUser.role === 'gestor' && (
              <ManagerDashboard currentUser={currentUser} requests={requests} />
            )}

            {currentUser.role === 'admin' && (
              <AdminDashboard requests={requests} />
            )}
          </>
        )}
      </main>

      <LoginModal
        isOpen={isLoginOpen || !currentUser}
        onClose={() => {
          if (currentUser) setIsLoginOpen(false);
        }}
        onLogin={handleLogin}
      />

      {selectedRequest && currentUser && (
        <RequestDetailsModal
          request={selectedRequest}
          currentUser={currentUser}
          onClose={() => setSelectedRequest(null)}
          onUpdate={() => {
            refreshData();
            setSelectedRequest(StorageService.getRequestById(selectedRequest.id) || null);
          }}
        />
      )}
    </div>
  );
}
