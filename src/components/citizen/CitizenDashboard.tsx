import React, { useState } from 'react';
import { User, UrbanRequest, RequestStatus } from '../../types';
import { StorageService } from '../../services/storageService';
import {
  FileText,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Building2,
  ChevronRight,
  Filter,
  Search,
  MessageSquare,
  Star,
  RotateCcw,
  ShieldCheck
} from 'lucide-react';

interface CitizenDashboardProps {
  currentUser: User;
  onNavigateNew: () => void;
  onSelectRequest: (req: UrbanRequest) => void;
  requests: UrbanRequest[];
  onRefresh: () => void;
}

export const CitizenDashboard: React.FC<CitizenDashboardProps> = ({
  currentUser,
  onNavigateNew,
  onSelectRequest,
  requests,
  onRefresh,
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('TODOS');
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmingReq, setConfirmingReq] = useState<UrbanRequest | null>(null);
  const [rating, setRating] = useState(5);
  const [satisfactionComment, setSatisfactionComment] = useState('');
  const [contestingReq, setContestingReq] = useState<UrbanRequest | null>(null);
  const [contestReason, setContestReason] = useState('');

  const myRequests = requests.filter((r) => r.citizenId === currentUser.id);

  const filteredRequests = myRequests.filter((r) => {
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
        return <span className="bg-orange-100 text-orange-800 text-xs px-2.5 py-1 rounded-full font-medium animate-pulse">Aguardando Sua Confirmação</span>;
      case 'RESOLVIDA':
        return <span className="bg-emerald-100 text-emerald-800 text-xs px-2.5 py-1 rounded-full font-medium">Resolvida</span>;
      case 'NAO_RESOLVIDA':
        return <span className="bg-rose-100 text-rose-800 text-xs px-2.5 py-1 rounded-full font-medium">Não Resolvida</span>;
      case 'CANCELADA':
        return <span className="bg-gray-100 text-gray-600 text-xs px-2.5 py-1 rounded-full font-medium">Cancelada</span>;
    }
  };

  const categories = StorageService.getCategories();
  const getCatName = (catId: string) => categories.find((c) => c.id === catId)?.name || catId;

  const organizations = StorageService.getOrganizations();
  const getOrgName = (orgId: string) => organizations.find((o) => o.id === orgId)?.code || orgId;

  const handleConfirmSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmingReq) return;
    StorageService.confirmResolution(confirmingReq.id, rating, satisfactionComment, currentUser);
    setConfirmingReq(null);
    onRefresh();
  };

  const handleContestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contestingReq || !contestReason) return;
    StorageService.contestResolution(contestingReq.id, contestReason, currentUser);
    setContestingReq(null);
    setContestReason('');
    onRefresh();
  };

  // Stats
  const totalCount = myRequests.length;
  const inProgressCount = myRequests.filter((r) => !['RESOLVIDA', 'NAO_RESOLVIDA', 'CANCELADA'].includes(r.status)).length;
  const resolvedCount = myRequests.filter((r) => r.status === 'RESOLVIDA').length;
  const pendingVerifyCount = myRequests.filter((r) => r.status === 'AGUARDANDO_VERIFICACAO').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 rounded-2xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <span className="bg-white/25 text-white text-xs px-3 py-1 rounded-full font-semibold">
            Portal do Cidadão • Salvador
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-3">Olá, {currentUser.name}</h2>
          <p className="text-blue-100 text-sm mt-1 max-w-xl leading-relaxed">
            Acompanhe o andamento de suas solicitações urbanas com protocolo único. Registre problemas em sua rua e colabore para uma Salvador melhor.
          </p>
        </div>
        <button
          onClick={onNavigateNew}
          className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold px-6 py-3 rounded-xl shadow-lg transition flex items-center gap-2 shrink-0"
        >
          <PlusCircle className="w-5 h-5" /> Registrar Nova Ocorrência
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Registradas</p>
            <p className="text-2xl font-bold text-slate-900 mt-0.5">{totalCount}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Em Andamento</p>
            <p className="text-2xl font-bold text-slate-900 mt-0.5">{inProgressCount}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6 animate-bounce" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Aguardando Confirmação</p>
            <p className="text-2xl font-bold text-slate-900 mt-0.5">{pendingVerifyCount}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Resolvidas</p>
            <p className="text-2xl font-bold text-slate-900 mt-0.5">{resolvedCount}</p>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por protocolo, título ou bairro..."
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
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
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'TODOS' ? 'Todos' : st.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Requests List */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 shadow-sm">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">Nenhuma solicitação encontrada</h3>
            <p className="text-xs text-slate-500 mt-1">Você ainda não registrou ocorrências com este filtro.</p>
            <button
              onClick={onNavigateNew}
              className="mt-4 inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-medium hover:bg-blue-700 transition"
            >
              <PlusCircle className="w-4 h-4" /> Registrar Ocorrência
            </button>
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
                  <span className="text-xs text-slate-500 font-medium">
                    Órgão: <strong className="text-indigo-700">{getOrgName(req.mainOrgId)}</strong>
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 mt-1">{req.title}</h3>
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{req.description}</p>

                <div className="flex items-center gap-4 text-xs text-slate-500 pt-1 flex-wrap">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-rose-500" /> {req.address}, {req.neighborhood}
                  </span>
                  <span>•</span>
                  <span>Criado em: {new Date(req.createdAt).toLocaleDateString('pt-BR')}</span>
                  <span>•</span>
                  <span>Previsão: {new Date(req.dueDate).toLocaleDateString('pt-BR')}</span>
                </div>
              </div>

              {/* Actions / Details */}
              <div className="flex items-center gap-2 shrink-0 w-full md:w-auto justify-end">
                {req.status === 'AGUARDANDO_VERIFICACAO' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => setConfirmingReq(req)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Confirmar Resolução
                    </button>
                    <button
                      onClick={() => setContestingReq(req)}
                      className="bg-rose-50 hover:bg-rose-100 text-rose-700 px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-4 h-4" /> Não Resolvido
                    </button>
                  </div>
                )}
                <button
                  onClick={() => onSelectRequest(req)}
                  className="bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                >
                  Ver Linha do Tempo <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Confirm Resolution Modal */}
      {confirmingReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Confirmar Resolução</h3>
                <p className="text-xs text-slate-500">Protocolo: {confirmingReq.protocol}</p>
              </div>
            </div>

            <form onSubmit={handleConfirmSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Como você avalia o atendimento?</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 focus:outline-none"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-slate-700 ml-2">{rating} de 5</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Comentário sobre o serviço (opcional)</label>
                <textarea
                  rows={3}
                  value={satisfactionComment}
                  onChange={(e) => setSatisfactionComment(e.target.value)}
                  placeholder="Ex: Equipe realizou o reparo com eficiência..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmingReq(null)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2.5 rounded-xl text-xs transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs transition shadow-sm"
                >
                  Confirmar e Finalizar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Contest Resolution Modal */}
      {contestingReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Contestar Resolução</h3>
                <p className="text-xs text-slate-500">Protocolo: {contestingReq.protocol}</p>
              </div>
            </div>

            <form onSubmit={handleContestSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Por que você afirma que o problema não foi resolvido? *
                </label>
                <textarea
                  rows={3}
                  required
                  value={contestReason}
                  onChange={(e) => setContestReason(e.target.value)}
                  placeholder="Ex: O buraco foi parcialmente tapado e voltou a abrir..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-rose-500 outline-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setContestingReq(null)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2.5 rounded-xl text-xs transition"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 rounded-xl text-xs transition shadow-sm"
                >
                  Enviar Contestação (Reabrir)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
