import React, { useState } from 'react';
import { UrbanRequest, User, RequestStatus } from '../../types';
import { StorageService } from '../../services/storageService';
import {
  X,
  Clock,
  MapPin,
  Building2,
  CheckCircle2,
  AlertTriangle,
  Send,
  FileText,
  User as UserIcon,
  Share2,
  Paperclip
} from 'lucide-react';

interface RequestDetailsModalProps {
  request: UrbanRequest;
  currentUser: User;
  onClose: () => void;
  onUpdate: () => void;
}

export const RequestDetailsModal: React.FC<RequestDetailsModalProps> = ({
  request,
  currentUser,
  onClose,
  onUpdate,
}) => {
  const [activeTab, setActiveTab] = useState<'timeline' | 'forwardings' | 'details'>('timeline');
  const [newStatus, setNewStatus] = useState<RequestStatus>(request.status);
  const [statusComment, setStatusComment] = useState('');
  const [showStatusModal, setShowStatusModal] = useState(false);

  // Forwarding form state
  const [showFwdModal, setShowFwdModal] = useState(false);
  const [recipientOrgId, setRecipientOrgId] = useState('');
  const [activityDesc, setActivityDesc] = useState('');
  const [justification, setJustification] = useState('');

  const history = StorageService.getHistoryForRequest(request.id);
  const forwardings = StorageService.getForwardingsForRequest(request.id);
  const categories = StorageService.getCategories();
  const organizations = StorageService.getOrganizations();

  const getCatName = (id: string) => categories.find((c) => c.id === id)?.name || id;
  const getOrgName = (id: string) => organizations.find((o) => o.id === id)?.name || id;
  const getOrgCode = (id: string) => organizations.find((o) => o.id === id)?.code || id;

  const handleStatusChangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    StorageService.updateRequestStatus(request.id, newStatus, currentUser, statusComment);
    setShowStatusModal(false);
    setStatusComment('');
    onUpdate();
  };

  const handleForwardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientOrgId || !activityDesc || !justification) return;

    StorageService.createForwarding({
      requestId: request.id,
      senderOrgId: currentUser.orgId || request.mainOrgId,
      recipientOrgId,
      activityDescription: activityDesc,
      justification,
      user: currentUser,
    });

    setShowFwdModal(false);
    setRecipientOrgId('');
    setActivityDesc('');
    setJustification('');
    onUpdate();
  };

  const canManage = currentUser.role !== 'cidadao';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 to-blue-950 px-6 py-4 text-white flex justify-between items-center shrink-0">
          <div>
            <div className="flex items-center gap-3">
              <span className="font-mono font-bold text-xs bg-amber-400 text-slate-950 px-2.5 py-1 rounded-lg">
                {request.protocol}
              </span>
              <span className="text-xs text-blue-200">
                Criado em {new Date(request.createdAt).toLocaleDateString('pt-BR')}
              </span>
            </div>
            <h2 className="text-lg font-bold mt-1 text-white">{request.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-300 hover:text-white bg-white/10 hover:bg-white/20 p-1.5 rounded-full transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs & Quick Actions bar */}
        <div className="bg-slate-50 px-6 py-3 border-b border-slate-200 flex flex-wrap justify-between items-center gap-3 shrink-0">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('timeline')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'timeline' ? 'bg-blue-600 text-white shadow-sm' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              Linha do Tempo & Histórico
            </button>
            <button
              onClick={() => setActiveTab('forwardings')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'forwardings' ? 'bg-blue-600 text-white shadow-sm' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              Encaminhamentos ({forwardings.length})
            </button>
            <button
              onClick={() => setActiveTab('details')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'details' ? 'bg-blue-600 text-white shadow-sm' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              Detalhes & Evidências
            </button>
          </div>

          {canManage && (
            <div className="flex gap-2">
              <button
                onClick={() => setShowStatusModal(true)}
                className="bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-1.5"
              >
                Atualizar Estado
              </button>
              <button
                onClick={() => setShowFwdModal(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-1.5"
              >
                <Share2 className="w-4 h-4" /> Encaminhar Órgão
              </button>
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {activeTab === 'timeline' && (
            <div className="space-y-6">
              <div className="relative pl-6 border-l-2 border-blue-200 space-y-6 ml-2">
                {history.map((h, idx) => (
                  <div key={h.id} className="relative group">
                    <span className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-blue-600 border-2 border-white ring-4 ring-blue-50" />
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <p className="text-xs font-bold text-slate-900">{h.action}</p>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">{h.description}</p>
                        </div>
                        <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full font-mono shrink-0">
                          {new Date(h.timestamp).toLocaleString('pt-BR')}
                        </span>
                      </div>
                      <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center gap-4 text-[11px] text-slate-500">
                        <span className="flex items-center gap-1 font-medium text-slate-700">
                          <UserIcon className="w-3 h-3 text-blue-600" /> {h.userName} ({h.userRole})
                        </span>
                        {h.toStatus && (
                          <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded-md font-semibold">
                            Estado: {h.toStatus}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'forwardings' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-slate-800">Órgãos Colaboradores & Encaminhamentos</h3>
                {canManage && (
                  <button
                    onClick={() => setShowFwdModal(true)}
                    className="text-xs bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold px-3 py-1.5 rounded-lg transition"
                  >
                    + Novo Encaminhamento
                  </button>
                )}
              </div>

              {forwardings.length === 0 ? (
                <div className="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <Share2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs text-slate-500">Nenhum encaminhamento externo realizado para esta ocorrência.</p>
                </div>
              ) : (
                forwardings.map((f) => (
                  <div key={f.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <span className="text-xs bg-indigo-100 text-indigo-800 font-bold px-2.5 py-1 rounded-lg">
                          De: {getOrgCode(f.senderOrgId)}
                        </span>
                        <span className="text-slate-400">➔</span>
                        <span className="text-xs bg-purple-100 text-purple-800 font-bold px-2.5 py-1 rounded-lg">
                          Para: {getOrgCode(f.recipientOrgId)}
                        </span>
                      </div>
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                          f.status === 'CONCLUIDO' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {f.status}
                      </span>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-slate-800">Atividade Atribuída:</p>
                      <p className="text-xs text-slate-600 mt-0.5">{f.activityDescription}</p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-slate-800">Justificativa:</p>
                      <p className="text-xs text-slate-600 mt-0.5">{f.justification}</p>
                    </div>

                    {f.observations && (
                      <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100">
                        <p className="text-xs font-semibold text-emerald-900">Observações da Resolução:</p>
                        <p className="text-xs text-emerald-800 mt-0.5">{f.observations}</p>
                      </div>
                    )}

                    <div className="text-[11px] text-slate-500 pt-1 flex justify-between">
                      <span>Enviado em: {new Date(f.sentAt).toLocaleDateString('pt-BR')}</span>
                      <span>Prazo: {new Date(f.dueDate).toLocaleDateString('pt-BR')}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'details' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <p className="text-xs text-slate-500 font-medium">Cidadão Solicitante</p>
                  <p className="text-sm font-bold text-slate-900 mt-1">{request.citizenName}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{request.citizenPhone || 'Telefone não informado'}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <p className="text-xs text-slate-500 font-medium">Órgão Principal Responsável</p>
                  <p className="text-sm font-bold text-indigo-700 mt-1">{getOrgName(request.mainOrgId)}</p>
                  <p className="text-xs text-slate-600 mt-0.5">Categoria: {getCatName(request.categoryId)}</p>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                <p className="text-xs text-slate-500 font-medium">Localização Exata</p>
                <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-rose-500" /> {request.address}, {request.neighborhood} - Salvador/BA
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-1.5">
                  <Paperclip className="w-4 h-4 text-blue-600" /> Evidências Fotográficas Anexadas
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {request.images.map((imgUrl, idx) => (
                    <a
                      key={idx}
                      href={imgUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="block rounded-xl overflow-hidden border border-slate-200 hover:opacity-95 shadow-xs"
                    >
                      <img src={imgUrl} alt="Evidência" className="w-full h-36 object-cover" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Status Update Modal */}
      {showStatusModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-base font-bold text-slate-900">Atualizar Estado da Solicitação</h3>
            <form onSubmit={handleStatusChangeSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Novo Estado</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as RequestStatus)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                >
                  <option value="RECEBIDA">RECEBIDA</option>
                  <option value="EM_VALIDACAO">EM_VALIDACAO</option>
                  <option value="AGUARDANDO_ORGAO">AGUARDANDO_ORGAO</option>
                  <option value="EM_ANALISE">EM_ANALISE</option>
                  <option value="AGUARDANDO_OUTRO_ORGAO">AGUARDANDO_OUTRO_ORGAO</option>
                  <option value="EM_EXECUCAO">EM_EXECUCAO</option>
                  <option value="AGUARDANDO_VERIFICACAO">AGUARDANDO_VERIFICACAO (Conclusão pelo Órgão)</option>
                  <option value="RESOLVIDA">RESOLVIDA</option>
                  <option value="NAO_RESOLVIDA">NAO_RESOLVIDA</option>
                  <option value="CANCELADA">CANCELADA</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Justificativa / Observação *</label>
                <textarea
                  rows={3}
                  required
                  value={statusComment}
                  onChange={(e) => setStatusComment(e.target.value)}
                  placeholder="Informe os detalhes da providência tomada ou motivo da mudança..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowStatusModal(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2.5 rounded-xl text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-xs"
                >
                  Salvar Alteração
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Forwarding Modal */}
      {showFwdModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-base font-bold text-slate-900">Encaminhar a Órgão Colaborador</h3>
            <form onSubmit={handleForwardSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Órgão Destinatário *</label>
                <select
                  required
                  value={recipientOrgId}
                  onChange={(e) => setRecipientOrgId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                >
                  <option value="">Selecione o órgão...</option>
                  {organizations
                    .filter((o) => o.id !== currentUser.orgId && o.id !== request.mainOrgId)
                    .map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Atividade Solicitada *</label>
                <input
                  type="text"
                  required
                  value={activityDesc}
                  onChange={(e) => setActivityDesc(e.target.value)}
                  placeholder="Ex: Desobstrução de galeria pluvial"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Justificativa da Co-participação *</label>
                <textarea
                  rows={3}
                  required
                  value={justification}
                  onChange={(e) => setJustification(e.target.value)}
                  placeholder="Explique por que este órgão deve atuar em conjunto..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowFwdModal(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-2.5 rounded-xl text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-xs"
                >
                  Enviar Encaminhamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
