import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { UrbanService } from '../../services/urban.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-home-overview',
  imports: [CommonModule, FormsModule, MatIconModule],
  template: `
    <div class="space-y-8">
      
      <!-- Hero Section -->
      <div class="relative rounded-3xl overflow-hidden bg-gradient-to-r from-slate-900 via-orange-950 to-slate-955 text-white p-8 sm:p-12 shadow-2xl">
        <div class="absolute inset-0 opacity-20 bg-[radial-gradient(#f97316_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div class="relative z-10 max-w-2xl space-y-4">
          <div class="inline-flex items-center gap-2 px-3 py-1 bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded-full text-xs font-semibold">
            <mat-icon class="text-sm">verified</mat-icon> Prefeitura Municipal de Salvador
          </div>
          <h1 class="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Central Inteligente de <span class="text-orange-500">Solicitações Urbanas</span>
          </h1>
          <p class="text-slate-300 text-sm sm:text-base leading-relaxed">
            Registre ocorrências em Salvador uma única vez. Nossa plataforma coordena automaticamente órgãos como CODESAL, SEINFRA, EMBASA e COELBA com protocolo único e transparência total.
          </p>

          <div class="pt-4 flex flex-wrap gap-4">
            <button 
              (click)="navigateToPortal()"
              class="px-7 py-4 bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm rounded-2xl shadow-lg shadow-orange-600/40 transition flex items-center gap-2">
              <mat-icon>add_location_alt</mat-icon> Registrar Ocorrência
            </button>
            <button 
              (click)="scrollToSearch()"
              class="px-7 py-4 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-white font-bold text-sm rounded-2xl transition flex items-center gap-2">
              <mat-icon>search</mat-icon> Consultar Protocolo
            </button>
          </div>
        </div>
      </div>

      <!-- Quick Protocol Lookup -->
      <div id="search-section" class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
        <h3 class="font-bold text-slate-800 text-lg flex items-center gap-2">
          <mat-icon class="text-orange-600">search</mat-icon> Consulta Rápida por Protocolo
        </h3>
        <p class="text-xs text-slate-500">Digite o código do protocolo (ex: SSA-2026-98214) para consultar o andamento instantaneamente.</p>
        
        <div class="flex gap-3">
          <input 
            type="text" 
            [(ngModel)]="searchProtocolCode"
            placeholder="Ex: SSA-2026-98214"
            class="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
          <button 
            (click)="searchProtocol()"
            class="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition flex items-center gap-2">
            <mat-icon class="text-sm">search</mat-icon> Consultar
          </button>
        </div>
      </div>

      <!-- Agencies Grid -->
      <div class="space-y-4">
        <h3 class="font-bold text-slate-900 text-xl tracking-tight">Órgãos Integrados em Salvador</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          @for (ag of urbanService.agencies; track ag.code) {
            <div class="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between mb-3">
                  <div class="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold" [class]="ag.color">
                    <mat-icon>{{ ag.icon }}</mat-icon>
                  </div>
                  <span class="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-mono font-bold rounded-lg">{{ ag.code }}</span>
                </div>
                <h4 class="font-bold text-slate-900 text-base">{{ ag.name }}</h4>
                <p class="text-slate-600 text-xs mt-2 leading-relaxed">{{ ag.description }}</p>
              </div>

              <div class="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-orange-600">
                <span>Atuação Coordenada</span>
                <mat-icon class="text-sm">arrow_forward</mat-icon>
              </div>
            </div>
          }
        </div>
      </div>

    </div>
  `,
})
export class HomeOverviewComponent {
  public urbanService = inject(UrbanService);
  public authService = inject(AuthService);
  public searchProtocolCode = '';

  public navigateToPortal(): void {
    window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'citizen' }));
  }

  public scrollToSearch(): void {
    const el = document.getElementById('search-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  public searchProtocol(): void {
    const code = this.searchProtocolCode.trim().toUpperCase();
    const req = this.urbanService.requests().find(r => r.protocol.toUpperCase() === code);
    if (req) {
      window.dispatchEvent(new CustomEvent('open-request-detail', { detail: req.id }));
    } else {
      alert(`Protocolo "${code}" não encontrado. Verifique o código e tente novamente.`);
    }
  }
}
