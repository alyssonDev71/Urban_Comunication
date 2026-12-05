import React from 'react';
import { User, UrbanRequest } from '../../types';
import { StorageService } from '../../services/storageService';
import { Building2, AlertTriangle, Clock, CheckCircle2, TrendingUp, BarChart3, ShieldAlert } from 'lucide-react';

interface ManagerDashboardProps {
  currentUser: User;
  requests: UrbanRequest[];
}

export const ManagerDashboard: React.FC<ManagerDashboardProps> = ({ currentUser, requests }) => {
  const orgId = currentUser.orgId || 'org-seinfra';
  const organizations = StorageService.getOrganizations();
  const myOrg = organizations.find((o) => o.id === orgId);

  const orgRequests = requests.filter(
    (r) => r.mainOrgId === orgId || r.collaboratorOrgIds.includes(orgId)
  );

  const total = orgRequests.length;
  const inAnalysis = orgRequests.filter((r) => r.status === 'EM_ANALISE').length;
  const inExecution = orgRequests.filter((r) => r.status === 'EM_EXECUCAO').length;
  const resolved = orgRequests.filter((r) => r.status === 'RESOLVIDA').length;

  // Verificar atrasos (dueDate < now && not resolved)
  const now = new Date();
  const delayed = orgRequests.filter(
    (r) => new Date(r.dueDate) < now && !['RESOLVIDA', 'CANCELADA'].includes(r.status)
  ).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-800 via-indigo-900 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <span className="bg-white/20 text-white text-xs px-3 py-1 rounded-full font-semibold flex items-center gap-1.5 w-fit">
            <Building2 className="w-3.5 h-3.5" /> Painel Gerencial & Escalonamento
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-3">Gestão de Demandas • {myOrg?.code}</h2>
          <p className="text-purple-100 text-sm mt-1 max-w-xl leading-relaxed">
            Acompanhamento de prazos, alertas de escalonamento, indicadores de atendimento e pendências do órgão.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500 font-medium">Total Atribuídas</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{total}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500 font-medium">Em Análise</p>
          <p className="text-2xl font-bold text-indigo-600 mt-1">{inAnalysis}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500 font-medium">Em Execução</p>
          <p className="text-2xl font-bold text-cyan-600 mt-1">{inExecution}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500 font-medium">Resolvidas</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{resolved}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500 font-medium">Atrasadas / Alerta</p>
          <p className="text-2xl font-bold text-rose-600 mt-1">{delayed}</p>
        </div>
      </div>

      {/* Escalonamento & Alertas Section */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-amber-500" /> Alertas de Escalonamento Automático (Prazos Críticos)
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          O sistema monitora automaticamente os prazos (1 dia para confirmação, 3 dias para análise, 5 dias para alerta, 10 dias para escalonamento à supervisão).
        </p>

        {delayed === 0 ? (
          <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" /> Nenhuma solicitação ultrapassou o prazo limite de atendimento no momento.
          </div>
        ) : (
          <div className="space-y-3">
            {orgRequests
              .filter((r) => new Date(r.dueDate) < now && !['RESOLVIDA', 'CANCELADA'].includes(r.status))
              .map((req) => (
                <div key={req.id} className="bg-rose-50 border border-rose-200 p-4 rounded-xl flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold bg-rose-600 text-white px-2 py-0.5 rounded">
                        {req.protocol}
                      </span>
                      <span className="text-xs font-bold text-rose-900">{req.title}</span>
                    </div>
                    <p className="text-xs text-rose-700 mt-1">
                      Vencimento em: {new Date(req.dueDate).toLocaleDateString('pt-BR')} • Bairro: {req.neighborhood}
                    </p>
                  </div>
                  <span className="text-xs bg-rose-200 text-rose-900 font-bold px-3 py-1 rounded-lg">
                    Escalonado ao Gestor
                  </span>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
};
