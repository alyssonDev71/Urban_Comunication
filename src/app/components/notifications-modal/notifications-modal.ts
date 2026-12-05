import { Component, EventEmitter, Output, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { UrbanService } from '../../services/urban.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-notifications-modal',
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100 my-8">
        
        <!-- Header -->
        <div class="bg-slate-900 text-white px-6 py-5 flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center">
              <mat-icon>notifications</mat-icon>
            </div>
            <div>
              <h3 class="font-bold text-lg">Central de Notificações</h3>
              <p class="text-xs text-slate-400">Atualizações do sistema e protocolos</p>
            </div>
          </div>
          <button (click)="closeModal.emit()" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition">
            <mat-icon>close</mat-icon>
          </button>
        </div>

        <!-- List -->
        <div class="p-6 max-h-[60vh] overflow-y-auto space-y-3">
          @if (myNotifications().length === 0) {
            <div class="p-8 text-center text-slate-400">
              <mat-icon class="text-4xl mb-2">notifications_off</mat-icon>
              <p class="text-sm">Nenhuma notificação no momento.</p>
            </div>
          } @else {
            @for (notif of myNotifications(); track notif.id) {
              <button 
                type="button"
                (click)="urbanService.markNotificationAsRead(notif.id)"
                class="w-full text-left p-4 rounded-2xl border transition cursor-pointer flex items-start gap-3"
                [class]="notif.read ? 'bg-slate-50 border-slate-200 opacity-75' : 'bg-orange-50/50 border-orange-200 shadow-sm'">
                <div class="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                  [class]="notif.type === 'success' ? 'bg-emerald-100 text-emerald-600' : 'bg-orange-100 text-orange-600'">
                  <mat-icon class="text-sm">{{ notif.type === 'success' ? 'check_circle' : 'info' }}</mat-icon>
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center justify-between">
                    <h4 class="text-xs font-bold text-slate-900">{{ notif.title }}</h4>
                    <span class="text-[10px] text-slate-400">{{ notif.timestamp | date:'dd/MM HH:mm' }}</span>
                  </div>
                  <p class="text-xs text-slate-600 mt-1 leading-relaxed">{{ notif.message }}</p>
                </div>
              </button>
            }
          }
        </div>

        <div class="p-4 bg-slate-50 border-t border-slate-100 text-center">
          <button 
            (click)="closeModal.emit()"
            class="px-6 py-2 bg-slate-900 text-white font-medium text-xs rounded-xl hover:bg-slate-800 transition">
            Fechar
          </button>
        </div>

      </div>
    </div>
  `,
})
export class NotificationsModalComponent {
  @Output() closeModal = new EventEmitter<void>();

  public urbanService = inject(UrbanService);
  public authService = inject(AuthService);

  public myNotifications = computed(() => {
    const user = this.authService.currentUser();
    return this.urbanService.notifications().filter(n => n.userId === user.id);
  });
}
