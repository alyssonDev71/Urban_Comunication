import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { UrbanService } from '../../services/urban.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-portal',
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="space-y-6">
      
      <!-- Top Banner -->
      <div class="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div class="flex items-center gap-2 mb-2">
            <span class="px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full text-xs font-semibold">Administração Geral</span>
            <span class="text-xs text-slate-400">Prefeitura de Salvador</span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-bold tracking-tight">Painel de Indicadores & Governança</h1>
          <p class="text-slate-300 text-sm mt-1 max-w-xl">
            Visão consolidada da plataforma de ocorrências urbanas, desempenho dos órgãos, distribuição geográfica e parâmetros operacionais.
          </p>
        </div>
        <div class="bg-indigo-900/40 border border-indigo-500/30 rounded-2xl p-4 text-right">
          <div class="text-xs text-indigo-300 font-medium uppercase tracking-wider">Total na Plataforma</div>
          <div class="text-3xl font-extrabold text-white mt-1">{{ urbanService.requests().length }}</div>
        </div>
      </div>

      <!-- Key Metrics Grid -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div class="text-xs font-bold text-slate-500 uppercase">Taxa de Resolução</div>
          <div class="text-3xl font-extrabold text-slate-900 mt-2">{{ resolutionRate() }}%</div>
          <div class="text-xs text-emerald-600 font-medium mt-1 flex items-center gap-1">
            <mat-icon class="text-sm">trending_up</mat-icon> Baseada em verificações reais
          </div>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div class="text-xs font-bold text-slate-500 uppercase">Órgãos Envolvidos</div>
          <div class="text-3xl font-extrabold text-slate-900 mt-2">{{ urbanService.agencies.length }}</div>
          <div class="text-xs text-slate-500 font-medium mt-1">CODESAL, SEINFRA, EMBASA...</div>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div class="text-xs font-bold text-slate-500 uppercase">Categorias Ativas</div>
          <div class="text-3xl font-extrabold text-slate-900 mt-2">{{ urbanService.categories.length }}</div>
          <div class="text-xs text-slate-500 font-medium mt-1">Classificação por competência</div>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div class="text-xs font-bold text-slate-500 uppercase">Satisfação Média</div>
          <div class="text-3xl font-extrabold text-slate-900 mt-2">4.8 / 5.0</div>
          <div class="text-xs text-amber-500 font-medium mt-1 flex items-center gap-1">
            <mat-icon class="text-sm">star</mat-icon> Avaliações de cidadãos
          </div>
        </div>

      </div>

      <!-- Agencies Volume Breakdown -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 class="font-bold text-slate-800 text-base mb-4 flex items-center gap-2">
            <mat-icon class="text-indigo-600">apartment</mat-icon>
            Volume de Solicitações por Órgão
          </h3>
          <div class="space-y-4">
            @for (ag of urbanService.agencies; track ag.code) {
              <div>
                <div class="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>{{ ag.shortName }} - {{ ag.name }}</span>
                  <span>{{ getAgencyCount(ag.code) }} ocorrências</span>
                </div>
                <div class="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div class="bg-indigo-600 h-2.5 rounded-full" [style.width.%]="getAgencyPercentage(ag.code)"></div>
                </div>
              </div>
            }
          </div>
        </div>

        <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <h3 class="font-bold text-slate-800 text-base mb-4 flex items-center gap-2">
            <mat-icon class="text-indigo-600">category</mat-icon>
            Distribuição por Categorias Urbanas
          </h3>
          <div class="space-y-4">
            @for (cat of urbanService.categories; track cat.id) {
              <div>
                <div class="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>{{ cat.name }}</span>
                  <span>{{ getCategoryCount(cat.id) }} chamados</span>
                </div>
                <div class="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div class="bg-orange-500 h-2.5 rounded-full" [style.width.%]="getCategoryPercentage(cat.id)"></div>
                </div>
              </div>
            }
          </div>
        </div>

      </div>

    </div>
  `,
})
export class AdminPortalComponent {
  public urbanService = inject(UrbanService);
  public authService = inject(AuthService);

  public resolutionRate = computed(() => {
    const total = this.urbanService.requests().length;
    if (total === 0) return 0;
    const resolved = this.urbanService.requests().filter(r => r.currentState === 'RESOLVIDA').length;
    return Math.round((resolved / total) * 100);
  });

  public getAgencyCount(agencyCode: string): number {
    return this.urbanService.requests().filter(r => r.mainAgencyCode === agencyCode || r.collaboratorAgencyCodes.includes(agencyCode)).length;
  }

  public getAgencyPercentage(agencyCode: string): number {
    const total = this.urbanService.requests().length;
    if (total === 0) return 0;
    return Math.round((this.getAgencyCount(agencyCode) / total) * 100);
  }

  public getCategoryCount(categoryId: string): number {
    return this.urbanService.requests().filter(r => r.categoryId === categoryId).length;
  }

  public getCategoryPercentage(categoryId: string): number {
    const total = this.urbanService.requests().length;
    if (total === 0) return 0;
    return Math.round((this.getCategoryCount(categoryId) / total) * 100);
  }
}
