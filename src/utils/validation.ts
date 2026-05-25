const PROCESS_VERBS = ['обсудить', 'обсудим', 'обсуждение', 'поговорить', 'поговорим', 'встретиться', 'собраться', 'созвониться', 'созвон', 'поделиться'];
const COLLECTIVE_OWNERS = ['команда', 'все', 'всем', 'отдел', 'группа', 'сотрудники'];

export interface ValidationResult {
  valid: boolean;
  error?: string;
  warning?: string;
}

export function validateGoal(value: string): ValidationResult {
  if (!value.trim()) return { valid: false };
  if (value.trim().length < 15) return { valid: false, error: 'Слишком коротко. Добавьте: что именно, с кем, к какому сроку.' };
  const lower = value.toLowerCase();
  const found = PROCESS_VERBS.find(v => lower.includes(v));
  if (found) return { valid: false, error: `«${found}» — процесс, не результат. Перепишите через итог: что изменится, когда задача будет решена?` };
  return { valid: true };
}

export function validateOwner(value: string): ValidationResult {
  if (!value.trim()) return { valid: false };
  const lower = value.toLowerCase();
  const found = COLLECTIVE_OWNERS.find(w => lower.includes(w));
  if (found) return { valid: false, error: `«${value}» — не владелец. Назовите одного конкретного человека.` };
  if (value.trim().split(' ').length < 2) return { valid: false, warning: 'Укажите имя и фамилию, чтобы не было путаницы.' };
  return { valid: true };
}

export function validateMeetingGoal(value: string, type: string): ValidationResult {
  if (!value.trim()) return { valid: false };
  if (value.trim().length < 20) return { valid: false, error: 'Слишком коротко. Цель должна быть конкретной.' };
  if (type === 'info') {
    const lower = value.toLowerCase();
    if (PROCESS_VERBS.some(v => lower.includes(v))) {
      return { valid: false, error: 'Для информационной встречи: сформулируйте как тезис — что люди должны знать и понять после.' };
    }
  }
  return { valid: true };
}

export function validateDuration(minutes: number, maxMinutes: number): ValidationResult {
  if (!minutes) return { valid: false };
  if (minutes > maxMinutes) return { valid: false, error: `Для этого типа рекомендуется не более ${maxMinutes} минут.` };
  if (minutes < 15) return { valid: false, error: 'Минимальная длительность — 15 минут.' };
  return { valid: true };
}
