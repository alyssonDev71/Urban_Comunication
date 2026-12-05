import React, { useState } from 'react';
import { User, UrbanRequest, RequestStatus } from '../../types';
import { StorageService } from '../../services/storageService';
import { Building2, Search, Filter, Clock, CheckCircle2, AlertTriangle, ChevronRight, FileText, MapPin } from 'lucide-react';

interface AttendantQueueProps {
  currentUser: User;
  onSelectRequest: (req: UrbanRequest) => void;
  requests: UrbanRequest[];
  onRefresh: () => void;
}

export const AttendantQueue: React.FC<AttendantQueueProps> = ({
  currentUser,
  onSelectRequest,
  requests,
  onRefresh,
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('TODOS');
  const [searchTerm, setSearchTerm] = useState('');

  const orgId = currentUser.orgId || 'org-seinfra';
  const organizations = StorageService.getOrganizations();
  const myOrg = organizations.find((o) => o.id === orgId);

  // Solicitações do órgão (mainOrgId === orgId ou collaboratorOrgIds inclui orgId)
  const orgRequests = requests.filter(
    (r) => r.mainOrgId === orgId || r.collaboratorOrgIds.includes(orgId)
  );

  const filteredRequests = orgRequests.filter((r) => {
    const matchesStatus = statusFilter === 'TODOS' || r.status === statusFilter;
    const matchesSearch =
      r.protocol.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.neighborhood.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status: RequestStatus) => {
    switch (status) {
      case 'RECEBIDA':
        return <span className="bg-slate-100 text-slate-800 text-xs px-2.5 py-1 rounded-full font-medium">Recebida</span>;
      case 'EM_VALIDACAO':
        return <span className="bg-blue-100 text-blue-800 text-xs px-2.5 py-1 rounded-full font-medium">Em Validação</span>;
      case 'AGUARDANDO_ORGAO':
        return <span className="bg-amber-100 text-amber-800 text-xs px-2.5 py-1 rounded-full font-medium">Aguardando Órgão</span>;
      case 'EM_ANALISE':
        return <span className="bg-indigo-100 text-indigo-800 text-xs px-2.5 py-1 rounded-full font-medium">Em Análise</span>;
      case 'AGUARDANDO_OUTRO_ORGAO':
        return <span className="bg-purple-100 text-purple-800 text-xs px-2.5 py-1 rounded-full font-medium">Multiórgão</span>;
      case 'EM_EXECUCAO':
        return <span className="bg-cyan-100 text-cyan-800 text-xs px-2.5 py-1 rounded-full font-medium">Em Execução</span>;
      case 'AGUARDANDO_VERIFICACAO':
        return <span className="bg-orange-100 text-orange-800 text-xs px-2.5 py-1 rounded-full font-medium">Aguardando Cidadão</span>;
      case 'RESOLVIDA':
        return <span className="bg-emerald-100 text-emerald-800 text-xs px-2.5 py-1 rounded-full font-medium">Resolvida</span>;
      default:
        return <span className="bg-gray-100 text-gray-700 text-xs px-2.5 py-1 rounded-full font-medium">{status}</span>;
    }
  };

  const categories = StorageService.getCategories();
  const getCatName = (catId: string) => categories.find((c) => c.id === catId)?.name || catId;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-700 via-amber-800 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <span className="bg-white/20 text-white text-xs px-3 py-1 rounded-full font-semibold flex items-center gap-1.5 w-fit">
            <Building2 className="w-3.5 h-3.5" /> Painel Operacional do Órgão
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-3">{myOrg?.name || 'Órgão Municipal'}</h2>
          <p className="text-amber-100 text-sm mt-1 max-w-xl leading-relaxed">
            {myOrg?.description}
          </p>
        </div>
        <div className="bg-white/10 px-5 py-3 rounded-xl border border-white/15 backdrop-blur-sm text-center">
          <p className="text-xs text-amber-200 font-medium">Demandas na Fila</p>
          <p className="text-2xl font-bold text-white mt-0.5">{orgRequests.length}</p>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por protocolo, título ou bairro..."
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-amber-500 outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          {['TODOS', 'RECEBIDA', 'EM_ANALISE', 'EM_EXECUCAO', 'AGUARDANDO_VERIFICACAO', 'RESOLVIDA'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                statusFilter === st
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'TODOS' ? 'Todos' : st.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Queue Table / List */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 shadow-sm">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">Nenhuma solicitação na fila do órgão</h3>
            <p className="text-xs text-slate-500 mt-1">Não há ocorrências pendentes correspondentes ao filtro selecionado.</p>
          </div>
        ) : (
          filteredRequests.map((req) => (
            <div
              key={req.id}
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
            >
              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-mono font-bold text-sm bg-slate-900 text-white px-3 py-1 rounded-lg">
                    {req.protocol}
                  </span>
                  {getStatusBadge(req.status)}
                  <span className="text-xs text-slate-500 font-medium">
                    Categoria: <strong className="text-slate-700">{getCatName(req.categoryId)}</strong>
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded font-bold ${
                    req.priority === 'EMERGENCIA' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'
                  }`}>
                    Prioridade: {req.priority}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 mt-1">{req.title}</h3>
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{req.description}</p>

                <div className="flex items-center gap-4 text-xs text-slate-500 pt-1 flex-wrap">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-rose-500" /> {req.address}, {req.neighborhood}
                  </span>
                  <span>•</span>
                  <span>Cidadão: {req.citizenName}</span>
                  <span>•</span>
                  <span>Prazo Limite: {new Date(req.dueDate).toLocaleDateString('pt-BR')}</span>
                </div>
              </div>

              <button
                onClick={() => onSelectRequest(req)}
                className="bg-amber-50 hover:bg-amber-100 text-amber-800 px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 w-full md:w-auto justify-center"
              >
                Gerenciar Solicitação <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
