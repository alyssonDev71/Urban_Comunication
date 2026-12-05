import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { UrbanService } from '../../services/urban.service';
import { AuthService } from '../../services/auth.service';
import { NewRequestModalComponent } from '../new-request-modal/new-request-modal';
import { UrbanRequest } from '../../models/urban.model';

@Component({
  selector: 'app-citizen-portal',
  imports: [CommonModule, FormsModule, MatIconModule, NewRequestModalComponent],
  template: `
    <div class="space-y-6">
      
      <!-- Top Welcome Banner -->
      <div class="bg-gradient-to-r from-slate-900 via-slate-800 to-orange-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div class="flex items-center gap-2 mb-2">
            <span class="px-3 py-1 bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded-full text-xs font-semibold">Portal do Cidadão</span>
            <span class="text-xs text-slate-400">Salvador, BA</span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-bold tracking-tight">Olá, {{ authService.currentUser().name }}</h1>
          <p class="text-slate-300 text-sm mt-1 max-w-xl">
            Acompanhe suas solicitações urbanas registradas na Prefeitura de Salvador, visualize protocolos e confirme a resolução dos serviços.
          </p>
        </div>
        <button 
          (click)="showNewModal.set(true)"
          class="px-6 py-3.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm rounded-2xl shadow-lg shadow-orange-600/30 transition flex items-center gap-2 shrink-0">
          <mat-icon>add_circle</mat-icon>
          Nova Solicitação
        </button>
      </div>

      <!-- Statistics Cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center space-x-4">
          <div class="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xl">
            <mat-icon>folder_open</mat-icon>
          </div>
          <div>
            <div class="text-2xl font-bold text-slate-800">{{ myRequests().length }}</div>
            <div class="text-xs text-slate-500 font-medium">Total Registradas</div>
          </div>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center space-x-4">
          <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-xl">
            <mat-icon>hourglass_top</mat-icon>
          </div>
          <div>
            <div class="text-2xl font-bold text-slate-800">{{ inProgressCount() }}</div>
            <div class="text-xs text-slate-500 font-medium">Em Andamento</div>
          </div>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center space-x-4">
          <div class="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xl">
            <mat-icon>task_alt</mat-icon>
          </div>
          <div>
            <div class="text-2xl font-bold text-slate-800">{{ resolvedCount() }}</div>
            <div class="text-xs text-slate-500 font-medium">Resolvidas</div>
          </div>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center space-x-4">
          <div class="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold text-xl">
            <mat-icon>verified_user</mat-icon>
          </div>
          <div>
            <div class="text-2xl font-bold text-slate-800">100%</div>
            <div class="text-xs text-slate-500 font-medium">Transparência</div>
          </div>
        </div>

      </div>

      <!-- Filters & Search -->
      <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        
        <div class="relative w-full md:w-96">
          <mat-icon class="absolute left-3.5 top-3 text-slate-400">search</mat-icon>
          <input 
            type="text" 
            [(ngModel)]="searchQuery"
            placeholder="Buscar por protocolo (ex: SSA-2026-98214) ou título..."
            class="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <div class="flex items-center space-x-3 w-full md:w-auto justify-end">
          <select 
            [(ngModel)]="selectedFilter" 
            class="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500">
            <option value="ALL">Todas as Solicitações</option>
            <option value="PENDING">Em Andamento</option>
            <option value="RESOLVED">Resolvidas</option>
          </select>
        </div>

      </div>

      <!-- Requests List -->
      <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 class="font-bold text-slate-800 text-base">Minhas Solicitações ({{ filteredRequests().length }})</h3>
          <span class="text-xs text-slate-500">Protocolo único garantido</span>
        </div>

        @if (filteredRequests().length === 0) {
          <div class="p-12 text-center">
            <div class="w-16 h-16 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center mx-auto mb-4">
              <mat-icon class="text-3xl">folder_off</mat-icon>
            </div>
            <h4 class="font-bold text-slate-800 text-lg">Nenhuma solicitação encontrada</h4>
            <p class="text-slate-500 text-sm mt-1">Você ainda não registrou ocorrências com os filtros atuais.</p>
            <button 
              (click)="showNewModal.set(true)"
              class="mt-4 px-5 py-2.5 bg-orange-600 text-white font-medium text-xs rounded-xl hover:bg-orange-700 transition">
              Criar Primeira Solicitação
            </button>
          </div>
        } @else {
          <div class="divide-y divide-slate-100">
            @for (req of filteredRequests(); track req.id) {
              <div class="p-5 hover:bg-slate-50/80 transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                
                <div class="flex items-start space-x-4">
                  @if (req.photos && req.photos.length > 0) {
                    <img [src]="req.photos[0]" class="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0" alt="Foto" />
                  } @else {
                    <div class="w-16 h-16 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center shrink-0">
                      <mat-icon>image</mat-icon>
                    </div>
                  }

                  <div>
                    <div class="flex items-center gap-2">
                      <span class="font-mono text-xs font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded border border-orange-200">{{ req.protocol }}</span>
                      <span class="text-xs text-slate-500 font-medium">• {{ req.neighborhood }}</span>
                    </div>
                    <h4 class="font-bold text-slate-900 text-base mt-1">{{ req.title }}</h4>
                    <p class="text-slate-600 text-xs line-clamp-1 mt-0.5">{{ req.description }}</p>
                    
                    <div class="flex items-center gap-3 mt-2">
                      <span class="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
                        {{ req.categoryName }}
                      </span>
                      <span class="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                        <mat-icon class="text-xs">apartment</mat-icon> Órgão: {{ req.mainAgencyCode }}
                      </span>
                    </div>
                  </div>
                </div>

                <div class="flex flex-col md:items-end justify-between gap-3 w-full md:w-auto shrink-0">
                  <span class="px-3 py-1 rounded-full text-xs font-bold border" [class]="urbanService.getStateColor(req.currentState)">
                    {{ urbanService.getStateLabel(req.currentState) }}
                  </span>

                  <button 
                    (click)="selectRequest(req)"
                    class="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs rounded-xl transition flex items-center gap-1.5 shadow-sm">
                    <mat-icon class="text-sm">visibility</mat-icon>
                    Ver Detalhes & Linha do Tempo
                  </button>
                </div>

              </div>
            }
          </div>
        }

      </div>

      <!-- New Request Modal -->
      @if (showNewModal()) {
        <app-new-request-modal 
          (close)="showNewModal.set(false)" 
          (created)="onCreated($event)"
        />
      }

    </div>
  `,
})
export class CitizenPortalComponent {
  public urbanService = inject(UrbanService);
  public authService = inject(AuthService);

  public showNewModal = signal(false);
  public searchQuery = signal('');
  public selectedFilter = signal<'ALL' | 'PENDING' | 'RESOLVED'>('ALL');

  public myRequests = computed(() => {
    const user = this.authService.currentUser();
    // For demo convenience, if citizen, show theirs or all demo requests if user is maria
    return this.urbanService.requests().filter(r => r.citizenId === user.id || user.role === 'admin');
  });

  public inProgressCount = computed(() => 
    this.myRequests().filter(r => r.currentState !== 'RESOLVIDA' && r.currentState !== 'CANCELADA' && r.currentState !== 'NAO_RESOLVIDA').length
  );

  public resolvedCount = computed(() => 
    this.myRequests().filter(r => r.currentState === 'RESOLVIDA').length
  );

  public filteredRequests = computed(() => {
    let list = this.myRequests();
    const query = this.searchQuery().toLowerCase().trim();
    const filter = this.selectedFilter();

    if (query) {
      list = list.filter(r => r.protocol.toLowerCase().includes(query) || r.title.toLowerCase().includes(query) || r.neighborhood.toLowerCase().includes(query));
    }

    if (filter === 'PENDING') {
      list = list.filter(r => r.currentState !== 'RESOLVIDA' && r.currentState !== 'CANCELADA');
    } else if (filter === 'RESOLVED') {
      list = list.filter(r => r.currentState === 'RESOLVIDA');
    }

    return list;
  });

  public selectRequest(req: UrbanRequest): void {
    window.dispatchEvent(new CustomEvent('open-request-detail', { detail: req.id }));
  }

  public onCreated(requestId: string): void {
    window.dispatchEvent(new CustomEvent('open-request-detail', { detail: requestId }));
  }
}
