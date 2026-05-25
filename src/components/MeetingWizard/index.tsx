import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, X, Plus, Trash2, AlertCircle } from 'lucide-react';
import clsx from 'clsx';
import type { Meeting, MeetingType, Participant, ParticipantRole } from '../../types';
import { MEETING_TYPES, ROLE_LABELS } from '../../types';
import { validateMeetingGoal, validateDuration } from '../../utils/validation';
import { saveMeeting, generateId } from '../../utils/storage';

interface Props {
  onClose: () => void;
  onComplete: (meeting: Meeting) => void;
  fromTaskId?: string;
  initialGoal?: string;
}

const COLOR_MAP: Record<string, string> = {
  blue: 'bg-blue-50 border-blue-200 text-blue-700',
  purple: 'bg-purple-50 border-purple-200 text-purple-700',
  red: 'bg-red-50 border-red-200 text-red-700',
  teal: 'bg-teal-50 border-teal-200 text-teal-700',
  yellow: 'bg-yellow-50 border-yellow-200 text-yellow-700',
  green: 'bg-green-50 border-green-200 text-green-700',
  slate: 'bg-slate-50 border-slate-200 text-slate-700',
  orange: 'bg-orange-50 border-orange-200 text-orange-700',
};

const MOTIVATIONAL_OUTCOMES = [
  'Прилив энергии и желание действовать',
  'Ясность: куда и зачем мы идём',
  'Гордость за команду и результаты',
  'Доверие к руководству и стратегии',
];

const AVAILABLE_ROLES: Record<MeetingType, ParticipantRole[]> = {
  decision: ['decision_maker', 'expert', 'facilitator', 'info_only'],
  planning: ['decision_maker', 'expert', 'facilitator', 'participant', 'info_only'],
  problem: ['decision_maker', 'expert', 'facilitator'],
  sync: ['facilitator', 'participant', 'info_only'],
  brainstorm: ['facilitator', 'expert', 'participant'],
  retro: ['facilitator', 'participant'],
  info: ['presenter', 'facilitator', 'participant'],
  motivation: ['speaker', 'facilitator', 'participant'],
};

const STEPS_FOR_TYPE = (type: MeetingType) => type === 'info' || type === 'motivation'
  ? ['Тип', 'Цель', 'Участники', 'Детали', 'Итог']
  : ['Тип', 'Цель', 'Участники', 'Детали', 'Итог'];

export default function MeetingWizard({ onClose, onComplete, fromTaskId, initialGoal }: Props) {
  const [step, setStep] = useState(0);
  const [type, setType] = useState<MeetingType | null>(null);
  const [goal, setGoal] = useState(initialGoal || '');
  const [motivationalOutcome, setMotivationalOutcome] = useState('');
  const [anchor, setAnchor] = useState('');
  const [infoJustification, setInfoJustification] = useState('');
  const [format, setFormat] = useState<'online' | 'offline' | 'hybrid'>('online');
  const [duration, setDuration] = useState('');
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<ParticipantRole>('participant');
  const [agenda, setAgenda] = useState('');
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const meta = type ? MEETING_TYPES.find(m => m.id === type)! : null;
  const goalValidation = type ? validateMeetingGoal(goal, type) : { valid: false };
  const durationValidation = meta && duration ? validateDuration(parseInt(duration), meta.maxDuration) : { valid: false };

  const decisionMakers = participants.filter(p => p.role === 'decision_maker');
  const infoOnlyParticipants = participants.filter(p => p.role === 'info_only');

  function canProceed(): boolean {
    if (step === 0) return type !== null;
    if (step === 1) {
      if (!goalValidation.valid) return false;
      if (type === 'info' && !infoJustification.trim()) return false;
      if (type === 'motivation' && !motivationalOutcome) return false;
      return true;
    }
    if (step === 2) return participants.length > 0;
    if (step === 3) return durationValidation.valid && agenda.trim().length > 5;
    return true;
  }

  function addParticipant() {
    if (!newName.trim()) return;
    setParticipants(ps => [...ps, { name: newName.trim(), role: newRole }]);
    setNewName('');
  }

  function removeParticipant(i: number) {
    setParticipants(ps => ps.filter((_, idx) => idx !== i));
  }

  function next() {
    const ok = canProceed();
    if (!ok) { setTouched(t => ({ ...t, [step]: true })); return; }
    if (step < 4) setStep(s => s + 1);
    else finish();
  }

  function finish() {
    const meeting: Meeting = {
      id: generateId(),
      type: type!,
      goal,
      motivationalOutcome: motivationalOutcome || undefined,
      format,
      duration: parseInt(duration),
      participants,
      agenda,
      anchor: anchor || undefined,
      createdAt: new Date().toISOString(),
      fromTaskId,
    };
    saveMeeting(meeting);
    onComplete(meeting);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="card w-full max-w-xl max-h-[92vh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Конструктор встречи</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Шаг {step + 1} из 5 — {type ? STEPS_FOR_TYPE(type)[step] : STEPS_FOR_TYPE('decision')[step]}
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Progress */}
        <div className="flex gap-1 px-5 pt-4">
          {[0,1,2,3,4].map(i => (
            <div key={i} className={clsx('h-1 flex-1 rounded-full transition-colors', i <= step ? 'bg-blue-500' : 'bg-slate-100')} />
          ))}
        </div>

        {/* Content */}
        <div className="p-5 flex-1">
          {/* Step 0: Type */}
          {step === 0 && (
            <div className="space-y-2">
              <p className="text-sm text-slate-600 mb-4">Выберите тип встречи. Каждый тип имеет свои лимиты времени, участников и правила.</p>
              {MEETING_TYPES.map(m => (
                <button
                  key={m.id}
                  onClick={() => setType(m.id)}
                  className={clsx(
                    'w-full flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-all',
                    type === m.id ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-slate-300'
                  )}
                >
                  <span className="text-xl shrink-0">{m.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className={clsx('font-medium text-sm', type === m.id ? 'text-blue-700' : 'text-slate-800')}>{m.label}</p>
                      <span className="text-xs text-slate-400">до {m.maxDuration} мин · до {m.maxParticipants > 50 ? '∞' : m.maxParticipants} чел.</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{m.description}</p>
                  </div>
                  {type === m.id && <CheckCircle2 size={18} className="text-blue-500 shrink-0" />}
                </button>
              ))}
            </div>
          )}

          {/* Step 1: Goal */}
          {step === 1 && meta && (
            <div className="space-y-4">
              <div className={clsx('rounded-xl border p-3.5 text-sm', COLOR_MAP[meta.color])}>
                <p className="font-medium">{meta.icon} {meta.label}</p>
                <p className="text-xs mt-1 opacity-80">До {meta.maxDuration} мин · До {meta.maxParticipants > 50 ? '∞' : meta.maxParticipants} участников</p>
              </div>

              {type === 'info' && (
                <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-sm text-amber-800">
                  <p className="font-medium mb-1">Стоп! Обязательный вопрос:</p>
                  <p>Почему это <strong>нельзя донести письмом или записью?</strong></p>
                </div>
              )}

              {type === 'motivation' && (
                <div className="bg-orange-50 border border-orange-100 rounded-xl p-4 text-sm text-orange-800">
                  Цель мотивационной встречи — желаемое состояние участников, а не задачи.
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  {type === 'info' ? 'Что команда должна знать и понять после?' :
                   type === 'motivation' ? 'Какой конкретный повод для встречи?' :
                   'Цель встречи'}
                </label>
                <textarea
                  rows={3}
                  placeholder={
                    type === 'info' ? 'Тезис: команда должна знать и понимать...' :
                    type === 'motivation' ? 'Конкретный повод: результат, достижение, запуск...' :
                    'Сформулируйте конкретный измеримый результат встречи'
                  }
                  value={goal}
                  onChange={e => setGoal(e.target.value)}
                  onBlur={() => setTouched(t => ({ ...t, goal: true }))}
                  className={clsx('input-field resize-none', touched.goal && !goalValidation.valid && goalValidation.error ? 'input-error' : goal && goalValidation.valid ? 'input-success' : '')}
                />
                {touched.goal && goalValidation.error && (
                  <p className="mt-2 text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{goalValidation.error}</p>
                )}
              </div>

              {type === 'info' && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Почему нельзя письмом?</label>
                  <input
                    type="text"
                    placeholder="Причина, по которой нужна личная встреча"
                    value={infoJustification}
                    onChange={e => setInfoJustification(e.target.value)}
                    className={clsx('input-field', touched[1] && !infoJustification.trim() ? 'input-error' : '')}
                  />
                  {touched[1] && !infoJustification.trim() && (
                    <p className="mt-2 text-xs text-red-600">Если ответа нет — рассмотрите рассылку вместо встречи.</p>
                  )}
                </div>
              )}

              {type === 'motivation' && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Желаемое состояние участников</label>
                  <div className="space-y-2">
                    {MOTIVATIONAL_OUTCOMES.map(outcome => (
                      <button
                        key={outcome}
                        onClick={() => setMotivationalOutcome(outcome)}
                        className={clsx(
                          'w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left text-sm transition-all',
                          motivationalOutcome === outcome ? 'border-orange-400 bg-orange-50 text-orange-700' : 'border-slate-200 hover:border-slate-300'
                        )}
                      >
                        <div className={clsx('w-4 h-4 rounded-full border-2 shrink-0', motivationalOutcome === outcome ? 'border-orange-400 bg-orange-400' : 'border-slate-300')} />
                        {outcome}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 2: Participants */}
          {step === 2 && meta && (
            <div className="space-y-4">
              {decisionMakers.length > 2 && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-100 rounded-xl p-3 text-sm text-red-700">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <p>Чем больше «главных», тем меньше ответственности. Рекомендуется 1 принимающий решение.</p>
                </div>
              )}
              {infoOnlyParticipants.length > 0 && (
                <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-xl p-3 text-sm text-amber-700">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <p>Участники «только для информации» — отправьте им протокол после. Не тратьте их время.</p>
                </div>
              )}
              {participants.length >= meta.maxParticipants && meta.maxParticipants < 50 && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-100 rounded-xl p-3 text-sm text-red-700">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <p>Слишком много участников. Для «{meta.label}» рекомендуется не более {meta.maxParticipants} человек.</p>
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Имя участника"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addParticipant()}
                  className="input-field flex-1"
                />
                <select
                  value={newRole}
                  onChange={e => setNewRole(e.target.value as ParticipantRole)}
                  className="input-field w-auto min-w-0 text-xs"
                >
                  {AVAILABLE_ROLES[type!].map(r => (
                    <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                  ))}
                </select>
                <button onClick={addParticipant} className="btn-primary px-3 shrink-0">
                  <Plus size={16} />
                </button>
              </div>

              {participants.length === 0 && (
                <p className="text-sm text-slate-400 text-center py-6">Добавьте участников встречи</p>
              )}
              <div className="space-y-2">
                {participants.map((p, i) => (
                  <div key={i} className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2.5">
                    <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-600 text-xs font-semibold flex items-center justify-center shrink-0">
                      {p.name[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{p.name}</p>
                      <p className="text-xs text-slate-500">{ROLE_LABELS[p.role]}</p>
                    </div>
                    <button onClick={() => removeParticipant(i)} className="p-1 text-slate-400 hover:text-red-500 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Details */}
          {step === 3 && meta && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Длительность (мин)</label>
                  <input
                    type="number"
                    min={15}
                    max={meta.maxDuration + 30}
                    placeholder={`Макс. ${meta.maxDuration}`}
                    value={duration}
                    onChange={e => setDuration(e.target.value)}
                    className={clsx('input-field', touched[3] && !durationValidation.valid ? 'input-error' : duration && durationValidation.valid ? 'input-success' : '')}
                  />
                  {duration && !durationValidation.valid && durationValidation.error && (
                    <p className="mt-1 text-xs text-red-600">{durationValidation.error}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Формат</label>
                  <select
                    value={format}
                    onChange={e => setFormat(e.target.value as typeof format)}
                    className="input-field"
                  >
                    <option value="online">Онлайн</option>
                    <option value="offline">Офлайн</option>
                    <option value="hybrid">Гибрид</option>
                  </select>
                </div>
              </div>
              {format === 'hybrid' && (
                <div className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-xl p-3 text-sm text-amber-700">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <p>Гибридные встречи сложнее. Убедитесь в равном голосе для всех участников.</p>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Повестка</label>
                <textarea
                  rows={4}
                  placeholder="Перечислите пункты повестки в порядке важности"
                  value={agenda}
                  onChange={e => setAgenda(e.target.value)}
                  className={clsx('input-field resize-none', touched[3] && agenda.trim().length < 5 ? 'input-error' : '')}
                />
              </div>
              {type === 'motivation' && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">«Якорь» в финале</label>
                  <input
                    type="text"
                    placeholder="Физическое действие или символ, который люди уносят с собой"
                    value={anchor}
                    onChange={e => setAnchor(e.target.value)}
                    className="input-field"
                  />
                  <p className="mt-1 text-xs text-slate-500">Пример: общее фото, рукопожатие, карточка с целью</p>
                </div>
              )}
            </div>
          )}

          {/* Step 4: Summary */}
          {step === 4 && meta && (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-100 rounded-xl p-4 text-sm text-green-700">
                <p className="font-medium mb-1">✅ Встреча готова к проведению</p>
                <p className="text-xs">Ниже — карточка для рассылки участникам.</p>
              </div>

              <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{meta.icon}</span>
                  <div>
                    <p className="font-semibold text-slate-900">{meta.label}</p>
                    <p className="text-xs text-slate-500">{format === 'online' ? 'Онлайн' : format === 'offline' ? 'Офлайн' : 'Гибрид'} · {duration} мин</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide font-medium mb-1">Цель</p>
                  <p className="text-slate-800">{goal}</p>
                  {motivationalOutcome && <p className="text-slate-600 text-xs mt-1">Желаемый результат: {motivationalOutcome}</p>}
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide font-medium mb-1">Участники ({participants.length})</p>
                  <div className="space-y-1">
                    {participants.map((p, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 text-xs font-semibold flex items-center justify-center shrink-0">
                          {p.name[0]?.toUpperCase()}
                        </div>
                        <span className="text-slate-700">{p.name}</span>
                        <span className="text-slate-400 text-xs">— {ROLE_LABELS[p.role]}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide font-medium mb-1">Повестка</p>
                  <p className="text-slate-700 whitespace-pre-wrap text-xs">{agenda}</p>
                </div>
                {anchor && (
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wide font-medium mb-1">Якорь</p>
                    <p className="text-slate-700 text-xs">{anchor}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-5 border-t border-slate-100">
          <button
            onClick={() => step > 0 ? setStep(s => s - 1) : onClose()}
            className="btn-ghost flex items-center gap-1.5"
          >
            <ArrowLeft size={15} />
            {step > 0 ? 'Назад' : 'Отмена'}
          </button>
          <button onClick={next} className="btn-primary flex items-center gap-1.5">
            {step < 4 ? <>Далее <ArrowRight size={15} /></> : <>Создать встречу <CheckCircle2 size={15} /></>}
          </button>
        </div>
      </div>
    </div>
  );
}
