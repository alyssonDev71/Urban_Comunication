import { ChangeDetectionStrategy, Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { UrbanService } from '../../services/urban.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MatIconModule, RouterLink, FormsModule],
  template: `
    <div class="min-h-screen bg-slate-50 pb-16">
      <!-- Hero Header -->
      <div class="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white py-12 px-4 sm:px-6 lg:px-8 shadow-xl relative overflow-hidden">
        <div class="absolute inset-0 opacity-10 bg-[radial-gradient(#34d399_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div class="max-w-7xl mx-auto relative z-10">
          <div class="max-w-3xl">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 mb-4">
              <mat-icon class="text-sm">verified</mat-icon> Prefeitura de Salvador • Central Inteligente
            </span>
            <h1 class="text-3xl sm:text-5xl font-extrabold tracking-tight mb-4">
              Gestão Integrada de Solicitações Urbanas
            </h1>
            <p class="text-slate-300 text-base sm:text-lg leading-relaxed mb-8">
              Registre ocorrências na cidade, acompanhe o andamento por protocolo único e veja a atuação coordenada entre CODESAL, SEINFRA, EMBASA, COELBA e LIMPURB.
            </p>

            <!-- Protocol Quick Search Bar -->
            <div class="bg-white/10 backdrop-blur-md p-2 rounded-2xl border border-white/20 flex flex-col sm:flex-row gap-2 max-w-2xl">
              <div class="relative flex-1">
                <mat-icon class="absolute left-3.5 top-3.5 text-slate-400">search</mat-icon>
                <input
                  type="text"
                  [(ngModel)]="searchProtocolInput"
                  placeholder="Digite o número do protocolo (Ex: SSA-2026-849201)"
                  class="w-full bg-slate-900/80 text-white placeholder-slate-400 pl-11 pr-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 border border-slate-700"
                />
              </div>
              <button
                (click)="searchProtocol()"
                class="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-3 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm shadow-lg"
              >
                <mat-icon class="text-lg">find_in_page</mat-icon> Consultar Protocolo
              </button>
            </div>
            @if (searchError()) {
              <p class="text-rose-300 text-xs mt-2 font-medium">{{ searchError() }}</p>
            }
          </div>
        </div>
      </div>

      <!-- Quick Metrics Bar -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="bg-white p-5 rounded-2xl shadow-md border border-slate-100 flex items-center space-x-4">
            <div class="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <mat-icon class="text-2xl">assignment</mat-icon>
            </div>
            <div>
              <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total de Solicitações</p>
              <h3 class="text-2xl font-black text-slate-900 mt-0.5">{{ totalRequests }}</h3>
            </div>
          </div>

          <div class="bg-white p-5 rounded-2xl shadow-md border border-slate-100 flex items-center space-x-4">
            <div class="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <mat-icon class="text-2xl">autorenew</mat-icon>
            </div>
            <div>
              <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Em Andamento</p>
              <h3 class="text-2xl font-black text-slate-900 mt-0.5">{{ inProgressRequests }}</h3>
            </div>
          </div>

          <div class="bg-white p-5 rounded-2xl shadow-md border border-slate-100 flex items-center space-x-4">
            <div class="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <mat-icon class="text-2xl">task_alt</mat-icon>
            </div>
            <div>
              <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Resolvidas</p>
              <h3 class="text-2xl font-black text-slate-900 mt-0.5">{{ resolvedRequests }}</h3>
            </div>
          </div>

          <div class="bg-white p-5 rounded-2xl shadow-md border border-slate-100 flex items-center space-x-4">
            <div class="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <mat-icon class="text-2xl">schedule</mat-icon>
            </div>
            <div>
              <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Em Atraso / Alerta</p>
              <h3 class="text-2xl font-black text-slate-900 mt-0.5">{{ delayedRequests }}</h3>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content Grid -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Left 2 Cols: Public Feed / Recent Requests -->
          <div class="lg:col-span-2 space-y-6">
            <div class="flex justify-between items-center">
              <div>
                <h2 class="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <mat-icon class="text-emerald-600">public</mat-icon> Ocorrências Recentes na Cidade
                </h2>
                <p class="text-xs text-slate-500">Acompanhe as demandas registradas em tempo real em Salvador</p>
              </div>
              <a
                routerLink="/citizen"
                class="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 bg-emerald-50 px-3 py-1.5 rounded-xl transition-colors"
              >
                Abrir Nova Ocorrência <mat-icon class="text-sm">add</mat-icon>
              </a>
            </div>

            <div class="space-y-4">
              @for (req of urban.requests(); track req.id) {
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                  <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
                    <div class="flex items-center space-x-2">
                      <span class="text-xs font-mono font-bold bg-slate-100 text-slate-800 px-2.5 py-1 rounded-lg border border-slate-200">
                        {{ req.protocol }}
                      </span>
                      <span class="text-xs px-2.5 py-1 rounded-lg font-bold {{ getStatusBadgeClass(req.status) }}">
                        {{ getStatusLabel(req.status) }}
                      </span>
                    </div>
                    <span class="text-xs text-slate-400 flex items-center gap-1">
                      <mat-icon class="text-sm">calendar_today</mat-icon> {{ formatDate(req.createdAt) }}
                    </span>
                  </div>

                  <h3 class="text-base font-bold text-slate-900 mb-1.5 hover:text-emerald-600 transition-colors">
                    <a [routerLink]="['/protocol', req.id]">{{ req.title }}</a>
                  </h3>
                  <p class="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed">
                    {{ req.description }}
                  </p>

                  <div class="flex flex-wrap justify-between items-center gap-3 pt-3 border-t border-slate-100 text-xs">
                    <div class="flex items-center text-slate-500 gap-1">
                      <mat-icon class="text-sm text-slate-400">place</mat-icon> {{ req.address }}, {{ req.neighborhood }}
                    </div>
                    <div class="flex items-center space-x-3">
                      <span class="text-slate-600 font-medium">Órgão: <strong class="text-slate-800">{{ getAgencyName(req.mainAgencyId) }}</strong></span>
                      <a
                        [routerLink]="['/protocol', req.id]"
                        class="bg-slate-900 text-white hover:bg-emerald-600 px-3 py-1.5 rounded-xl font-medium transition-colors flex items-center gap-1"
                      >
                        Ver Detalhes <mat-icon class="text-xs">arrow_forward</mat-icon>
                      </a>
                    </div>
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Right Col: Agencies & Quick Portals -->
          <div class="space-y-6">
            <!-- Portals Access Card -->
            <div class="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6 rounded-2xl shadow-xl">
              <h3 class="text-lg font-bold mb-2 flex items-center gap-2">
                <mat-icon class="text-emerald-400">admin_panel_settings</mat-icon> Portais Operacionais
              </h3>
              <p class="text-xs text-slate-300 mb-6 leading-relaxed">
                Acesse o painel correspondente ao seu perfil para gerenciar solicitações, prazos e encaminhamentos.
              </p>

              <div class="space-y-3">
                <a
                  routerLink="/citizen"
                  class="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold p-3 rounded-xl transition-colors flex items-center justify-between text-xs shadow-md"
                >
                  <span class="flex items-center gap-2"><mat-icon>person</mat-icon> Portal do Cidadão</span>
                  <mat-icon class="text-sm">arrow_forward</mat-icon>
                </a>

                <a
                  routerLink="/agency"
                  class="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold p-3 rounded-xl border border-slate-700 transition-colors flex items-center justify-between text-xs"
                >
                  <span class="flex items-center gap-2"><mat-icon>business</mat-icon> Painel do Órgão (SEINFRA/CODESAL)</span>
                  <mat-icon class="text-sm">arrow_forward</mat-icon>
                </a>

                <a
                  routerLink="/admin"
                  class="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold p-3 rounded-xl border border-slate-700 transition-colors flex items-center justify-between text-xs"
                >
                  <span class="flex items-center gap-2"><mat-icon>analytics</mat-icon> Painel Administrativo Geral</span>
                  <mat-icon class="text-sm">arrow_forward</mat-icon>
                </a>
              </div>
            </div>

            <!-- Partner Agencies List -->
            <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h3 class="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <mat-icon class="text-emerald-600">apartment</mat-icon> Órgãos Envolvidos
              </h3>

              <div class="space-y-3">
                @for (agency of urban.agencies(); track agency.id) {
                  <div class="flex items-start space-x-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div class="w-9 h-9 rounded-lg {{ agency.color }} flex items-center justify-center shrink-0 shadow-sm">
                      <mat-icon class="text-base">{{ agency.icon }}</mat-icon>
                    </div>
                    <div>
                      <h4 class="text-xs font-bold text-slate-900">{{ agency.name }}</h4>
                      <p class="text-[11px] text-slate-500 leading-snug mt-0.5">{{ agency.description }}</p>
                    </div>
                  </div>
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: ``
})
export class HomeComponent {
  readonly urban = inject(UrbanService);
  readonly router = inject(Router);

  searchProtocolInput = '';
  readonly searchError = signal('');

  get totalRequests() {
    return this.urban.requests().length;
  }

  get inProgressRequests() {
    return this.urban.requests().filter(r => ['EM_ANALISE', 'EM_EXECUCAO', 'AGUARDANDO_ORGAO', 'AGUARDANDO_OUTRO_ORGAO'].includes(r.status)).length;
  }

  get resolvedRequests() {
    return this.urban.requests().filter(r => r.status === 'RESOLVIDA').length;
  }

  get delayedRequests() {
    return this.urban.requests().filter(r => r.isDelayed || r.status === 'NAO_RESOLVIDA').length;
  }

  searchProtocol() {
    const query = this.searchProtocolInput.trim();
    if (!query) {
      this.searchError.set('Digite um número de protocolo válido.');
      return;
    }
    const found = this.urban.requests().find(r => r.protocol.toLowerCase() === query.toLowerCase() || r.id.toLowerCase() === query.toLowerCase());
    if (found) {
      this.searchError.set('');
      this.router.navigate(['/protocol', found.id]);
    } else {
      this.searchError.set('Nenhuma solicitação encontrada com este protocolo.');
    }
  }

  getAgencyName(agencyId: string): string {
    const ag = this.urban.agencies().find(a => a.id === agencyId);
    return ag ? ag.acronym : agencyId;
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
}
