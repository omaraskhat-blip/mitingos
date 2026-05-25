import type { Task, Meeting } from '../types';

const TASKS_KEY = 'mitingos_tasks';
const MEETINGS_KEY = 'mitingos_meetings';

export function getTasks(): Task[] {
  try {
    return JSON.parse(localStorage.getItem(TASKS_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveTask(task: Task): void {
  const tasks = getTasks();
  const idx = tasks.findIndex(t => t.id === task.id);
  if (idx >= 0) tasks[idx] = task;
  else tasks.unshift(task);
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

export function getMeetings(): Meeting[] {
  try {
    return JSON.parse(localStorage.getItem(MEETINGS_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveMeeting(meeting: Meeting): void {
  const meetings = getMeetings();
  const idx = meetings.findIndex(m => m.id === meeting.id);
  if (idx >= 0) meetings[idx] = meeting;
  else meetings.unshift(meeting);
  localStorage.setItem(MEETINGS_KEY, JSON.stringify(meetings));
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export function seedDemoData(): void {
  if (getTasks().length > 0) return;

  const tasks: Task[] = [
    { id: 'demo1', goal: 'Запустить новый онбординг для клиентов', complexity: 'Нет дизайна финального экрана', blockers: 'Дизайнер', urgency: 3, impact: 3, priority: 'critical', owner: 'Алия Сейткали', solution: 'meeting', createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
    { id: 'demo2', goal: 'Обновить документацию API v2', complexity: 'Много изменений после рефакторинга', blockers: 'Разработчик бэкенда', urgency: 2, impact: 2, priority: 'medium', owner: 'Данияр Ахметов', solution: 'async', createdAt: new Date(Date.now() - 86400000 * 3).toISOString() },
    { id: 'demo3', goal: 'Согласовать бюджет Q3 с финансами', complexity: 'Нет финальных цифр от команд', blockers: 'CFO', urgency: 3, impact: 2, priority: 'high', owner: 'Мадина Нурланова', solution: 'meeting', createdAt: new Date(Date.now() - 86400000 * 1).toISOString() },
    { id: 'demo4', goal: 'Исправить баг с авторизацией на iOS', complexity: 'Воспроизводится только на 16.4', blockers: 'iOS разработчик', urgency: 3, impact: 3, priority: 'critical', owner: 'Нурлан Бейсов', solution: 'self', createdAt: new Date(Date.now() - 86400000 * 0.5).toISOString() },
    { id: 'demo5', goal: 'Провести ревью кода нового модуля оплаты', complexity: 'Большой PR, затрагивает 12 файлов', blockers: 'Старший разработчик', urgency: 1, impact: 3, priority: 'high', owner: 'Алия Сейткали', solution: 'async', createdAt: new Date(Date.now() - 86400000 * 4).toISOString() },
    { id: 'demo6', goal: 'Написать пост-мортем по инциденту 12 мая', complexity: 'Нужны данные из нескольких систем', blockers: 'DevOps', urgency: 1, impact: 1, priority: 'low', owner: 'Данияр Ахметов', solution: 'self', createdAt: new Date(Date.now() - 86400000 * 5).toISOString() },
    { id: 'demo7', goal: 'Обновить презентацию для совета директоров', complexity: 'Нет финальных данных за квартал', blockers: 'Финансовый аналитик', urgency: 2, impact: 3, priority: 'high', owner: 'Мадина Нурланова', solution: 'call', createdAt: new Date(Date.now() - 86400000 * 1.5).toISOString() },
    { id: 'demo8', goal: 'Настроить CI/CD для нового сервиса', complexity: 'Конфигурация Kubernetes нестандартная', blockers: 'DevOps', urgency: 1, impact: 2, priority: 'medium', owner: 'Нурлан Бейсов', solution: 'self', createdAt: new Date(Date.now() - 86400000 * 6).toISOString() },
  ];

  const meetings: Meeting[] = [
    { id: 'meet1', type: 'decision', goal: 'Выбрать технологический стек для нового мобильного приложения', format: 'online', duration: 55, participants: [{ name: 'Алия', role: 'decision_maker' }, { name: 'Данияр', role: 'expert' }, { name: 'Нурлан', role: 'expert' }], agenda: '1. Обзор вариантов\n2. Оценка рисков\n3. Голосование', createdAt: new Date(Date.now() - 86400000 * 3).toISOString() },
    { id: 'meet2', type: 'sync', goal: 'Статус задач за неделю', format: 'online', duration: 25, participants: [{ name: 'Алия', role: 'facilitator' }, { name: 'Данияр', role: 'participant' }, { name: 'Мадина', role: 'participant' }, { name: 'Нурлан', role: 'participant' }], agenda: 'Каждый: 1 сделано, 1 блокер', createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
    { id: 'meet3', type: 'planning', goal: 'Спланировать спринт 23', format: 'online', duration: 85, participants: [{ name: 'Алия', role: 'facilitator' }, { name: 'Данияр', role: 'participant' }, { name: 'Мадина', role: 'participant' }, { name: 'Нурлан', role: 'participant' }, { name: 'Айгерим', role: 'participant' }], agenda: 'Приоритеты, декомпозиция, оценка', createdAt: new Date(Date.now() - 86400000 * 1).toISOString() },
    { id: 'meet4', type: 'info', goal: 'Команда должна знать и понимать новую политику безопасности', format: 'hybrid', duration: 30, participants: [{ name: 'Мадина', role: 'presenter' }, { name: 'Вся команда', role: 'participant' }], agenda: 'Обзор политики, Q&A', createdAt: new Date(Date.now() - 86400000 * 4).toISOString() },
    { id: 'meet5', type: 'retro', goal: 'Понять, что мешало команде в Q2 и зафиксировать улучшения', format: 'online', duration: 60, participants: [{ name: 'Алия', role: 'facilitator' }, { name: 'Данияр', role: 'participant' }, { name: 'Мадина', role: 'participant' }], agenda: 'Start/Stop/Continue', createdAt: new Date(Date.now() - 86400000 * 7).toISOString() },
    { id: 'meet6', type: 'problem', goal: 'Устранить блокер в интеграции с платёжной системой', format: 'online', duration: 40, participants: [{ name: 'Нурлан', role: 'expert' }, { name: 'Данияр', role: 'expert' }, { name: 'Алия', role: 'decision_maker' }], agenda: 'Диагностика, решение, план', createdAt: new Date(Date.now() - 86400000 * 5).toISOString() },
  ];

  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  localStorage.setItem(MEETINGS_KEY, JSON.stringify(meetings));
}
