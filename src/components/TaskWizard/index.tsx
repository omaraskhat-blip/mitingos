import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, X } from 'lucide-react';
import clsx from 'clsx';
import type { Task, TaskSolution, Priority } from '../../types';
import { validateGoal, validateOwner } from '../../utils/validation';
import { saveTask, generateId } from '../../utils/storage';

interface Props {
  onClose: () => void;
  onComplete: (task: Task) => void;
}

const STEPS = ['Цель', 'Сложность', 'Приоритет', 'Владелец', 'Решение'];

function computePriority(urgency: number, impact: number): Priority {
  const score = urgency + impact;
  if (score >= 5) return 'critical';
  if (score === 4) return 'high';
  if (score === 3) return 'medium';
  return 'low';
}

const PRIORITY_LABELS: Record<Priority, { label: string; color: string; bg: string }> = {
  critical: { label: 'Критичный', color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
  high: { label: 'Высокий', color: 'text-orange-700', bg: 'bg-orange-50 border-orange-200' },
  medium: { label: 'Средний', color: 'text-yellow-700', bg: 'bg-yellow-50 border-yellow-200' },
  low: { label: 'Низкий', color: 'text-slate-600', bg: 'bg-slate-50 border-slate-200' },
};

const SOLUTION_OPTIONS: { id: TaskSolution; label: string; desc: string; icon: string }[] = [
  { id: 'self', label: 'Самостоятельно', desc: 'У меня есть всё необходимое', icon: '👤' },
  { id: 'async', label: 'Асинхронно', desc: 'Письмо, чат, документ', icon: '💬' },
  { id: 'call', label: 'Звонок', desc: 'Короткий 1-on-1 или конференция', icon: '📞' },
  { id: 'meeting', label: 'Совещание', desc: 'Нужно личное присутствие группы', icon: '👥' },
];

export default function TaskWizard({ onClose, onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState('');
  const [complexity, setComplexity] = useState('');
  const [blockers, setBlockers] = useState('');
  const [urgency, setUrgency] = useState<1 | 2 | 3 | null>(null);
  const [impact, setImpact] = useState<1 | 2 | 3 | null>(null);
  const [owner, setOwner] = useState('');
  const [solution, setSolution] = useState<TaskSolution | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const goalValidation = validateGoal(goal);
  const ownerValidation = validateOwner(owner);
  const priority = urgency && impact ? computePriority(urgency, impact) : null;

  const canNext = [
    goalValidation.valid,
    complexity.trim().length > 10 && blockers.trim().length > 0,
    urgency !== null && impact !== null,
    ownerValidation.valid,
    solution !== null,
  ][step];

  function next() {
    if (!canNext) { setTouched(t => ({ ...t, [step]: true })); return; }
    if (step < 4) setStep(s => s + 1);
    else finish();
  }

  function finish() {
    const task: Task = {
      id: generateId(),
      goal,
      complexity,
      blockers,
      urgency: urgency!,
      impact: impact!,
      priority: priority!,
      owner,
      solution: solution!,
      createdAt: new Date().toISOString(),
    };
    saveTask(task);
    onComplete(task);
  }

  const ScaleButton = ({ val, current, label, onSelect }: { val: 1 | 2 | 3; current: number | null; label: string; onSelect: (v: 1 | 2 | 3) => void }) => (
    <button
      onClick={() => onSelect(val)}
      className={clsx(
        'flex-1 py-3 px-2 rounded-xl border-2 text-sm font-medium transition-all',
        current === val
          ? 'border-blue-500 bg-blue-50 text-blue-700'
          : 'border-slate-200 hover:border-slate-300 text-slate-600'
      )}
    >
      {label}
    </button>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Новая задача</h2>
            <p className="text-xs text-slate-500 mt-0.5">Шаг {step + 1} из 5 — {STEPS[step]}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Progress */}
        <div className="flex gap-1 px-5 pt-4">
          {STEPS.map((s, i) => (
            <div key={s} className={clsx('h-1 flex-1 rounded-full transition-colors', i <= step ? 'bg-blue-500' : 'bg-slate-100')} />
          ))}
        </div>

        {/* Content */}
        <div className="p-5 flex-1">
          {step === 0 && (
            <div className="space-y-4">
              <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-800 border border-blue-100">
                💡 <strong>Хорошее название задачи</strong> — это глагол + конкретный результат.<br/>
                Пример: «Запустить онбординг для новых клиентов к 1 июня»
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Название задачи</label>
                <textarea
                  rows={3}
                  placeholder="Что нужно сделать? Назовите через результат, а не действие."
                  value={goal}
                  onChange={e => setGoal(e.target.value)}
                  onBlur={() => setTouched(t => ({ ...t, goal: true }))}
                  className={clsx('input-field resize-none', touched.goal && !goalValidation.valid && goalValidation.error ? 'input-error' : goal && goalValidation.valid ? 'input-success' : '')}
                />
                {touched.goal && goalValidation.error && (
                  <p className="mt-2 text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{goalValidation.error}</p>
                )}
                {goal && goalValidation.valid && (
                  <p className="mt-2 text-xs text-green-600 flex items-center gap-1"><CheckCircle2 size={12} /> Цель сформулирована через результат</p>
                )}
              </div>
              <p className="text-sm text-slate-500 italic">Спросите себя: что изменится, когда задача будет решена?</p>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="bg-amber-50 rounded-xl p-4 text-sm text-amber-800 border border-amber-100">
                🔍 Почему задача ещё не решена? Что мешает прямо сейчас?
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">В чём сложность?</label>
                <textarea
                  rows={3}
                  placeholder="Почему задача ещё не решена? Какие подзадачи предстоит выполнить?"
                  value={complexity}
                  onChange={e => setComplexity(e.target.value)}
                  className={clsx('input-field resize-none', touched[1] && complexity.trim().length < 10 ? 'input-error' : '')}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Кто держит ключ прямо сейчас?</label>
                <input
                  type="text"
                  placeholder="Имя человека или роль, без которого не двинуться дальше"
                  value={blockers}
                  onChange={e => setBlockers(e.target.value)}
                  className={clsx('input-field', touched[1] && !blockers.trim() ? 'input-error' : '')}
                />
              </div>
              {touched[1] && (complexity.trim().length < 10 || !blockers.trim()) && (
                <p className="text-xs text-red-600">Опишите сложность и укажите блокер — это помогает найти правильное решение.</p>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="bg-slate-50 rounded-xl p-4 text-sm text-slate-600 border border-slate-100">
                📊 Приоритет вычисляется автоматически из двух параметров — это убирает субъективность.
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">Срочность</label>
                <div className="flex gap-2">
                  {([1, 2, 3] as const).map(v => (
                    <ScaleButton key={v} val={v} current={urgency} label={['🟢 Есть время', '🟡 Ближайшие дни', '🔴 Прямо сейчас'][v - 1]} onSelect={setUrgency} />
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">Масштаб ущерба при невыполнении</label>
                <div className="flex gap-2">
                  {([1, 2, 3] as const).map(v => (
                    <ScaleButton key={v} val={v} current={impact} label={['🔵 Минимальный', '🟠 Заметный', '🔴 Критичный'][v - 1]} onSelect={setImpact} />
                  ))}
                </div>
              </div>
              {priority && (
                <div className={clsx('rounded-xl border p-4', PRIORITY_LABELS[priority].bg)}>
                  <p className="text-xs text-slate-500 mb-1">Приоритет</p>
                  <p className={clsx('text-lg font-semibold', PRIORITY_LABELS[priority].color)}>
                    {PRIORITY_LABELS[priority].label}
                  </p>
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-800 border border-blue-100">
                👤 <strong>Один владелец</strong> — один ответственный. Когда ответственны все — не отвечает никто.
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Кто владелец задачи?</label>
                <input
                  type="text"
                  placeholder="Имя и фамилия одного конкретного человека"
                  value={owner}
                  onChange={e => setOwner(e.target.value)}
                  onBlur={() => setTouched(t => ({ ...t, owner: true }))}
                  className={clsx('input-field', touched.owner && !ownerValidation.valid ? 'input-error' : owner && ownerValidation.valid ? 'input-success' : '')}
                />
                {touched.owner && ownerValidation.error && (
                  <p className="mt-2 text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{ownerValidation.error}</p>
                )}
                {touched.owner && ownerValidation.warning && !ownerValidation.error && (
                  <p className="mt-2 text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2">{ownerValidation.warning}</p>
                )}
                {owner && ownerValidation.valid && (
                  <p className="mt-2 text-xs text-green-600 flex items-center gap-1"><CheckCircle2 size={12} /> Конкретный владелец назначен</p>
                )}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3">
              <div className="bg-amber-50 rounded-xl p-4 text-sm text-amber-800 border border-amber-100">
                ⚠️ <strong>Совещание — крайний вариант.</strong> Убедитесь, что другие способы не подходят.
              </div>
              {SOLUTION_OPTIONS.map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setSolution(opt.id)}
                  className={clsx(
                    'w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all',
                    solution === opt.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  )}
                >
                  <span className="text-2xl">{opt.icon}</span>
                  <div>
                    <p className={clsx('font-medium text-sm', solution === opt.id ? 'text-blue-700' : 'text-slate-800')}>{opt.label}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{opt.desc}</p>
                  </div>
                  {solution === opt.id && <CheckCircle2 size={18} className="text-blue-500 ml-auto shrink-0" />}
                </button>
              ))}
              {solution === 'meeting' && (
                <p className="text-xs text-slate-500 bg-slate-50 rounded-lg px-3 py-2">
                  После создания задачи вы сможете перейти в конструктор встречи.
                </p>
              )}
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
            {step < 4 ? <>Далее <ArrowRight size={15} /></> : <>Создать задачу <CheckCircle2 size={15} /></>}
          </button>
        </div>
      </div>
    </div>
  );
}
