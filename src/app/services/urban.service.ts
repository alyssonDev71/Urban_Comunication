import { Injectable, signal, inject } from '@angular/core';
import {
  Agency,
  Category,
  HistoryItem,
  NotificationItem,
  Referral,
  RequestState,
  SLAConfig,
  UrbanRequest,
} from '../models/urban.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class UrbanService {
  private authService = inject(AuthService);

  public readonly agencies: Agency[] = [
    {
      id: 'ag-codesal',
      code: 'CODESAL',
      name: 'Defesa Civil de Salvador',
      shortName: 'CODESAL',
      description: 'Avaliação de riscos, encostas, alagamentos e vistorias emergenciais.',
      icon: 'shield',
      color: 'bg-amber-600',
    },
    {
      id: 'ag-seinfra',
      code: 'SEINFRA',
      name: 'Secretaria de Infraestrutura e Obras Públicas',
      shortName: 'SEINFRA',
      description: 'Manutenção viária, pavimentação, buracos e drenagem urbana.',
      icon: 'construction',
      color: 'bg-blue-600',
    },
    {
      id: 'ag-limpurb',
      code: 'LIMPURB',
      name: 'Empresa de Limpeza Urbana de Salvador',
      shortName: 'LIMPURB',
      description: 'Coleta de resíduos, varrição, entulhos e desobstrução de canais.',
      icon: 'cleaning_services',
      color: 'bg-emerald-600',
    },
    {
      id: 'ag-embasa',
      code: 'EMBASA',
      name: 'Empresa Baiana de Águas e Saneamento',
      shortName: 'EMBASA',
      description: 'Rede de abastecimento de água, esgotamento sanitário e vazamentos.',
      icon: 'water_drop',
      color: 'bg-cyan-600',
    },
    {
      id: 'ag-coelba',
      code: 'COELBA',
      name: 'Neoenergia Coelba',
      shortName: 'COELBA',
      description: 'Iluminação pública, postes danificados e rede elétrica.',
      icon: 'bolt',
      color: 'bg-yellow-600',
    },
    {
      id: 'ag-transalvador',
      code: 'TRANSALVADOR',
      name: 'Superintendência de Trânsito de Salvador',
      shortName: 'TRANSALVADOR',
      description: 'Sinalização viária, semáforos, trânsito e interdições.',
      icon: 'traffic',
      color: 'bg-orange-600',
    },
  ];

  public readonly categories: Category[] = [
    {
      id: 'cat-buraco',
      name: 'Buraco na Via / Pavimentação',
      description: 'Buracos, asfalto cedido ou danificado em vias públicas.',
      mainAgencyCode: 'SEINFRA',
      collaboratorAgencyCodes: ['EMBASA'],
      defaultDaysDeadline: 5,
      icon: 'paving',
    },
    {
      id: 'cat-alagamento',
      name: 'Alagamento e Drenagem',
      description: 'Acúmulo de água pluvial, bueiros entupidos ou transbordo de canais.',
      mainAgencyCode: 'CODESAL',
      collaboratorAgencyCodes: ['SEINFRA', 'LIMPURB'],
      defaultDaysDeadline: 3,
      icon: 'flood',
    },
    {
      id: 'cat-iluminacao',
      name: 'Iluminação Pública Defeituosa',
      description: 'Lâmpada queimada, apagão em praças ou fios expostos.',
      mainAgencyCode: 'COELBA',
      collaboratorAgencyCodes: ['SEINFRA'],
      defaultDaysDeadline: 4,
      icon: 'lightbulb',
    },
    {
      id: 'cat-saneamento',
      name: 'Vazamento de Esgoto / Água',
      description: 'Estouro de tubulação de esgoto, água limpa jorrando ou falta de saneamento.',
      mainAgencyCode: 'EMBASA',
      collaboratorAgencyCodes: ['LIMPURB'],
      defaultDaysDeadline: 3,
      icon: 'water',
    },
    {
      id: 'cat-limpeza',
      name: 'Descarte Irregular de Lixo / Entulho',
      description: 'Acúmulo de entulho em terrenos, lixeiras clandestinas ou galhos.',
      mainAgencyCode: 'LIMPURB',
      collaboratorAgencyCodes: ['SEINFRA'],
      defaultDaysDeadline: 2,
      icon: 'delete',
    },
    {
      id: 'cat-risco',
      name: 'Risco de Desabamento / Encosta',
      description: 'Deslizamento de terra, risco em morros, muros ou casarões.',
      mainAgencyCode: 'CODESAL',
      collaboratorAgencyCodes: ['SEINFRA'],
      defaultDaysDeadline: 1,
      icon: 'warning',
    },
    {
      id: 'cat-transito',
      name: 'Sinalização e Semáforo',
      description: 'Semáforo quebrado, placa caída ou falta de sinalização horizontal.',
      mainAgencyCode: 'TRANSALVADOR',
      collaboratorAgencyCodes: [],
      defaultDaysDeadline: 3,
      icon: 'traffic',
    },
  ];

  public readonly slaConfig = signal<SLAConfig>({
    confirmationDays: 1,
    firstAnalysisDays: 3,
    warningDays: 5,
    escalationDays: 10,
    extendedAlertDays: 15,
  });

  private requestsSignal = signal<UrbanRequest[]>([]);
  private referralsSignal = signal<Referral[]>([]);
  private historySignal = signal<HistoryItem[]>([]);
  private notificationsSignal = signal<NotificationItem[]>([]);

  public readonly requests = this.requestsSignal.asReadonly();
  public readonly referrals = this.referralsSignal.asReadonly();
  public readonly history = this.historySignal.asReadonly();
  public readonly notifications = this.notificationsSignal.asReadonly();

  constructor() {
    this.loadInitialData();
  }

  private loadInitialData(): void {
    try {
      const savedReqs = localStorage.getItem('salvador_requests');
      const savedRefs = localStorage.getItem('salvador_referrals');
      const savedHist = localStorage.getItem('salvador_history');
      const savedNotif = localStorage.getItem('salvador_notifications');

      if (savedReqs && savedRefs && savedHist) {
        this.requestsSignal.set(JSON.parse(savedReqs));
        this.referralsSignal.set(JSON.parse(savedRefs));
        this.historySignal.set(JSON.parse(savedHist));
        if (savedNotif) this.notificationsSignal.set(JSON.parse(savedNotif));
        return;
      }
    } catch {
      // fallback
    }

    const initialRequests: UrbanRequest[] = [
      {
        id: 'req-101',
        protocol: 'SSA-2026-98214',
        title: 'Alagamento forte na Rua Almirante Barroso',
        description: 'Após as chuvas desta madrugada, bueiros entupiram e a via ficou totalmente intransitável na altura do Rio Vermelho.',
        categoryId: 'cat-alagamento',
        categoryName: 'Alagamento e Drenagem',
        citizenId: 'usr-1',
        citizenName: 'Maria Conceição',
        citizenEmail: 'maria.cidada@salvador.ba.gov.br',
        address: 'Rua Almirante Barroso, 45 - Rio Vermelho',
        neighborhood: 'Rio Vermelho',
        city: 'Salvador',
        coordinates: { lat: -13.0112, lng: -38.4981 },
        photos: ['https://picsum.photos/seed/alagamento1/600/400'],
        currentState: 'EM_ANALISE',
        mainAgencyCode: 'CODESAL',
        collaboratorAgencyCodes: ['SEINFRA', 'LIMPURB'],
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        updatedAt: new Date(Date.now() - 86400000).toISOString(),
        deadlineDate: new Date(Date.now() + 86400000 * 3).toISOString(),
      },
      {
        id: 'req-102',
        protocol: 'SSA-2026-74521',
        title: 'Buraco profundo na Av. ACM em frente ao shopping',
        description: 'Grande buraco na pista sentido Iguatemi causando retenção e risco de danos aos veículos.',
        categoryId: 'cat-buraco',
        categoryName: 'Buraco na Via / Pavimentação',
        citizenId: 'usr-1',
        citizenName: 'Maria Conceição',
        citizenEmail: 'maria.cidada@salvador.ba.gov.br',
        address: 'Av. Antonio Carlos Magalhães, 2500 - Pituba',
        neighborhood: 'Pituba',
        city: 'Salvador',
        coordinates: { lat: -12.9923, lng: -38.4621 },
        photos: ['https://picsum.photos/seed/buraco1/600/400'],
        currentState: 'EM_EXECUCAO',
        mainAgencyCode: 'SEINFRA',
        collaboratorAgencyCodes: ['EMBASA'],
        createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
        updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        deadlineDate: new Date(Date.now() + 86400000 * 1).toISOString(),
      },
    ];

    const initialReferrals: Referral[] = [
      {
        id: 'ref-1',
        requestId: 'req-101',
        senderAgencyCode: 'CODESAL',
        recipientAgencyCode: 'SEINFRA',
        activityDescription: 'Avaliar capacidade de escoamento e desobstrução de boca de lobo.',
        justification: 'Necessário reparo estrutural na tubulação pluvial.',
        responsibleUser: 'Carlos Alberto',
        sentDate: new Date(Date.now() - 86400000 * 1).toISOString(),
        deadlineDate: new Date(Date.now() + 86400000 * 2).toISOString(),
        state: 'EM_ANDAMENTO',
      },
    ];

    const initialHistory: HistoryItem[] = [
      {
        id: 'hist-1',
        requestId: 'req-101',
        timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
        userId: 'usr-1',
        userName: 'Maria Conceição',
        userRole: 'cidadao',
        action: 'Criação da Solicitação',
        description: 'Solicitação registrada com protocolo SSA-2026-98214',
        newState: 'RECEBIDA',
      },
    ];

    const initialNotifications: NotificationItem[] = [
      {
        id: 'notif-1',
        userId: 'usr-1',
        title: 'Solicitação em Análise',
        message: 'Sua solicitação SSA-2026-98214 foi recebida pela CODESAL e está em análise.',
        timestamp: new Date(Date.now() - 86400000 * 1.5).toISOString(),
        read: false,
        requestId: 'req-101',
        type: 'info',
      },
    ];

    this.requestsSignal.set(initialRequests);
    this.referralsSignal.set(initialReferrals);
    this.historySignal.set(initialHistory);
    this.notificationsSignal.set(initialNotifications);
    this.persistAll();
  }

  private persistAll(): void {
    try {
      localStorage.setItem('salvador_requests', JSON.stringify(this.requestsSignal()));
      localStorage.setItem('salvador_referrals', JSON.stringify(this.referralsSignal()));
      localStorage.setItem('salvador_history', JSON.stringify(this.historySignal()));
      localStorage.setItem('salvador_notifications', JSON.stringify(this.notificationsSignal()));
    } catch {
      // storage error
    }
  }

  public createRequest(data: {
    title: string;
    description: string;
    categoryId: string;
    address: string;
    neighborhood: string;
    coordinates: { lat: number; lng: number };
    photos: string[];
    videos?: string[];
  }): UrbanRequest {
    const currentUser = this.authService.currentUser();
    const category = this.categories.find(c => c.id === data.categoryId);
    const categoryName = category ? category.name : 'Outros';
    const mainAgencyCode = category ? category.mainAgencyCode : 'SEINFRA';
    const collaboratorAgencyCodes = category ? category.collaboratorAgencyCodes : [];

    const randomNum = Math.floor(10000 + Math.random() * 90000);
    const protocol = `SSA-2026-${randomNum}`;
    const now = new Date().toISOString();
    const deadlineDays = category ? category.defaultDaysDeadline : 5;
    const deadlineDate = new Date(Date.now() + 86400000 * deadlineDays).toISOString();

    const newReq: UrbanRequest = {
      id: 'req-' + Date.now(),
      protocol,
      title: data.title,
      description: data.description,
      categoryId: data.categoryId,
      categoryName,
      citizenId: currentUser.id,
      citizenName: currentUser.name,
      citizenEmail: currentUser.email,
      address: data.address,
      neighborhood: data.neighborhood,
      city: 'Salvador',
      coordinates: data.coordinates,
      photos: data.photos,
      videos: data.videos,
      currentState: 'RECEBIDA',
      mainAgencyCode,
      collaboratorAgencyCodes,
      createdAt: now,
      updatedAt: now,
      deadlineDate,
    };

    const newHistory: HistoryItem = {
      id: 'hist-' + Date.now(),
      requestId: newReq.id,
      timestamp: now,
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: 'Registro de Ocorrência',
      description: `Ocorrência registrada e protocolada com o número ${protocol}`,
      newState: 'RECEBIDA',
    };

    const newNotif: NotificationItem = {
      id: 'notif-' + Date.now(),
      userId: currentUser.id,
      title: 'Solicitação Registrada',
      message: `Sua solicitação "${data.title}" foi registrada com sucesso. Protocolo: ${protocol}`,
      timestamp: now,
      read: false,
      requestId: newReq.id,
      type: 'success',
    };

    this.requestsSignal.update(reqs => [newReq, ...reqs]);
    this.historySignal.update(h => [newHistory, ...h]);
    this.notificationsSignal.update(n => [newNotif, ...n]);
    this.persistAll();

    return newReq;
  }

  public updateRequestState(
    requestId: string,
    newState: RequestState,
    justification: string,
    evidencePhotos?: string[]
  ): void {
    const currentUser = this.authService.currentUser();
    const now = new Date().toISOString();

    let oldState: RequestState = 'RECEBIDA';

    this.requestsSignal.update(reqs =>
      reqs.map(r => {
        if (r.id === requestId) {
          oldState = r.currentState;
          return {
            ...r,
            currentState: newState,
            updatedAt: now,
            ...(evidencePhotos && evidencePhotos.length > 0 ? { photos: [...r.photos, ...evidencePhotos] } : {})
          };
        }
        return r;
      })
    );

    const req = this.requestsSignal().find(r => r.id === requestId);
    if (!req) return;

    const histItem: HistoryItem = {
      id: 'hist-' + Date.now(),
      requestId,
      timestamp: now,
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: `Mudança de Estado: ${newState}`,
      description: justification || `Estado alterado para ${newState}`,
      previousState: oldState,
      newState,
    };

    const notifItem: NotificationItem = {
      id: 'notif-' + Date.now(),
      userId: req.citizenId,
      title: `Atualização no Protocolo ${req.protocol}`,
      message: `Sua solicitação mudou para o estado: ${this.getStateLabel(newState)}. ${justification}`,
      timestamp: now,
      read: false,
      requestId,
      type: newState === 'RESOLVIDA' ? 'success' : 'info',
    };

    this.historySignal.update(h => [histItem, ...h]);
    this.notificationsSignal.update(n => [notifItem, ...n]);
    this.persistAll();
  }

  public createReferral(
    requestId: string,
    recipientAgencyCode: string,
    activityDescription: string,
    justification: string
  ): void {
    const currentUser = this.authService.currentUser();
    const req = this.requestsSignal().find(r => r.id === requestId);
    if (!req) return;

    const now = new Date().toISOString();
    const newRef: Referral = {
      id: 'ref-' + Date.now(),
      requestId,
      senderAgencyCode: req.mainAgencyCode,
      recipientAgencyCode,
      activityDescription,
      justification,
      responsibleUser: currentUser.name,
      sentDate: now,
      deadlineDate: new Date(Date.now() + 86400000 * 5).toISOString(),
      state: 'PENDENTE',
    };

    if (!req.collaboratorAgencyCodes.includes(recipientAgencyCode)) {
      this.requestsSignal.update(reqs =>
        reqs.map(r => r.id === requestId ? { ...r, collaboratorAgencyCodes: [...r.collaboratorAgencyCodes, recipientAgencyCode] } : r)
      );
    }

    const histItem: HistoryItem = {
      id: 'hist-' + Date.now(),
      requestId,
      timestamp: now,
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: 'Encaminhamento Interinstitucional',
      description: `Encaminhado para o órgão ${recipientAgencyCode}. Atividade: ${activityDescription}. Justificativa: ${justification}`,
    };

    this.referralsSignal.update(refs => [newRef, ...refs]);
    this.historySignal.update(h => [histItem, ...h]);
    this.persistAll();
  }

  public resolveOrContest(requestId: string, confirmed: boolean, comment?: string): void {
    const currentUser = this.authService.currentUser();
    const now = new Date().toISOString();
    const newState: RequestState = confirmed ? 'RESOLVIDA' : 'EM_EXECUCAO';

    this.requestsSignal.update(reqs =>
      reqs.map(r => {
        if (r.id === requestId) {
          return {
            ...r,
            currentState: newState,
            updatedAt: now,
            ...(confirmed && comment ? { satisfactionComment: comment } : {})
          };
        }
        return r;
      })
    );

    const histItem: HistoryItem = {
      id: 'hist-' + Date.now(),
      requestId,
      timestamp: now,
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: confirmed ? 'Confirmação de Resolução pelo Cidadão' : 'Contestação de Resolução',
      description: comment || (confirmed ? 'Cidadão confirmou que o problema foi resolvido.' : 'Cidadão contestou a conclusão e reabriu a demanda.'),
      newState,
    };

    this.historySignal.update(h => [histItem, ...h]);
    this.persistAll();
  }

  public rateRequest(requestId: string, rating: number, comment: string): void {
    const now = new Date().toISOString();
    this.requestsSignal.update(reqs =>
      reqs.map(r => r.id === requestId ? { ...r, satisfactionRating: rating, satisfactionComment: comment, updatedAt: now } : r)
    );
    this.persistAll();
  }

  public markNotificationAsRead(notifId: string): void {
    this.notificationsSignal.update(notifs =>
      notifs.map(n => n.id === notifId ? { ...n, read: true } : n)
    );
    this.persistAll();
  }

  public getStateLabel(state: RequestState): string {
    const labels: Record<RequestState, string> = {
      RECEBIDA: 'Recebida',
      EM_VALIDACAO: 'Em Validação',
      AGUARDANDO_ORGAO: 'Aguardando Órgão',
      EM_ANALISE: 'Em Análise',
      AGUARDANDO_OUTRO_ORGAO: 'Aguardando Outro Órgão',
      EM_EXECUCAO: 'Em Execução',
      AGUARDANDO_VERIFICACAO: 'Aguardando Verificação',
      RESOLVIDA: 'Resolvida',
      NAO_RESOLVIDA: 'Não Resolvida',
      CANCELADA: 'Cancelada',
    };
    return labels[state] || state;
  }

  public getStateColor(state: RequestState): string {
    const colors: Record<RequestState, string> = {
      RECEBIDA: 'bg-blue-100 text-blue-800 border-blue-200',
      EM_VALIDACAO: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      AGUARDANDO_ORGAO: 'bg-amber-100 text-amber-800 border-amber-200',
      EM_ANALISE: 'bg-purple-100 text-purple-800 border-purple-200',
      AGUARDANDO_OUTRO_ORGAO: 'bg-orange-100 text-orange-800 border-orange-200',
      EM_EXECUCAO: 'bg-cyan-100 text-cyan-800 border-cyan-200',
      AGUARDANDO_VERIFICACAO: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      RESOLVIDA: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      NAO_RESOLVIDA: 'bg-rose-100 text-rose-800 border-rose-200',
      CANCELADA: 'bg-slate-100 text-slate-800 border-slate-200',
    };
    return colors[state] || 'bg-slate-100 text-slate-800';
  }
}
