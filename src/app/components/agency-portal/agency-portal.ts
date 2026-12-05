import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { UrbanService } from '../../services/urban.service';
import { AuthService } from '../../services/auth.service';
import { UrbanRequest } from '../../models/urban.model';

@Component({
  selector: 'app-agency-portal',
  imports: [CommonModule, FormsModule, MatIconModule],
  template: `
    <div class="space-y-6">
      
      <!-- Banner -->
      <div class="bg-gradient-to-r from-blue-950 via-slate-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div class="flex items-center gap-2 mb-2">
            <span class="px-3 py-1 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-full text-xs font-semibold">Painel do Órgão</span>
            <span class="text-xs text-slate-400">Prefeitura Municipal de Salvador</span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-bold tracking-tight">Órgão: {{ currentAgencyName() }}</h1>
          <p class="text-slate-300 text-sm mt-1 max-w-xl">
            Gerencie solicitações encaminhadas, atualize estados, registre evidências e coordene ações com órgãos colaboradores.
          </p>
        </div>
        <div class="bg-blue-900/40 border border-blue-500/30 rounded-2xl p-4 text-right">
          <div class="text-xs text-blue-300 font-medium uppercase tracking-wider">Demandas Ativas</div>
          <div class="text-3xl font-extrabold text-white mt-1">{{ agencyRequests().length }}</div>
        </div>
      </div>

      <!-- Filters -->
      <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div class="relative w-full md:w-96">
          <mat-icon class="absolute left-3.5 top-3 text-slate-400">search</mat-icon>
          <input 
            type="text" 
            [(ngModel)]="searchQuery"
            placeholder="Pesquisar protocolo ou bairro..."
            class="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <select 
          [(ngModel)]="statusFilter"
          class="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700">
          <option value="ALL">Todos os Estados</option>
          <option value="RECEBIDA">Recebida</option>
          <option value="EM_ANALISE">Em Análise</option>
          <option value="EM_EXECUCAO">Em Execução</option>
          <option value="AGUARDANDO_VERIFICACAO">Aguardando Verificação</option>
          <option value="RESOLVIDA">Resolvida</option>
        </select>
      </div>

      <!-- Requests Table -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 class="font-bold text-slate-800 text-base">Solicitações Designadas ({{ filteredRequests().length }})</h3>
          <span class="text-xs text-slate-500">Monitoramento de prazos e SLAs</span>
        </div>

        @if (filteredRequests().length === 0) {
          <div class="p-12 text-center">
            <div class="w-16 h-16 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mx-auto mb-4">
              <mat-icon class="text-3xl">inbox</mat-icon>
            </div>
            <h4 class="font-bold text-slate-800 text-lg">Nenhuma solicitação para este órgão</h4>
            <p class="text-slate-500 text-sm mt-1">Não há ocorrências pendentes para o seu órgão no momento.</p>
          </div>
        } @else {
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-slate-600 text-[11px] font-bold uppercase tracking-wider">
                  <th class="px-6 py-3">Protocolo</th>
                  <th class="px-6 py-3">Título / Categoria</th>
                  <th class="px-6 py-3">Local / Bairro</th>
                  <th class="px-6 py-3">Estado</th>
                  <th class="px-6 py-3">Prazo</th>
                  <th class="px-6 py-3 text-right">Ação</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                @for (req of filteredRequests(); track req.id) {
                  <tr class="hover:bg-slate-50/80 transition">
                    <td class="px-6 py-4 font-mono font-bold text-blue-600">{{ req.protocol }}</td>
                    <td class="px-6 py-4">
                      <div class="font-bold text-slate-900">{{ req.title }}</div>
                      <div class="text-slate-500 text-[11px]">{{ req.categoryName }}</div>
                    </td>
                    <td class="px-6 py-4 text-slate-700 font-medium">{{ req.neighborhood }}</td>
                    <td class="px-6 py-4">
                      <span class="px-2.5 py-1 rounded-full text-[11px] font-bold border inline-block" [class]="urbanService.getStateColor(req.currentState)">
                        {{ urbanService.getStateLabel(req.currentState) }}
                      </span>
                    </td>
                    <td class="px-6 py-4 text-slate-600 font-medium">{{ req.deadlineDate | date:'dd/MM/yyyy' }}</td>
                    <td class="px-6 py-4 text-right">
                      <button 
                        (click)="openDetail(req)"
                        class="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-xl transition inline-flex items-center gap-1 shadow-sm">
                        <mat-icon class="text-xs">visibility</mat-icon> Gerenciar
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>

    </div>
  `,
})
export class AgencyPortalComponent {
  public urbanService = inject(UrbanService);
  public authService = inject(AuthService);

  public searchQuery = signal('');
  public statusFilter = signal<string>('ALL');

  public currentAgencyCode = computed(() => {
    const user = this.authService.currentUser();
    if (user.agencyId) {
      const ag = this.urbanService.agencies.find(a => a.id === user.agencyId);
      return ag ? ag.code : 'SEINFRA';
    }
    return 'CODESAL'; // default fallback for demo
  });

  public currentAgencyName = computed(() => {
    const code = this.currentAgencyCode();
    const ag = this.urbanService.agencies.find(a => a.code === code);
    return ag ? ag.name : code;
  });

  public agencyRequests = computed(() => {
    const code = this.currentAgencyCode();
    const user = this.authService.currentUser();
    if (user.role === 'admin') {
      return this.urbanService.requests();
    }
    return this.urbanService.requests().filter(r => r.mainAgencyCode === code || r.collaboratorAgencyCodes.includes(code));
  });

  public filteredRequests = computed(() => {
    let list = this.agencyRequests();
    const query = this.searchQuery().toLowerCase().trim();
    const filter = this.statusFilter();

    if (query) {
      list = list.filter(r => r.protocol.toLowerCase().includes(query) || r.neighborhood.toLowerCase().includes(query) || r.title.toLowerCase().includes(query));
    }

    if (filter !== 'ALL') {
      list = list.filter(r => r.currentState === filter);
    }

    return list;
  });

  public openDetail(req: UrbanRequest): void {
    window.dispatchEvent(new CustomEvent('open-request-detail', { detail: req.id }));
  }
}
