import { ChangeDetectionStrategy, Component, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UrbanService } from '../../services/urban.service';
import { RequestStatus } from '../../models/urban.model';

@Component({
  selector: 'app-protocol-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MatIconModule, RouterLink, FormsModule],
  template: `
    <div class="min-h-screen bg-slate-50 pb-16">
      @if (request()) {
        <!-- Top Banner -->
        <div class="bg-slate-900 text-white py-8 px-4 sm:px-6 lg:px-8 shadow-md">
          <div class="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div class="flex items-center space-x-3 mb-2">
                <span class="text-xs font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded-xl">
                  Protocolo: {{ request()?.protocol }}
                </span>
                <span class="text-xs px-3 py-1 rounded-xl font-bold {{ getStatusBadgeClass(request()?.status || 'RECEBIDA') }}">
                  {{ getStatusLabel(request()?.status || 'RECEBIDA') }}
                </span>
              </div>
              <h1 class="text-xl sm:text-2xl font-extrabold">{{ request()?.title }}</h1>
            </div>
            <a
              routerLink="/citizen"
              class="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 border border-slate-700"
            >
              <mat-icon class="text-base">arrow_back</mat-icon> Voltar
            </a>
          </div>
        </div>

        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <!-- Left 2 Cols: Details & Timeline -->
            <div class="lg:col-span-2 space-y-6">
              <!-- Description & Info Card -->
              <div class="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
                <h2 class="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <mat-icon class="text-emerald-600">info</mat-icon> Detalhes da Ocorrência
                </h2>

                <p class="text-sm text-slate-700 leading-relaxed mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
                  {{ request()?.description }}
                </p>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs mb-6">
                  <div class="flex items-center space-x-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <mat-icon class="text-emerald-600">place</mat-icon>
                    <div>
                      <span class="text-slate-400 block font-medium uppercase text-[10px]">Endereço / Local</span>
                      <strong class="text-slate-800">{{ request()?.address }}, {{ request()?.neighborhood }}</strong>
                    </div>
                  </div>

                  <div class="flex items-center space-x-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <mat-icon class="text-emerald-600">business</mat-icon>
                    <div>
                      <span class="text-slate-400 block font-medium uppercase text-[10px]">Órgão Principal Responsável</span>
                      <strong class="text-slate-800">{{ getAgencyName(request()?.mainAgencyId || '') }}</strong>
                    </div>
                  </div>
                </div>

                @if (request()?.photos && request()?.photos?.length) {
                  <div>
                    <h3 class="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Evidências Fotográficas</h3>
                    <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      @for (photo of request()?.photos; track photo) {
                        <div class="h-32 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                          <img [src]="photo" class="w-full h-full object-cover" referrerpolicy="no-referrer" />
                        </div>
                      }
                    </div>
                  </div>
                }

                @if (request()?.resolutionJustification) {
                  <div class="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                    <h4 class="text-xs font-bold text-emerald-900 flex items-center gap-1.5 mb-1">
                      <mat-icon class="text-sm text-emerald-600">verified</mat-icon> Nota de Resolução do Órgão
                    </h4>
                    <p class="text-xs text-emerald-800 leading-relaxed">{{ request()?.resolutionJustification }}</p>
                  </div>
                }
              </div>

              <!-- Verification & Rating Section (When AGUARDANDO_VERIFICACAO or RESOLVIDA) -->
              @if (request()?.status === 'AGUARDANDO_VERIFICACAO') {
                <div class="bg-gradient-to-br from-purple-900 to-indigo-900 text-white p-6 sm:p-8 rounded-2xl shadow-xl">
                  <h3 class="text-base font-bold mb-2 flex items-center gap-2">
                    <mat-icon class="text-purple-300">task_alt</mat-icon> O órgão informou a conclusão!
                  </h3>
                  <p class="text-xs text-purple-200 mb-6 leading-relaxed">
                    Por favor, confirme se o problema foi resolvido satisfatoriamente ou conteste para reabrir o protocolo.
                  </p>

                  <div class="flex flex-wrap gap-3">
                    <button
                      (click)="confirmResolution()"
                      class="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs shadow transition-colors flex items-center gap-2"
                    >
                      <mat-icon class="text-base">check_circle</mat-icon> Confirmar Resolução
                    </button>
                    <button
                      (click)="contestResolution()"
                      class="bg-rose-600 hover:bg-rose-500 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow transition-colors flex items-center gap-2"
                    >
                      <mat-icon class="text-base">error</mat-icon> Contestar / Continuar com Problema
                    </button>
                  </div>
                </div>
              }

              @if (request()?.status === 'RESOLVIDA' && !request()?.satisfactionRating) {
                <div class="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
                  <h3 class="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
                    <mat-icon class="text-amber-500">star</mat-icon> Avalie o Atendimento
                  </h3>
                  <p class="text-xs text-slate-500 mb-4">Sua avaliação ajuda a Prefeitura a melhorar os serviços em Salvador.</p>

                  <div class="flex items-center space-x-2 mb-4">
                    @for (star of [1, 2, 3, 4, 5]; track star) {
                      <button
                        (click)="selectedRating.set(star)"
                        class="p-1 focus:outline-none"
                      >
                        <mat-icon class="text-2xl {{ star <= selectedRating() ? 'text-amber-500' : 'text-slate-300' }}">star</mat-icon>
                      </button>
                    }
                  </div>

                  <textarea
                    [(ngModel)]="ratingComment"
                    rows="2"
                    placeholder="Deixe um comentário sobre o atendimento..."
                    class="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs mb-4 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  ></textarea>

                  <button
                    (click)="submitRating()"
                    class="bg-slate-900 text-white hover:bg-emerald-600 px-5 py-2.5 rounded-xl text-xs font-bold transition-colors"
                  >
                    Enviar Avaliação
                  </button>
                </div>
              }

              <!-- Timeline / History -->
              <div class="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
                <h3 class="text-base font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <mat-icon class="text-emerald-600">history</mat-icon> Histórico Imutável & Linha do Tempo
                </h3>

                <div class="space-y-6 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-200">
                  @for (h of requestHistory(); track h.id) {
                    <div class="relative flex items-start space-x-4 pl-8">
                      <div class="absolute left-1.5 top-1 w-4 h-4 rounded-full bg-emerald-500 border-4 border-white shadow"></div>
                      <div class="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex-1">
                        <div class="flex justify-between items-center mb-1">
                          <span class="text-xs font-bold text-slate-900">{{ h.action }}</span>
                          <span class="text-[10px] text-slate-400 font-medium">{{ formatDateTime(h.timestamp) }}</span>
                        </div>
                        <p class="text-[11px] text-slate-500">Responsável: <strong class="text-slate-700">{{ h.userName }}</strong> ({{ h.userRole }})</p>
                        @if (h.comment) {
                          <p class="text-xs text-slate-600 mt-2 bg-white p-2.5 rounded-xl border border-slate-200 italic">
                            "{{ h.comment }}"
                          </p>
                        }
                      </div>
                    </div>
                  }
                </div>
              </div>
            </div>

            <!-- Right Col: Multi-Agency Referrals & Actions -->
            <div class="space-y-6">
              <!-- Multi-Agency Referrals Card -->
              <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h3 class="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <mat-icon class="text-emerald-600">domain_verification</mat-icon> Órgãos Colaboradores
                </h3>

                <div class="space-y-3">
                  @for (ref of requestReferrals(); track ref.id) {
                    <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div class="flex justify-between items-center mb-1">
                        <span class="text-xs font-bold text-slate-900">{{ getAgencyName(ref.targetAgencyId) }}</span>
                        <span class="text-[10px] px-2 py-0.5 rounded font-bold bg-blue-100 text-blue-800">{{ ref.status }}</span>
                      </div>
                      <p class="text-[11px] text-slate-600 mb-1">{{ ref.activityDescription }}</p>
                      <p class="text-[10px] text-slate-400">Prazo: {{ formatDate(ref.deadlineDate) }}</p>
                    </div>
                  } @empty {
                    <p class="text-xs text-slate-400 text-center py-4">Nenhum órgão colaborador adicional vinculado.</p>
                  }
                </div>

                @if (['atendente', 'gestor', 'admin'].includes(urban.currentUser().role)) {
                  <button
                    (click)="showReferralModal.set(true)"
                    class="mt-4 w-full bg-slate-900 text-white hover:bg-emerald-600 py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <mat-icon class="text-sm">share</mat-icon> Envolver Outro Órgão
                  </button>
                }
              </div>

              <!-- Status Update Card for Officials -->
              @if (['atendente', 'gestor', 'admin'].includes(urban.currentUser().role)) {
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                  <h3 class="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <mat-icon class="text-emerald-600">edit_note</mat-icon> Ações do Órgão
                  </h3>

                  <div class="space-y-3">
                    <button
                      (click)="changeStatus('EM_ANALISE', 'Órgão confirmou recebimento e iniciou análise técnica.')"
                      class="w-full text-left p-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold transition-colors flex items-center justify-between border border-amber-200"
                    >
                      <span>Confirmar & Iniciar Análise</span>
                      <mat-icon class="text-sm">play_arrow</mat-icon>
                    </button>

                    <button
                      (click)="changeStatus('EM_EXECUCAO', 'Equipe técnica acionada e providências em andamento no local.')"
                      class="w-full text-left p-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-900 text-xs font-bold transition-colors flex items-center justify-between border border-indigo-200"
                    >
                      <span>Iniciar Execução de Campo</span>
                      <mat-icon class="text-sm">engineering</mat-icon>
                    </button>

                    <button
                      (click)="changeStatus('AGUARDANDO_VERIFICACAO', 'Intervenção concluída pelo órgão. Aguardando verificação do cidadão.')"
                      class="w-full text-left p-3 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-900 text-xs font-bold transition-colors flex items-center justify-between border border-purple-200"
                    >
                      <span>Informar Conclusão</span>
                      <mat-icon class="text-sm">task_alt</mat-icon>
                    </button>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>

        <!-- Referral Modal -->
        @if (showReferralModal()) {
          <div class="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div class="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 sm:p-8">
              <h3 class="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <mat-icon class="text-emerald-600">share</mat-icon> Encaminhar para Órgão Colaborador
              </h3>

              <div class="space-y-4">
                <div>
                  <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Órgão Destinatário *</label>
                  <select
                    [(ngModel)]="refTargetAgency"
                    class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    @for (ag of urban.agencies(); track ag.id) {
                      <option [value]="ag.id">{{ ag.name }}</option>
                    }
                  </select>
                </div>

                <div>
                  <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Atividade Requerida *</label>
                  <input
                    type="text"
                    [(ngModel)]="refActivity"
                    placeholder="Ex: Vistoria complementar de drenagem"
                    class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Justificativa Técnica *</label>
                  <textarea
                    [(ngModel)]="refJustification"
                    rows="3"
                    placeholder="Explique o motivo do envolvimento do órgão..."
                    class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  ></textarea>
                </div>

                <div class="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                  <button
                    (click)="showReferralModal.set(false)"
                    class="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                  >
                    Cancelar
                  </button>
                  <button
                    (click)="submitReferral()"
                    class="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs shadow"
                  >
                    Enviar Encaminhamento
                  </button>
                </div>
              </div>
            </div>
          </div>
        }
      }
    </div>
  `,
  styles: ``
})
export class ProtocolDetailComponent {
  readonly urban = inject(UrbanService);
  readonly route = inject(ActivatedRoute);

  readonly requestId = computed(() => this.route.snapshot.paramMap.get('id'));
  readonly request = computed(() => this.urban.requests().find(r => r.id === this.requestId()));

  readonly requestHistory = computed(() => {
    return this.urban.history().filter(h => {
      // Return general history or match request context
      return true;
    });
  });

  readonly requestReferrals = computed(() => {
    const id = this.requestId();
    return this.urban.referrals().filter(ref => ref.requestId === id);
  });

  readonly showReferralModal = signal(false);
  refTargetAgency = 'ag-codesal';
  refActivity = '';
  refJustification = '';

  readonly selectedRating = signal(5);
  ratingComment = '';

  changeStatus(newStatus: RequestStatus, comment: string) {
    const req = this.request();
    if (req) {
      this.urban.updateRequestStatus(req.id, newStatus, comment);
    }
  }

  confirmResolution() {
    const req = this.request();
    if (req) {
      this.urban.updateRequestStatus(req.id, 'RESOLVIDA', 'Cidadão confirmou a resolução satisfatória da ocorrência.');
    }
  }

  contestResolution() {
    const req = this.request();
    if (req) {
      this.urban.updateRequestStatus(req.id, 'EM_EXECUCAO', 'Cidadão contestou a resolução. Protocolo reaberto para novas providências.');
    }
  }

  submitRating() {
    const req = this.request();
    if (req) {
      this.urban.rateRequest(req.id, this.selectedRating(), this.ratingComment);
    }
  }

  submitReferral() {
    const req = this.request();
    if (req && this.refActivity && this.refJustification) {
      this.urban.addReferral(req.id, this.refTargetAgency, this.refActivity, this.refJustification);
      this.showReferralModal.set(false);
      this.refActivity = '';
      this.refJustification = '';
    }
  }

  getAgencyName(agencyId: string): string {
    const ag = this.urban.agencies().find(a => a.id === agencyId);
    return ag ? ag.name : agencyId;
  }

  getStatusLabel(status: string): string {
    const map: Record<string, string> = {
      RECEBIDA: 'Recebida',
      EM_VALIDACAO: 'Em Validação',
      AGUARDANDO_ORGAO: 'Aguardando Órgão',
      EM_ANALISE: 'Em Análise',
      AGUARDANDO_OUTRO_ORGAO: 'Aguardando Outro Órgão',
      EM_EXECUCAO: 'Em Execução',
      AGUARDANDO_VERIFICACAO: 'Aguardando Verificação',
      RESOLVIDA: 'Resolvida',
      NAO_RESOLVIDA: 'Não Resolvida',
      CANCELADA: 'Cancelada'
    };
    return map[status] || status;
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'RECEBIDA': return 'bg-blue-100 text-blue-800';
      case 'EM_ANALISE': return 'bg-amber-100 text-amber-800';
      case 'EM_EXECUCAO': return 'bg-indigo-100 text-indigo-800';
      case 'AGUARDANDO_VERIFICACAO': return 'bg-purple-100 text-purple-800';
      case 'RESOLVIDA': return 'bg-emerald-100 text-emerald-800';
      case 'NAO_RESOLVIDA': return 'bg-rose-100 text-rose-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  }

  formatDate(isoStr: string): string {
    return new Date(isoStr).toLocaleDateString('pt-BR');
  }

  formatDateTime(isoStr: string): string {
    return new Date(isoStr).toLocaleString('pt-BR');
  }
}
