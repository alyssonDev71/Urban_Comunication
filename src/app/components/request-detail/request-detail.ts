import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { UrbanService } from '../../services/urban.service';
import { AuthService } from '../../services/auth.service';
import { RequestState, UrbanRequest } from '../../models/urban.model';

@Component({
  selector: 'app-request-detail',
  imports: [CommonModule, FormsModule, MatIconModule],
  template: `
    <div class="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div class="bg-white rounded-3xl shadow-2xl max-w-4xl w-full overflow-hidden border border-slate-100 my-8">
        
        <!-- Header -->
        <div class="bg-gradient-to-r from-slate-900 via-slate-800 to-orange-950 text-white px-6 py-5 flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center border border-orange-500/30">
              <mat-icon>assignment</mat-icon>
            </div>
            <div>
              <div class="flex items-center gap-2">
                <span class="font-mono text-xs font-bold text-orange-400 bg-orange-500/10 px-2.5 py-0.5 rounded border border-orange-500/30">{{ request.protocol }}</span>
                <span class="text-xs text-slate-300">{{ request.neighborhood }}</span>
              </div>
              <h3 class="font-bold text-lg mt-0.5">{{ request.title }}</h3>
            </div>
          </div>
          <button type="button" (click)="closeModal.emit()" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition">
            <mat-icon>close</mat-icon>
          </button>
        </div>

        <!-- Body content -->
        <div class="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          
          <!-- State & Agency Bar -->
          <div class="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div class="text-xs text-slate-500 uppercase font-bold tracking-wider">Estado Atual da Ocorrência</div>
              <div class="flex items-center gap-3 mt-1">
                <span class="px-3.5 py-1 rounded-full text-xs font-bold border" [class]="urbanService.getStateColor(request.currentState)">
                  {{ urbanService.getStateLabel(request.currentState) }}
                </span>
                <span class="text-xs text-slate-600 font-medium">Prazo Limite: {{ request.deadlineDate | date:'dd/MM/yyyy' }}</span>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <div class="text-right">
                <div class="text-[10px] text-slate-500 uppercase font-bold">Órgão Principal</div>
                <div class="text-xs font-bold text-slate-800">{{ request.mainAgencyCode }}</div>
              </div>
              @if (request.collaboratorAgencyCodes.length > 0) {
                <div class="border-l border-slate-300 pl-2">
                  <div class="text-[10px] text-slate-500 uppercase font-bold">Colaboradores</div>
                  <div class="text-xs font-bold text-slate-700">{{ request.collaboratorAgencyCodes.join(', ') }}</div>
                </div>
              }
            </div>
          </div>

          <!-- Description & Photos -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="md:col-span-2 space-y-4">
              <div>
                <h4 class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Descrição do Problema</h4>
                <p class="text-slate-800 text-sm bg-slate-50 p-4 rounded-2xl border border-slate-200 leading-relaxed">{{ request.description }}</p>
              </div>

              <div>
                <h4 class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Localização e Cidadão</h4>
                <div class="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs text-slate-700 space-y-1">
                  <div class="flex items-center gap-2"><mat-icon class="text-sm text-slate-400">place</mat-icon> <strong>Endereço:</strong> {{ request.address }}, {{ request.neighborhood }} - Salvador, BA</div>
                  <div class="flex items-center gap-2"><mat-icon class="text-sm text-slate-400">person</mat-icon> <strong>Solicitante:</strong> {{ request.citizenName }} ({{ request.citizenEmail }})</div>
                  <div class="flex items-center gap-2"><mat-icon class="text-sm text-slate-400">calendar_today</mat-icon> <strong>Registrado em:</strong> {{ request.createdAt | date:'dd/MM/yyyy HH:mm' }}</div>
                </div>
              </div>
            </div>

            <div>
              <h4 class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Fotografias Anexadas</h4>
              @if (request.photos && request.photos.length > 0) {
                <div class="space-y-3">
                  @for (photo of request.photos; track photo) {
                    <div class="rounded-2xl overflow-hidden border border-slate-200 shadow-sm h-48">
                      <img [src]="photo" class="w-full h-full object-cover" alt="Evidência fotográfica" />
                    </div>
                  }
                </div>
              } @else {
                <p class="text-xs text-slate-400 italic">Nenhuma fotografia anexada.</p>
              }
            </div>
          </div>

          <!-- Agency Management Actions (if Atendente/Gestor/Admin) -->
          @if (['atendente', 'gestor', 'admin'].includes(authService.currentUser().role)) {
            <div class="bg-orange-50/50 rounded-2xl p-5 border border-orange-200 space-y-4">
              <h4 class="text-xs font-bold text-orange-900 uppercase tracking-wider flex items-center gap-2">
                <mat-icon class="text-orange-600 text-sm">admin_panel_settings</mat-icon>
                Painel Operacional do Órgão / Gestor
              </h4>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                <!-- Change State -->
                <div class="space-y-2">
                  <label for="state-select" class="block text-xs font-bold text-slate-700">Atualizar Estado da Solicitação</label>
                  <div class="flex gap-2">
                    <select 
                      id="state-select"
                      [(ngModel)]="targetState"
                      class="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-800">
                      <option value="EM_ANALISE">Em Análise</option>
                      <option value="EM_EXECUCAO">Em Execução</option>
                      <option value="AGUARDANDO_OUTRO_ORGAO">Aguardando Outro Órgão</option>
                      <option value="AGUARDANDO_VERIFICACAO">Aguardando Verificação (Conclusão)</option>
                      <option value="NAO_RESOLVIDA">Encerrar como Não Resolvida</option>
                    </select>
                    <button 
                      type="button"
                      (click)="updateState()"
                      class="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition">
                      Atualizar
                    </button>
                  </div>
                </div>

                <!-- Refer to Another Agency -->
                <div class="space-y-2">
                  <label for="agency-select" class="block text-xs font-bold text-slate-700">Encaminhar para Órgão Colaborador</label>
                  <div class="flex gap-2">
                    <select 
                      id="agency-select"
                      [(ngModel)]="targetAgency"
                      class="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-800">
                      @for (ag of urbanService.agencies; track ag.code) {
                        <option [value]="ag.code">{{ ag.shortName }} - {{ ag.name }}</option>
                      }
                    </select>
                    <button 
                      type="button"
                      (click)="sendReferral()"
                      class="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition">
                      Encaminhar
                    </button>
                  </div>
                </div>

              </div>

              <div>
                <input 
                  type="text" 
                  [(ngModel)]="actionJustification"
                  placeholder="Justificativa obrigatória para mudança de estado ou encaminhamento..."
                  class="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800"
                />
              </div>
            </div>
          }

          <!-- Citizen Verification / Confirmation Actions -->
          @if (request.currentState === 'AGUARDANDO_VERIFICACAO' && authService.currentUser().id === request.citizenId) {
            <div class="bg-emerald-50 rounded-2xl p-5 border border-emerald-200 text-center space-y-3">
              <div class="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto font-bold text-xl">
                <mat-icon>task_alt</mat-icon>
              </div>
              <h4 class="font-bold text-emerald-900 text-base">O Órgão informou a conclusão deste serviço!</h4>
              <p class="text-emerald-700 text-xs max-w-lg mx-auto">Por favor, verifique se o problema foi resolvido em sua localidade. Caso contrário, você pode contestar e reabrir a solicitação.</p>
              
              <div class="flex items-center justify-center gap-3 pt-2">
                <button 
                  type="button"
                  (click)="confirmResolution(true)"
                  class="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5">
                  <mat-icon class="text-sm">check</mat-icon> Sim, Problema Resolvido
                </button>
                <button 
                  type="button"
                  (click)="confirmResolution(false)"
                  class="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5">
                  <mat-icon class="text-sm">close</mat-icon> Não Resolvido (Contestar)
                </button>
              </div>
            </div>
          }

          <!-- Satisfaction Rating (if resolved) -->
          @if (request.currentState === 'RESOLVIDA' && authService.currentUser().id === request.citizenId && !request.satisfactionRating) {
            <div class="bg-amber-50 rounded-2xl p-5 border border-amber-200 space-y-3 text-center">
              <h4 class="font-bold text-amber-900 text-sm">Avalie o Atendimento da Prefeitura de Salvador</h4>
              <div class="flex items-center justify-center gap-2">
                @for (star of [1,2,3,4,5]; track star) {
                  <button type="button" (click)="rate(star)" class="text-3xl text-amber-500 hover:scale-110 transition bg-transparent border-0 cursor-pointer">
                    <mat-icon>{{ star <= rating ? 'star' : 'star_border' }}</mat-icon>
                  </button>
                }
              </div>
              <input 
                type="text" 
                [(ngModel)]="ratingComment" 
                placeholder="Comentário sobre o atendimento (opcional)..."
                class="w-full max-w-md mx-auto px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs text-slate-800 block"
              />
              <button 
                type="button"
                (click)="submitRating()"
                class="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl transition">
                Enviar Avaliação
              </button>
            </div>
          }

          <!-- Timeline / History -->
          <div>
            <h4 class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
              <mat-icon class="text-sm">history</mat-icon> Histórico e Linha do Tempo Imutável
            </h4>

            <div class="space-y-4 border-l-2 border-slate-200 pl-4 ml-2">
              @for (h of requestHistory(); track h.id) {
                <div class="relative">
                  <div class="absolute -left-[21px] top-0 w-3 h-3 rounded-full bg-orange-500 border-2 border-white"></div>
                  <div class="text-xs font-bold text-slate-800">{{ h.action }}</div>
                  <div class="text-[11px] text-slate-500 mt-0.5">{{ h.timestamp | date:'dd/MM/yyyy HH:mm' }} • por <span class="font-semibold text-slate-700">{{ h.userName }}</span> ({{ h.userRole }})</div>
                  <p class="text-xs text-slate-600 mt-1 bg-slate-50 p-3 rounded-xl border border-slate-100">{{ h.description }}</p>
                </div>
              }
            </div>
          </div>

        </div>

      </div>
    </div>
  `,
})
export class RequestDetailComponent {
  @Input() requestId!: string;
  @Output() closeModal = new EventEmitter<void>();

  public urbanService = inject(UrbanService);
  public authService = inject(AuthService);

  public targetState: RequestState = 'EM_EXECUCAO';
  public targetAgency = 'SEINFRA';
  public actionJustification = '';
  public rating = 5;
  public ratingComment = '';

  public get request(): UrbanRequest {
    return this.urbanService.requests().find(r => r.id === this.requestId)!;
  }

  public requestHistory = () => {
    return this.urbanService.history().filter(h => h.requestId === this.requestId);
  };

  public updateState(): void {
    if (!this.actionJustification) {
      alert('Por favor, informe uma justificativa para a mudança de estado.');
      return;
    }
    this.urbanService.updateRequestState(this.requestId, this.targetState, this.actionJustification);
    this.actionJustification = '';
    alert('Estado atualizado com sucesso!');
  }

  public sendReferral(): void {
    if (!this.actionJustification) {
      alert('Por favor, informe a justificativa do encaminhamento.');
      return;
    }
    this.urbanService.createReferral(this.requestId, this.targetAgency, 'Atuação conjunta solicitada', this.actionJustification);
    this.actionJustification = '';
    alert(`Encaminhado para ${this.targetAgency} com sucesso!`);
  }

  public confirmResolution(confirmed: boolean): void {
    const comment = prompt(confirmed ? 'Deixe um comentário opcional sobre a resolução:' : 'Informe o motivo da contestação:');
    if (comment !== null) {
      this.urbanService.resolveOrContest(this.requestId, confirmed, comment);
      alert(confirmed ? 'Resolução confirmada! Solicitação finalizada.' : 'Solicitação contestada e reaberta para atendimento.');
    }
  }

  public rate(stars: number): void {
    this.rating = stars;
  }

  public submitRating(): void {
    this.urbanService.rateRequest(this.requestId, this.rating, this.ratingComment);
    alert('Obrigado por avaliar o atendimento da Prefeitura de Salvador!');
  }
}
