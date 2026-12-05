import { Injectable, signal } from '@angular/core';
import { User } from '../models/urban.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  // Demo users for Salvador Urbano
  public readonly demoUsers: User[] = [
    {
      id: 'usr-1',
      name: 'Maria Conceição (Cidadã)',
      email: 'maria.cidada@salvador.ba.gov.br',
      role: 'cidadao',
      phone: '(71) 98888-1234',
      avatar: 'https://picsum.photos/seed/maria/150/150',
    },
    {
      id: 'usr-2',
      name: 'Carlos Alberto (Atendente CODESAL)',
      email: 'carlos.codesal@salvador.ba.gov.br',
      role: 'atendente',
      agencyId: 'ag-codesal',
      phone: '(71) 3281-2000',
      avatar: 'https://picsum.photos/seed/carlos/150/150',
    },
    {
      id: 'usr-3',
      name: 'Ana Beatriz (Gestora SEINFRA)',
      email: 'ana.seinfra@salvador.ba.gov.br',
      role: 'gestor',
      agencyId: 'ag-seinfra',
      phone: '(71) 3202-5000',
      avatar: 'https://picsum.photos/seed/ana/150/150',
    },
    {
      id: 'usr-4',
      name: 'Roberto Dantas (Admin Geral)',
      email: 'roberto.admin@salvador.ba.gov.br',
      role: 'admin',
      phone: '(71) 3200-1000',
      avatar: 'https://picsum.photos/seed/roberto/150/150',
    },
    {
      id: 'usr-5',
      name: 'João da Silva (Atendente EMBASA)',
      email: 'joao.embasa@embasa.ba.gov.br',
      role: 'atendente',
      agencyId: 'ag-embasa',
      phone: '(71) 3372-4000',
      avatar: 'https://picsum.photos/seed/joao/150/150',
    }
  ];

  private currentUserSignal = signal<User>(this.demoUsers[0]);

  public readonly currentUser = this.currentUserSignal.asReadonly();

  constructor() {
    try {
      const saved = localStorage.getItem('salvador_current_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        const found = this.demoUsers.find(u => u.id === parsed.id);
        if (found) {
          this.currentUserSignal.set(found);
        }
      }
    } catch {
      // fallback
    }
  }

  public loginAs(user: User): void {
    this.currentUserSignal.set(user);
    try {
      localStorage.setItem('salvador_current_user', JSON.stringify(user));
    } catch {
      // ignore
    }
  }

  public loginAsId(userId: string): boolean {
    const user = this.demoUsers.find(u => u.id === userId);
    if (user) {
      this.loginAs(user);
      return true;
    }
    return false;
  }

  public logout(): void {
    this.loginAs(this.demoUsers[0]);
  }

  public registerNewCitizen(name: string, email: string, phone: string): User {
    const newUser: User = {
      id: 'usr-' + Date.now(),
      name,
      email,
      role: 'cidadao',
      phone,
      avatar: `https://picsum.photos/seed/${name.replace(/\s+/g, '')}/150/150`
    };
    this.demoUsers.push(newUser);
    this.loginAs(newUser);
    return newUser;
  }
}
