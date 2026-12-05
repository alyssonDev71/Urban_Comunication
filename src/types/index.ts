export type UserRole = 'cidadao' | 'atendente' | 'gestor' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  orgId?: string; // ID do órgão ao qual o atendente/gestor pertence
  cpf?: string;
  phone?: string;
  avatar?: string;
}

export interface Organization {
  id: string;
  code: string; // Ex: CODESAL, SEINFRA, EMBASA, COELBA, LIMPURB, SUCOM
  name: string;
  description: string;
  type: 'municipal' | 'estadual' | 'concessionaria';
  icon?: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  defaultOrgId: string; // Órgão principal responsável
  defaultDeadlineDays: number; // Prazo padrão em dias úteis
}

export type RequestStatus =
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

export type Priority = 'BAIXA' | 'MEDIA' | 'ALTA' | 'EMERGENCIA';

export interface HistoryItem {
  id: string;
  requestId: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  description: string;
  fromStatus?: RequestStatus;
  toStatus?: RequestStatus;
}

export interface Forwarding {
  id: string;
  requestId: string;
  senderOrgId: string;
  recipientOrgId: string;
  activityDescription: string;
  justification: string;
  assignedUserId?: string;
  sentAt: string;
  dueDate: string;
  status: 'PENDENTE' | 'EM_ANDAMENTO' | 'CONCLUIDO' | 'RECUSADO';
  responseDate?: string;
  evidences?: string[];
  observations?: string;
}

export interface UrbanRequest {
  id: string;
  protocol: string;
  title: string;
  description: string;
  categoryId: string;
  citizenId: string;
  citizenName: string;
  citizenPhone?: string;
  address: string;
  neighborhood: string; // Ex: Pituba, Barra, Cajazeiras, Rio Vermelho
  lat?: number;
  lng?: number;
  images: string[];
  videos?: string[];
  status: RequestStatus;
  priority: Priority;
  mainOrgId: string; // Órgão principal
  collaboratorOrgIds: string[]; // Órgãos colaboradores
  createdAt: string;
  updatedAt: string;
  dueDate: string; // Prazo limite principal
  assignedAttendantId?: string;
  satisfactionRating?: number; // 1 a 5
  satisfactionComment?: string;
  contestReason?: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  requestId?: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export interface DeadlineConfig {
  id: string;
  warningDays: number; // 5 dias
  supervisorEscalationDays: number; // 10 dias
  managerAlertDays: number; // 15 dias
  autoConfirmationDays: number; // dias para encerramento administrativo
}
