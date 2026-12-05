export type UserRole = 'cidadao' | 'atendente' | 'gestor' | 'admin';

export type RequestState =
  | 'RECEBIDA'
  | 'EM_VALIDACAO'
  | 'AGUARDANDO_ORGAO'
  | 'EM_ANALISE'
  | 'AGUARDANDO_OUTRO_ORGAO'
  | 'EM_EXECUCAO'
  | 'AGUARDANDO_VERIFICACAO'
  | 'RESOLVIDA'
  | 'NAO_RESOLVIDA'
  | 'CANCELADA';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  agencyId?: string; // ID do órgão se for atendente ou gestor
  phone?: string;
  avatar?: string;
}

export interface Agency {
  id: string;
  code: string;
  name: string;
  shortName: string;
  description: string;
  icon: string;
  color: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  mainAgencyCode: string;
  collaboratorAgencyCodes: string[];
  defaultDaysDeadline: number;
  icon: string;
}

export interface HistoryItem {
  id: string;
  requestId: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  description: string;
  previousState?: RequestState;
  newState?: RequestState;
}

export interface Referral {
  id: string;
  requestId: string;
  senderAgencyCode: string;
  recipientAgencyCode: string;
  activityDescription: string;
  justification: string;
  responsibleUser: string;
  sentDate: string;
  deadlineDate: string;
  state: 'PENDENTE' | 'EM_ANDAMENTO' | 'CONCLUIDO' | 'RECUSADO';
  responseDate?: string;
  evidenceNotes?: string;
  evidencePhotos?: string[];
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  requestId?: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export interface UrbanRequest {
  id: string;
  protocol: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  citizenId: string;
  citizenName: string;
  citizenEmail: string;
  address: string;
  neighborhood: string;
  city: string; // "Salvador"
  coordinates: { lat: number; lng: number };
  photos: string[];
  videos?: string[];
  currentState: RequestState;
  mainAgencyCode: string;
  collaboratorAgencyCodes: string[];
  createdAt: string;
  updatedAt: string;
  deadlineDate: string;
  satisfactionRating?: number;
  satisfactionComment?: string;
  rejectionReason?: string;
}

export interface SLAConfig {
  confirmationDays: number; // e.g. 1
  firstAnalysisDays: number; // e.g. 3
  warningDays: number; // e.g. 5
  escalationDays: number; // e.g. 10
  extendedAlertDays: number; // e.g. 15
}
