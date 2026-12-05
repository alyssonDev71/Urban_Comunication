import { ChangeDetectionStrategy, Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UrbanService } from '../../services/urban.service';

@Component({
  selector: 'app-citizen-portal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, MatIconModule, RouterLink, FormsModule],
  template: `
    <div class="min-h-screen bg-slate-50 pb-16">
      <!-- Header -->
      <div class="bg-slate-900 text-white py-8 px-4 sm:px-6 lg:px-8 shadow-md">
        <div class="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span class="text-xs font-bold text-emerald-400 uppercase tracking-widest">Portal do Cidadão</span>
            <h1 class="text-2xl sm:text-3xl font-extrabold mt-1">Minhas Solicitações Urbanas</h1>
            <p class="text-xs text-slate-400 mt-1">Registre problemas na cidade de Salvador e acompanhe seus protocolos em tempo real.</p>
          </div>
          <button
            (click)="openNewModal()"
            class="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl shadow-lg transition-colors flex items-center gap-2 text-sm"
          >
            <mat-icon>add_circle</mat-icon> Registrar Nova Ocorrência
          </button>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <!-- Filter Tabs -->
        <div class="flex space-x-2 border-b border-slate-200 pb-4 mb-6 overflow-x-auto">
          <button
            (click)="filterTab.set('todas')"
            class="px-4 py-2 rounded-xl text-xs font-bold transition-colors {{ filterTab() === 'todas' ? 'bg-slate-900 text-white shadow' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200' }}"
          >
            Todas ({{ myRequests().length }})
          </button>
          <button
            (click)="filterTab.set('andamento')"
            class="px-4 py-2 rounded-xl text-xs font-bold transition-colors {{ filterTab() === 'andamento' ? 'bg-slate-900 text-white shadow' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200' }}"
          >
            Em Andamento
          </button>
          <button
            (click)="filterTab.set('resolvidas')"
            class="px-4 py-2 rounded-xl text-xs font-bold transition-colors {{ filterTab() === 'resolvidas' ? 'bg-slate-900 text-white shadow' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200' }}"
          >
            Resolvidas
          </button>
        </div>

        <!-- Requests List -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (req of filteredRequests(); track req.id) {
            <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                @if (req.photos && req.photos.length > 0) {
                  <div class="h-40 w-full overflow-hidden bg-slate-100 relative">
                    <img [src]="req.photos[0]" alt="Ocorrência" class="w-full h-full object-cover" referrerpolicy="no-referrer" />
                    <span class="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-mono px-2.5 py-1 rounded-lg">
                      {{ req.protocol }}
                    </span>
                  </div>
                }
                <div class="p-5">
                  <div class="flex justify-between items-center mb-2">
                    <span class="text-xs px-2.5 py-1 rounded-lg font-bold {{ getStatusBadgeClass(req.status) }}">
                      {{ getStatusLabel(req.status) }}
                    </span>
                    <span class="text-[11px] text-slate-400">{{ formatDate(req.createdAt) }}</span>
                  </div>

                  <h3 class="text-sm font-bold text-slate-900 mb-1 line-clamp-1">{{ req.title }}</h3>
                  <p class="text-xs text-slate-600 line-clamp-2 mb-3 leading-relaxed">{{ req.description }}</p>

                  <div class="flex items-center text-xs text-slate-500 gap-1 mb-2">
                    <mat-icon class="text-sm text-slate-400">place</mat-icon> {{ req.address }}, {{ req.neighborhood }}
                  </div>
                  <div class="text-xs text-slate-600 font-medium">
                    Órgão: <strong class="text-slate-800">{{ getAgencyName(req.mainAgencyId) }}</strong>
                  </div>
                </div>
              </div>

              <div class="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                <span class="text-[11px] text-slate-400">Prazo: {{ formatDate(req.dueDate) }}</span>
                <a
                  [routerLink]="['/protocol', req.id]"
                  class="bg-slate-900 text-white hover:bg-emerald-600 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1"
                >
                  Acompanhar <mat-icon class="text-xs">arrow_forward</mat-icon>
                </a>
              </div>
            </div>
          } @empty {
            <div class="col-span-full py-16 text-center bg-white rounded-2xl border border-slate-200">
              <mat-icon class="text-slate-300 text-5xl mb-2">folder_open</mat-icon>
              <h3 class="text-base font-bold text-slate-700">Nenhuma solicitação encontrada</h3>
              <p class="text-xs text-slate-400 mt-1">Você ainda não registrou nenhuma ocorrência nesta categoria.</p>
              <button
                (click)="openNewModal()"
                class="mt-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs shadow"
              >
                Registrar Primeira Ocorrência
              </button>
            </div>
          }
        </div>
      </div>

      <!-- New Request Modal -->
      @if (showNewModal()) {
        <div class="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div class="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-6 sm:p-8 overflow-y-auto max-h-[90vh]">
            <div class="flex justify-between items-center pb-4 border-b border-slate-100 mb-6">
              <div>
                <h2 class="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <mat-icon class="text-emerald-600">assignment_add</mat-icon> Registrar Nova Ocorrência Urbana
                </h2>
                <p class="text-xs text-slate-500">Preencha os dados para gerar seu protocolo único em Salvador</p>
              </div>
              <button (click)="closeNewModal()" class="text-slate-400 hover:text-slate-700 p-1 rounded-full">
                <mat-icon>close</mat-icon>
              </button>
            </div>

            <form (submit)="submitNewRequest($event)" class="space-y-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Título do Problema *</label>
                <input
                  type="text"
                  [(ngModel)]="formTitle"
                  name="title"
                  required
                  placeholder="Ex: Buraco profundo na pista principal"
                  class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Categoria *</label>
                  <select
                    [(ngModel)]="formCategoryId"
                    name="categoryId"
                    required
                    class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    @for (cat of urban.categories(); track cat.id) {
                      <option [value]="cat.id">{{ cat.name }}</option>
                    }
                  </select>
                </div>

                <div>
                  <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Bairro em Salvador *</label>
                  <select
                    [(ngModel)]="formNeighborhood"
                    name="neighborhood"
                    required
                    class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Barra">Barra</option>
                    <option value="Rio Vermelho">Rio Vermelho</option>
                    <option value="Pituba">Pituba</option>
                    <option value="Pelourinho">Pelourinho</option>
                    <option value="Cajazeiras">Cajazeiras</option>
                    <option value="Itapuã">Itapuã</option>
                    <option value="Subúrbio Ferroviário">Subúrbio Ferroviário</option>
                    <option value="Imbuí">Imbuí</option>
                    <option value="Horto Florestal">Horto Florestal</option>
                    <option value="Outro">Outro Bairro</option>
                  </select>
                </div>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Endereço Completo e Ponto de Referência *</label>
                <input
                  type="text"
                  [(ngModel)]="formAddress"
                  name="address"
                  required
                  placeholder="Ex: Av. Oceânica, próximo ao Farol"
                  class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">Descrição Detalhada *</label>
                <textarea
                  [(ngModel)]="formDescription"
                  name="description"
                  required
                  rows="3"
                  placeholder="Descreva o problema, há quanto tempo ocorre e se há riscos iminentes..."
                  class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                ></textarea>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 uppercase mb-1">URL da Fotografia da Ocorrência (Opcional)</label>
                <input
                  type="text"
                  [(ngModel)]="formPhotoUrl"
                  name="photoUrl"
                  placeholder="https://images.unsplash.com/..."
                  class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div class="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  (click)="closeNewModal()"
                  class="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  class="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs shadow transition-colors"
                >
                  Gerar Protocolo Único
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
  styles: ``
})
export class CitizenPortalComponent {
  readonly urban = inject(UrbanService);
  readonly router = inject(Router);

  readonly filterTab = signal<'todas' | 'andamento' | 'resolvidas'>('todas');
  readonly showNewModal = signal(false);

  formTitle = '';
  formCategoryId = 'cat-buraco';
  formNeighborhood = 'Barra';
  formAddress = '';
  formDescription = '';
  formPhotoUrl = '';

  readonly myRequests = computed(() => {
    const user = this.urban.currentUser();
    return this.urban.requests().filter(r => r.citizenId === user.id || user.role === 'admin');
  });

  readonly filteredRequests = computed(() => {
    const list = this.myRequests();
    const tab = this.filterTab();
    if (tab === 'andamento') {
      return list.filter(r => !['RESOLVIDA', 'NAO_RESOLVIDA', 'CANCELADA'].includes(r.status));
    }
    if (tab === 'resolvidas') {
      return list.filter(r => r.status === 'RESOLVIDA');
    }
    return list;
  });

  openNewModal() {
    this.formTitle = '';
    this.formAddress = '';
    this.formDescription = '';
    this.formPhotoUrl = 'https://images.unsplash.com/photo-1515162305215-059577cbff92?w=600';
    this.showNewModal.set(true);
  }

  closeNewModal() {
    this.showNewModal.set(false);
  }

  submitNewRequest(e: Event) {
    e.preventDefault();
    if (!this.formTitle || !this.formAddress || !this.formDescription) return;

    const created = this.urban.createRequest({
      title: this.formTitle,
      description: this.formDescription,
      categoryId: this.formCategoryId,
      address: this.formAddress,
      neighborhood: this.formNeighborhood,
      photos: this.formPhotoUrl ? [this.formPhotoUrl] : []
    });

    this.closeNewModal();
    this.router.navigate(['/protocol', created.id]);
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
