import { Component, ChangeDetectionStrategy, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from './components/navbar/navbar';
import { HomeOverviewComponent } from './components/home-overview/home-overview';
import { CitizenPortalComponent } from './components/citizen-portal/citizen-portal';
import { AgencyPortalComponent } from './components/agency-portal/agency-portal';
import { AdminPortalComponent } from './components/admin-portal/admin-portal';
import { RequestDetailComponent } from './components/request-detail/request-detail';
import { NotificationsModalComponent } from './components/notifications-modal/notifications-modal';

interface EventListenerItem {
  type: string;
  listener: EventListener;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  imports: [
    CommonModule,
    NavbarComponent,
    HomeOverviewComponent,
    CitizenPortalComponent,
    AgencyPortalComponent,
    AdminPortalComponent,
    RequestDetailComponent,
    NotificationsModalComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit, OnDestroy {
  public currentTab = signal<'home' | 'citizen' | 'agency' | 'admin'>('home');
  public selectedRequestId = signal<string | null>(null);
  public showNotificationsModal = signal(false);

  private listeners: EventListenerItem[] = [];

  ngOnInit(): void {
    const l1 = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail) this.selectedRequestId.set(detail);
    };
    const l2 = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail) this.currentTab.set(detail);
    };
    const l3 = () => {
      this.showNotificationsModal.set(true);
    };

    window.addEventListener('open-request-detail', l1 as EventListener);
    window.addEventListener('navigate-tab', l2 as EventListener);
    window.addEventListener('open-notifications', l3 as EventListener);

    this.listeners = [
      { type: 'open-request-detail', listener: l1 as EventListener },
      { type: 'navigate-tab', listener: l2 as EventListener },
      { type: 'open-notifications', listener: l3 as EventListener },
    ];
  }

  ngOnDestroy(): void {
    this.listeners.forEach(item => {
      window.removeEventListener(item.type, item.listener);
    });
  }

  public onTabChange(tab: 'home' | 'citizen' | 'agency' | 'admin'): void {
    this.currentTab.set(tab);
  }
}
