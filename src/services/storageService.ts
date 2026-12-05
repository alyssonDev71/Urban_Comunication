import {
  User,
  Organization,
  Category,
  UrbanRequest,
  HistoryItem,
  Forwarding,
  AppNotification,
  RequestStatus,
  Priority
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_ORGANIZATIONS,
  INITIAL_CATEGORIES,
  INITIAL_REQUESTS,
  INITIAL_HISTORY,
  INITIAL_FORWARDINGS,
  INITIAL_NOTIFICATIONS
} from '../data/mockData';

const STORAGE_KEYS = {
  CURRENT_USER: 'ssa_current_user',
  USERS: 'ssa_users',
  ORGANIZATIONS: 'ssa_organizations',
  CATEGORIES: 'ssa_categories',
  REQUESTS: 'ssa_requests',
  HISTORY: 'ssa_history',
  FORWARDINGS: 'ssa_forwardings',
  NOTIFICATIONS: 'ssa_notifications',
};

export const StorageService = {
  initStorage() {
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.ORGANIZATIONS)) {
      localStorage.setItem(STORAGE_KEYS.ORGANIZATIONS, JSON.stringify(INITIAL_ORGANIZATIONS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(INITIAL_CATEGORIES));
    }
    if (!localStorage.getItem(STORAGE_KEYS.REQUESTS)) {
      localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(INITIAL_REQUESTS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.HISTORY)) {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(INITIAL_HISTORY));
    }
    if (!localStorage.getItem(STORAGE_KEYS.FORWARDINGS)) {
      localStorage.setItem(STORAGE_KEYS.FORWARDINGS, JSON.stringify(INITIAL_FORWARDINGS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CURRENT_USER)) {
      // Padrão inicial: Cidadão Maria
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(INITIAL_USERS[0]));
    }
  },

  getCurrentUser(): User | null {
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
  },

  setCurrentUser(user: User | null) {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  getUsers(): User[] {
    const data = localStorage.getItem(STORAGE_KEYS.USERS);
    return data ? JSON.parse(data) : INITIAL_USERS;
  },

  addUser(user: User) {
    const users = this.getUsers();
    users.push(user);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },

  getOrganizations(): Organization[] {
    const data = localStorage.getItem(STORAGE_KEYS.ORGANIZATIONS);
    return data ? JSON.parse(data) : INITIAL_ORGANIZATIONS;
  },

  getCategories(): Category[] {
    const data = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    return data ? JSON.parse(data) : INITIAL_CATEGORIES;
  },

  getRequests(): UrbanRequest[] {
    const data = localStorage.getItem(STORAGE_KEYS.REQUESTS);
    return data ? JSON.parse(data) : INITIAL_REQUESTS;
  },

  saveRequests(requests: UrbanRequest[]) {
    localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(requests));
  },

  getRequestById(id: string): UrbanRequest | undefined {
    return this.getRequests().find((r) => r.id === id);
  },

  createRequest(data: {
    title: string;
    description: string;
    categoryId: string;
    address: string;
    neighborhood: string;
    lat?: number;
    lng?: number;
    images: string[];
    priority: Priority;
    citizen: User;
  }): UrbanRequest {
    const requests = this.getRequests();
    const categories = this.getCategories();
    const cat = categories.find((c) => c.id === data.categoryId);
    const mainOrgId = cat ? cat.defaultOrgId : 'org-seinfra';

    const count = requests.length + 1;
    const protocol = `SSA-2026-${String(count).padStart(4, '0')}`;
    const now = new Date().toISOString();

    const dueDateObj = new Date();
    dueDateObj.setDate(dueDateObj.getDate() + (cat?.defaultDeadlineDays || 5));

    const newReq: UrbanRequest = {
      id: `req-${Date.now()}`,
      protocol,
      title: data.title,
      description: data.description,
      categoryId: data.categoryId,
      citizenId: data.citizen.id,
      citizenName: data.citizen.name,
      citizenPhone: data.citizen.phone,
      address: data.address,
      neighborhood: data.neighborhood,
      lat: data.lat,
      lng: data.lng,
      images: data.images,
      status: 'RECEBIDA',
      priority: data.priority,
      mainOrgId,
      collaboratorOrgIds: [],
      createdAt: now,
      updatedAt: now,
      dueDate: dueDateObj.toISOString(),
    };

    requests.unshift(newReq);
    this.saveRequests(requests);

    // Adicionar Histórico
    this.addHistory({
      requestId: newReq.id,
      userId: data.citizen.id,
      userName: data.citizen.name,
      userRole: data.citizen.role,
      action: 'Registro de Solicitação',
      description: `Solicitação registrada e protocolada sob o número ${protocol}.`,
      toStatus: 'RECEBIDA',
    });

    // Adicionar Notificação para o Cidadão
    this.addNotification({
      userId: data.citizen.id,
      title: 'Protocolo Gerado com Sucesso',
      message: `Sua solicitação "${data.title}" foi registrada. Protocolo: ${protocol}.`,
      requestId: newReq.id,
      type: 'success',
    });

    return newReq;
  },

  updateRequestStatus(requestId: string, newStatus: RequestStatus, user: User, comment: string) {
    const requests = this.getRequests();
    const req = requests.find((r) => r.id === requestId);
    if (!req) return;

    const oldStatus = req.status;
    req.status = newStatus;
    req.updatedAt = new Date().toISOString();
    this.saveRequests(requests);

    this.addHistory({
      requestId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: `Alteração de Estado: ${newStatus}`,
      description: comment || `Estado alterado de ${oldStatus} para ${newStatus}.`,
      fromStatus: oldStatus,
      toStatus: newStatus,
    });

    // Notificar Cidadão
    let notifMsg = `Sua solicitação ${req.protocol} mudou para o estado: ${newStatus}.`;
    if (newStatus === 'RESOLVIDA') {
      notifMsg = `Sua solicitação ${req.protocol} foi marcada como RESOLVIDA pelo órgão responsável. Por favor, confirme a resolução.`;
    }
    this.addNotification({
      userId: req.citizenId,
      title: 'Atualização no Protocolo ' + req.protocol,
      message: notifMsg,
      requestId: req.id,
      type: newStatus === 'RESOLVIDA' ? 'success' : 'info',
    });
  },

  addHistory(itemOmitId: Omit<HistoryItem, 'id' | 'timestamp'>) {
    const history = this.getHistory();
    const newItem: HistoryItem = {
      ...itemOmitId,
      id: `hist-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
    };
    history.unshift(newItem);
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  },

  getHistoryForRequest(requestId: string): HistoryItem[] {
    const history = this.getHistory();
    return history.filter((h) => h.requestId === requestId);
  },

  getHistory(): HistoryItem[] {
    const data = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return data ? JSON.parse(data) : INITIAL_HISTORY;
  },

  getForwardingsForRequest(requestId: string): Forwarding[] {
    const fwd = this.getForwardings();
    return fwd.filter((f) => f.requestId === requestId);
  },

  getForwardings(): Forwarding[] {
    const data = localStorage.getItem(STORAGE_KEYS.FORWARDINGS);
    return data ? JSON.parse(data) : INITIAL_FORWARDINGS;
  },

  createForwarding(data: {
    requestId: string;
    senderOrgId: string;
    recipientOrgId: string;
    activityDescription: string;
    justification: string;
    user: User;
    dueDateDays?: number;
  }): Forwarding {
    const forwardings = this.getForwardings();
    const requests = this.getRequests();
    const req = requests.find((r) => r.id === data.requestId);

    const dueDateObj = new Date();
    dueDateObj.setDate(dueDateObj.getDate() + (data.dueDateDays || 5));

    const newFwd: Forwarding = {
      id: `fwd-${Date.now()}`,
      requestId: data.requestId,
      senderOrgId: data.senderOrgId,
      recipientOrgId: data.recipientOrgId,
      activityDescription: data.activityDescription,
      justification: data.justification,
      sentAt: new Date().toISOString(),
      dueDate: dueDateObj.toISOString(),
      status: 'PENDENTE',
    };

    forwardings.push(newFwd);
    localStorage.setItem(STORAGE_KEYS.FORWARDINGS, JSON.stringify(forwardings));

    if (req && !req.collaboratorOrgIds.includes(data.recipientOrgId) && req.mainOrgId !== data.recipientOrgId) {
      req.collaboratorOrgIds.push(data.recipientOrgId);
      req.status = 'AGUARDANDO_OUTRO_ORGAO';
      this.saveRequests(requests);
    }

    this.addHistory({
      requestId: data.requestId,
      userId: data.user.id,
      userName: data.user.name,
      userRole: data.user.role,
      action: 'Encaminhamento a Órgão Colaborador',
      description: `Encaminhado para o órgão ${data.recipientOrgId}. Atividade: ${data.activityDescription}. Justificativa: ${data.justification}`,
    });

    return newFwd;
  },

  getNotifications(userId: string): AppNotification[] {
    const data = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    const notifs: AppNotification[] = data ? JSON.parse(data) : INITIAL_NOTIFICATIONS;
    return notifs.filter((n) => n.userId === userId);
  },

  addNotification(data: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) {
    const dataList = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    const notifs: AppNotification[] = dataList ? JSON.parse(dataList) : INITIAL_NOTIFICATIONS;
    const newNotif: AppNotification = {
      ...data,
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      read: false,
    };
    notifs.unshift(newNotif);
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifs));
  },

  markNotificationAsRead(notifId: string) {
    const dataList = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    if (!dataList) return;
    const notifs: AppNotification[] = JSON.parse(dataList);
    const target = notifs.find((n) => n.id === notifId);
    if (target) {
      target.read = true;
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifs));
    }
  },

  confirmResolution(requestId: string, rating: number, comment: string, user: User) {
    const requests = this.getRequests();
    const req = requests.find((r) => r.id === requestId);
    if (!req) return;

    req.status = 'RESOLVIDA';
    req.satisfactionRating = rating;
    req.satisfactionComment = comment;
    req.updatedAt = new Date().toISOString();
    this.saveRequests(requests);

    this.addHistory({
      requestId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'Confirmação de Resolução pelo Cidadão',
      description: `Cidadão confirmou a resolução da ocorrência com nota ${rating}/5. Comentário: "${comment}"`,
      toStatus: 'RESOLVIDA',
    });
  },

  contestResolution(requestId: string, reason: string, user: User) {
    const requests = this.getRequests();
    const req = requests.find((r) => r.id === requestId);
    if (!req) return;

    req.status = 'EM_ANALISE';
    req.contestReason = reason;
    req.updatedAt = new Date().toISOString();
    this.saveRequests(requests);

    this.addHistory({
      requestId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'Contestação da Resolução',
      description: `Cidadão contestou a conclusão informada. Motivo: "${reason}". Solicitação reaberta em análise.`,
      toStatus: 'EM_ANALISE',
    });
  }
};
