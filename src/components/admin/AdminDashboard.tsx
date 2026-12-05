import React from 'react';
import { User, UrbanRequest } from '../../types';
import { StorageService } from '../../services/storageService';
import { Shield, Building2, Users, Layers, BarChart3, CheckCircle2 } from 'lucide-react';

interface AdminDashboardProps {
  requests: UrbanRequest[];
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ requests }) => {
  const organizations = StorageService.getOrganizations();
  const categories = StorageService.getCategories();
  const users = StorageService.getUsers();

  const totalReqs = requests.length;
  const resolvedReqs = requests.filter((r) => r.status === 'RESOLVIDA').length;
  const resolutionRate = totalReqs > 0 ? Math.round((resolvedReqs / totalReqs) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-800 via-slate-900 to-indigo-950 rounded-2xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <span className="bg-white/20 text-white text-xs px-3 py-1 rounded-full font-semibold flex items-center gap-1.5 w-fit">
            <Shield className="w-3.5 h-3.5" /> Painel do Administrador Geral
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-3">Central de Governança • Salvador</h2>
          <p className="text-red-100 text-sm mt-1 max-w-xl leading-relaxed">
            Parâmetros operacionais, gestão de órgãos municipais/estaduais, categorias de ocorrências e usuários do sistema.
          </p>
        </div>
      </div>

      {/* Global KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500 font-medium">Total na Plataforma</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{totalReqs}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500 font-medium">Taxa de Resolução</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{resolutionRate}%</p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500 font-medium">Órgãos Integrados</p>
          <p className="text-2xl font-bold text-indigo-600 mt-1">{organizations.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500 font-medium">Usuários Cadastrados</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">{users.length}</p>
        </div>
      </div>

      {/* Organizations & Categories grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-indigo-600" /> Órgãos Envolvidos (Salvador)
          </h3>
          <div className="space-y-3">
            {organizations.map((org) => (
              <div key={org.id} className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-sm text-slate-900">{org.name}</span>
                  <span className="text-xs bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded font-bold">
                    {org.code}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">{org.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-600" /> Categorias de Ocorrências
          </h3>
          <div className="space-y-3">
            {categories.map((cat) => (
              <div key={cat.id} className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-sm text-slate-900">{cat.name}</span>
                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-medium">
                    Prazo: {cat.defaultDeadlineDays} dias
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">{cat.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
