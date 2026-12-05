import { Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../services/auth.service';
import { UrbanService } from '../../services/urban.service';
import { User, UserRole } from '../../models/urban.model';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule, MatIconModule],
  template: `
    <header class="bg-slate-900 text-white sticky top-0 z-50 shadow-md">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        <!-- Brand -->
        <button 
          type="button" 
          (click)="selectTab('home')"
          class="flex items-center space-x-3 text-left bg-transparent border-0 cursor-pointer">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-400 flex items-center justify-center shadow-lg">
            <mat-icon class="text-white">location_city</mat-icon>
          </div>
          <div>
            <div class="font-bold text-lg tracking-tight flex items-center gap-2 text-white">
              Salvador Urbano
              <span class="text-xs px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/30">Pref. Salvador</span>
            </div>
            <p class="text-xs text-slate-400">Gestão de Solicitações Urbanas</p>
          </div>
        </button>

        <!-- Navigation Tabs -->
        <nav class="hidden md:flex items-center space-x-1">
          <button 
            type="button"
            (click)="selectTab('home')"
            [class]="currentTab() === 'home' ? 'bg-slate-800 text-orange-400 font-medium' : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'"
            class="px-3 py-2 rounded-lg text-sm transition flex items-center gap-2">
            <mat-icon class="text-lg">dashboard</mat-icon>
            Início
          </button>

          @if (authService.currentUser().role === 'cidadao') {
            <button 
              type="button"
              (click)="selectTab('citizen')"
              [class]="currentTab() === 'citizen' ? 'bg-slate-800 text-orange-400 font-medium' : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'"
              class="px-3 py-2 rounded-lg text-sm transition flex items-center gap-2">
              <mat-icon class="text-lg">person</mat-icon>
              Meu Portal
            </button>
          }

          @if (['atendente', 'gestor'].includes(authService.currentUser().role)) {
            <button 
              type="button"
              (click)="selectTab('agency')"
              [class]="currentTab() === 'agency' ? 'bg-slate-800 text-orange-400 font-medium' : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'"
              class="px-3 py-2 rounded-lg text-sm transition flex items-center gap-2">
              <mat-icon class="text-lg">apartment</mat-icon>
              Painel do Órgão
            </button>
          }

          @if (authService.currentUser().role === 'admin') {
            <button 
              type="button"
              (click)="selectTab('admin')"
              [class]="currentTab() === 'admin' ? 'bg-slate-800 text-orange-400 font-medium' : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'"
              class="px-3 py-2 rounded-lg text-sm transition flex items-center gap-2">
              <mat-icon class="text-lg">admin_panel_settings</mat-icon>
              Administração Geral
            </button>
          }
        </nav>

        <!-- Right Side Actions & User Switcher -->
        <div class="flex items-center space-x-3">
          
          <!-- Notifications Bell -->
          <button 
            type="button"
            (click)="toggleNotifications()"
            class="relative p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition">
            <mat-icon>notifications</mat-icon>
            @if (unreadCount() > 0) {
              <span class="absolute top-1 right-1 w-5 h-5 bg-orange-500 text-white rounded-full text-xs font-bold flex items-center justify-center animate-pulse">
                {{ unreadCount() }}
              </span>
            }
          </button>

          <!-- User Role Switcher Dropdown -->
          <div class="relative">
            <button 
              type="button"
              (click)="toggleDropdown()"
              class="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-xl border border-slate-700 transition">
              <img [src]="authService.currentUser().avatar" class="w-7 h-7 rounded-full object-cover border border-orange-500" alt="Avatar" />
              <div class="text-left hidden lg:block">
                <div class="text-xs font-semibold text-white truncate max-w-[120px]">{{ authService.currentUser().name }}</div>
                <div class="text-[10px] text-orange-400 capitalize font-medium">{{ getRoleLabel(authService.currentUser().role) }}</div>
              </div>
              <mat-icon class="text-slate-400 text-sm">arrow_drop_down</mat-icon>
            </button>

            @if (dropdownOpen()) {
              <div class="absolute right-0 mt-2 w-72 bg-slate-800 border border-slate-700 rounded-2xl shadow-xl py-2 z-50">
                <div class="px-4 py-2 border-b border-slate-700">
                  <p class="text-xs text-slate-400">Alternar Perfil de Demonstração:</p>
                  <p class="text-xs font-bold text-white mt-0.5">Selecione o papel desejado:</p>
                </div>

                <div class="max-h-64 overflow-y-auto">
                  @for (u of authService.demoUsers; track u.id) {
                    <button 
                      type="button"
                      (click)="switchUser(u)"
                      class="w-full px-4 py-2.5 text-left hover:bg-slate-700/60 flex items-center space-x-3 transition border-b border-slate-700/40 last:border-0 bg-transparent">
                      <img [src]="u.avatar" class="w-8 h-8 rounded-full object-cover" alt="Perfil do usuário" />
                      <div class="flex-1 min-w-0">
                        <div class="text-xs font-medium text-white truncate">{{ u.name }}</div>
                        <div class="text-[10px] text-orange-400 capitalize">{{ getRoleLabel(u.role) }} @if(u.agencyId) { • {{ u.agencyId.replace('ag-', '').toUpperCase() }} }</div>
                      </div>
                      @if (authService.currentUser().id === u.id) {
                        <mat-icon class="text-emerald-400 text-sm">check_circle</mat-icon>
                      }
                    </button>
                  }
                </div>
              </div>
            }
          </div>

        </div>

      </div>
    </header>
  `,
})
export class NavbarComponent {
  public authService = inject(AuthService);
  private urbanService = inject(UrbanService);

  @Output() activeTabChange = new EventEmitter<'home' | 'citizen' | 'agency' | 'admin'>();

  public tabSignal = signal<'home' | 'citizen' | 'agency' | 'admin'>('home');
  public dropdownOpen = signal(false);

  public unreadCount = () => {
    const user = this.authService.currentUser();
    return this.urbanService.notifications().filter(n => n.userId === user.id && !n.read).length;
  };

  public getRoleLabel(role: UserRole): string {
    const map: Record<UserRole, string> = {
      cidadao: 'Cidadão',
      atendente: 'Atendente de Órgão',
      gestor: 'Gestor de Órgão',
      admin: 'Administrador Geral'
    };
    return map[role] || role;
  }

  public toggleDropdown(): void {
    this.dropdownOpen.update(v => !v);
  }

  public selectTab(tab: 'home' | 'citizen' | 'agency' | 'admin'): void {
    this.tabSignal.set(tab);
    this.activeTabChange.emit(tab);
  }

  public switchUser(user: User): void {
    this.authService.loginAs(user);
    this.dropdownOpen.set(false);
    if (user.role === 'cidadao') this.selectTab('citizen');
    else if (['atendente', 'gestor'].includes(user.role)) this.selectTab('agency');
    else if (user.role === 'admin') this.selectTab('admin');
  }

  public toggleNotifications(): void {
    window.dispatchEvent(new CustomEvent('open-notifications'));
  }

  public currentTab() {
    return this.tabSignal();
  }
}
