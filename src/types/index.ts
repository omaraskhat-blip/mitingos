export type MeetingType =
  | 'decision'
  | 'planning'
  | 'problem'
  | 'sync'
  | 'brainstorm'
  | 'retro'
  | 'info'
  | 'motivation';

export type TaskSolution = 'self' | 'async' | 'call' | 'meeting';

export type Priority = 'critical' | 'high' | 'medium' | 'low';

export type ParticipantRole =
  | 'decision_maker'
  | 'expert'
  | 'facilitator'
  | 'info_only'
  | 'presenter'
  | 'speaker'
  | 'participant';

export interface Task {
  id: string;
  goal: string;
  complexity: string;
  blockers: string;
  urgency: 1 | 2 | 3;
  impact: 1 | 2 | 3;
  priority: Priority;
  owner: string;
  solution: TaskSolution;
  createdAt: string;
}

export interface Participant {
  name: string;
  role: ParticipantRole;
}

export interface Meeting {
  id: string;
  type: MeetingType;
  goal: string;
  motivationalOutcome?: string;
  format: 'online' | 'offline' | 'hybrid';
  duration: number;
  participants: Participant[];
  agenda: string;
  anchor?: string;
  createdAt: string;
  fromTaskId?: string;
}

export interface MeetingTypeMeta {
  id: MeetingType;
  label: string;
  description: string;
  maxDuration: number;
  maxParticipants: number;
  color: string;
  icon: string;
}

export const MEETING_TYPES: MeetingTypeMeta[] = [
  { id: 'decision', label: 'Принятие решения', description: 'Выбрать и зафиксировать решение', maxDuration: 60, maxParticipants: 6, color: 'blue', icon: '⚡' },
  { id: 'planning', label: 'Планирование', description: 'Согласовать план на период', maxDuration: 90, maxParticipants: 8, color: 'purple', icon: '📅' },
  { id: 'problem', label: 'Решение проблемы', description: 'Разобрать блокер', maxDuration: 45, maxParticipants: 5, color: 'red', icon: '🔧' },
  { id: 'sync', label: 'Синхронизация', description: 'Статус и обмен информацией', maxDuration: 30, maxParticipants: 10, color: 'teal', icon: '🔄' },
  { id: 'brainstorm', label: 'Мозговой штурм', description: 'Генерация идей', maxDuration: 60, maxParticipants: 8, color: 'yellow', icon: '💡' },
  { id: 'retro', label: 'Ретроспектива', description: 'Анализ периода', maxDuration: 60, maxParticipants: 10, color: 'green', icon: '🔍' },
  { id: 'info', label: 'Информационная', description: 'Донести до команды', maxDuration: 30, maxParticipants: 50, color: 'slate', icon: '📢' },
  { id: 'motivation', label: 'Мотивационная', description: 'Вдохновить команду', maxDuration: 60, maxParticipants: 999, color: 'orange', icon: '🚀' },
];

export const ROLE_LABELS: Record<ParticipantRole, string> = {
  decision_maker: 'Принимает решение',
  expert: 'Эксперт / советник',
  facilitator: 'Ведущий / фасилитатор',
  info_only: 'Только для информации',
  presenter: 'Докладчик',
  speaker: 'Спикер / лидер',
  participant: 'Участник',
};
