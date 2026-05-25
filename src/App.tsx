import { useEffect, useState } from 'react';
import { Plus, ArrowRight, ListTodo, Calendar, BarChart3, Clock, Users, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import clsx from 'clsx';
import Header from './components/Layout/Header';
import TaskWizard from './components/TaskWizard';
import MeetingWizard from './components/MeetingWizard';
import Dashboard from './components/Dashboard';
import type { Task, Meeting, Priority } from './types';
import { MEETING_TYPES, ROLE_LABELS } from './types';
import { getTasks, getMeetings, seedDemoData } from './utils/storage';

type Page = 'home' | 'tasks' | 'meetings' | 'dashboard';

const PRIORITY_STYLE: Record<Priority, { label: string; badge: string }> = {
  critical: { label: 'Критичный', badge: 'bg-red-100 text-red-700' },
  high: { label: 'Высокий', badge: 'bg-orange-100 text-orange-700' },
  medium: { label: 'Средний', badge: 'bg-yellow-100 text-yellow-700' },
  low: { label: 'Низкий', badge: 'bg-slate-100 text-slate-600' },
};

const SOLUTION_LABELS: Record<string, { label: string; icon: string }> = {
  self: { label: 'Самостоятельно', icon: '👤' },
  async: { label: 'Асинхронно', icon: '💬' },
  call: { label: 'Звонок', icon: '📞' },
  meeting: { label: 'Совещание', icon: '👥' },
};

function TaskCard({ task, onCreateMeeting }: { task: Task; onCreateMeeting?: (t: Task) => void }) {
  const [expanded, setExpanded] = useState(false);
  const p = PRIORITY_STYLE[task.priority];
  const s = SOLUTION_LABELS[task.solution];
  const date = new Date(task.createdAt).toLocaleDateString('ru', { day: 'numeric', month: 'short' });

  return (
    <div className="card p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={clsx('text-xs font-medium px-2 py-0.5 rounded-full', p.badge)}>{p.label}</span>
            <span className="text-xs text-slate-400">{s.icon} {s.label}</span>
            <span className="text-xs text-slate-400">{date}</span>
          </div>
          <p className="text-sm font-medium text-slate-900">{task.goal}</p>
          <p className="text-xs text-slate-500 mt-0.5">Владелец: {task.owner}</p>
        </div>
        <button onClick={() => setExpanded(!expanded)} className="p-1 text-slate-400 hover:text-slate-600 shrink-0">
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>
      {expanded && (
        <div className="mt-3 pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
          <p><span className="font-medium text-slate-700">Сложность:</span> {task.complexity}</p>
          <p><span className="font-medium text-slate-700">Блокер:</span> {task.blockers}</p>
          {task.solution === 'meeting' && onCreateMeeting && (
            <button
              onClick={() => onCreateMeeting(task)}
              className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 font-medium mt-1 transition-colors"
            >
              <Calendar size={13} /> Создать встречу по этой задаче
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function MeetingCard({ meeting }: { meeting: Meeting }) {
  const [expanded, setExpanded] = useState(false);
  const meta = MEETING_TYPES.find(m => m.id === meeting.type)!;
  const date = new Date(meeting.createdAt).toLocaleDateString('ru', { day: 'numeric', month: 'short' });

  return (
    <div className="card p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-sm">{meta.icon}</span>
            <span className="text-xs font-medium text-slate-700">{meta.label}</span>
            <span className="text-xs text-slate-400 flex items-center gap-1"><Clock size={11} /> {meeting.duration} мин</span>
            <span className="text-xs text-slate-400 flex items-center gap-1"><Users size={11} /> {meeting.participants.length}</span>
            <span className="text-xs text-slate-400">{date}</span>
          </div>
          <p className="text-sm font-medium text-slate-900 line-clamp-2">{meeting.goal}</p>
        </div>
        <button onClick={() => setExpanded(!expanded)} className="p-1 text-slate-400 hover:text-slate-600 shrink-0">
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>
      {expanded && (
        <div className="mt-3 pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
          {meeting.motivationalOutcome && <p><span className="font-medium text-slate-700">Желаемый результат:</span> {meeting.motivationalOutcome}</p>}
          <div>
            <p className="font-medium text-slate-700 mb-1">Участники:</p>
            <div className="flex flex-wrap gap-1">
              {meeting.participants.map((p, i) => (
                <span key={i} className="inline-flex items-center gap-1 bg-slate-100 rounded-full px-2 py-0.5">
                  {p.name} <span className="text-slate-400">— {ROLE_LABELS[p.role]}</span>
                </span>
              ))}
            </div>
          </div>
          <p><span className="font-medium text-slate-700">Повестка:</span> {meeting.agenda}</p>
          {meeting.anchor && <p><span className="font-medium text-slate-700">Якорь:</span> {meeting.anchor}</p>}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [showTaskWizard, setShowTaskWizard] = useState(false);
  const [showMeetingWizard, setShowMeetingWizard] = useState(false);
  const [meetingFromTask, setMeetingFromTask] = useState<Task | null>(null);

  function reload() {
    setTasks(getTasks());
    setMeetings(getMeetings());
  }

  useEffect(() => {
    seedDemoData();
    reload();
  }, []);

  function openMeetingFromTask(task: Task) {
    setMeetingFromTask(task);
    setShowMeetingWizard(true);
  }

  const pendingMeetings = tasks.filter(t => t.solution === 'meeting');
  const noMeetingPct = tasks.length ? Math.round(tasks.filter(t => t.solution !== 'meeting').length / tasks.length * 100) : 0;
  const avgDuration = meetings.length ? Math.round(meetings.reduce((s, m) => s + m.duration, 0) / meetings.length) : 0;

  return (
    <div className="min-h-screen bg-slate-50">
      <Header page={page} onNavigate={setPage} />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">

        {/* HOME */}
        {page === 'home' && (
          <div className="space-y-6">
            <div className="text-center py-6">
              <div className="text-4xl mb-3">🗓</div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">МитингОС</h1>
              <p className="text-slate-500 mt-2 max-w-md mx-auto text-sm leading-relaxed">
                Научите команду правильно формулировать задачи и осознанно выбирать формат встречи.
              </p>
              <p className="text-xs text-slate-400 mt-2 italic">«Лучшее совещание — то, которое не состоялось, а задача была решена.»</p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: CheckCircle2, label: 'Без совещания', value: `${noMeetingPct}%`, color: noMeetingPct >= 65 ? 'text-green-600' : 'text-amber-500', sub: 'Цель: 65%' },
                { icon: Clock, label: 'Ср. длина встречи', value: avgDuration ? `${avgDuration} мин` : '—', color: (avgDuration <= 40 && avgDuration > 0) ? 'text-green-600' : 'text-amber-500', sub: 'Цель: ≤40 мин' },
                { icon: ListTodo, label: 'Задач / встреч', value: `${tasks.length} / ${meetings.length}`, color: 'text-blue-600', sub: 'всего создано' },
              ].map(({ icon: Icon, label, value, color, sub }) => (
                <div key={label} className="card p-4 text-center">
                  <Icon size={18} className={clsx('mx-auto mb-2', color)} />
                  <p className={clsx('text-lg font-bold', color)}>{value}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{label}</p>
                  <p className="text-xs text-slate-400">{sub}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="card p-6">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center mb-4">
                  <ListTodo size={20} className="text-blue-600" />
                </div>
                <h2 className="font-semibold text-slate-900 mb-1">Тренажёр задач</h2>
                <p className="text-sm text-slate-500 mb-4 leading-relaxed">5-шаговый мастер. Учит формулировать задачу через результат и выявить — нужна ли встреча вообще.</p>
                <div className="flex gap-2 flex-wrap">
                  <button onClick={() => setShowTaskWizard(true)} className="btn-primary flex items-center gap-1.5">
                    <Plus size={15} /> Новая задача
                  </button>
                  <button onClick={() => setPage('tasks')} className="btn-secondary flex items-center gap-1.5">
                    Все задачи <ArrowRight size={15} />
                  </button>
                </div>
              </div>

              <div className="card p-6">
                <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center mb-4">
                  <Calendar size={20} className="text-purple-600" />
                </div>
                <h2 className="font-semibold text-slate-900 mb-1">Конструктор встречи</h2>
                <p className="text-sm text-slate-500 mb-4 leading-relaxed">8 типов встреч, умная валидация, правила для каждого формата. Карточка для рассылки участникам.</p>
                <div className="flex gap-2 flex-wrap">
                  <button onClick={() => setShowMeetingWizard(true)} className="btn-primary flex items-center gap-1.5">
                    <Plus size={15} /> Новая встреча
                  </button>
                  <button onClick={() => setPage('meetings')} className="btn-secondary flex items-center gap-1.5">
                    Все встречи <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </div>

            {pendingMeetings.length > 0 && (
              <div className="card p-5">
                <h2 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-orange-400 inline-block"></span>
                  Задачи, требующие встречи ({pendingMeetings.length})
                </h2>
                <div className="space-y-2">
                  {pendingMeetings.slice(0, 3).map(t => (
                    <div key={t.id} className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 last:border-0">
                      <p className="text-sm text-slate-800 flex-1 min-w-0 truncate">{t.goal}</p>
                      <button onClick={() => openMeetingFromTask(t)} className="btn-secondary text-xs px-3 py-1.5 shrink-0">
                        Создать встречу
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="card p-5 bg-gradient-to-br from-blue-50 to-slate-50 border border-blue-100">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-semibold text-slate-900 flex items-center gap-2">
                    <BarChart3 size={16} className="text-blue-600" /> Аналитика
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">Распределение задач, эффективность встреч, инсайты по команде.</p>
                </div>
                <button onClick={() => setPage('dashboard')} className="btn-primary flex items-center gap-1.5 shrink-0">
                  Открыть <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TASKS */}
        {page === 'tasks' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold text-slate-900">Задачи</h1>
                <p className="text-xs text-slate-400 mt-0.5">{tasks.length} задач</p>
              </div>
              <button onClick={() => setShowTaskWizard(true)} className="btn-primary flex items-center gap-1.5">
                <Plus size={15} /> Новая задача
              </button>
            </div>
            {tasks.length === 0 ? (
              <div className="card p-12 text-center">
                <ListTodo size={32} className="text-slate-200 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">Нет задач. Создайте первую!</p>
                <button onClick={() => setShowTaskWizard(true)} className="btn-primary mt-4">Создать задачу</button>
              </div>
            ) : (
              <div className="space-y-2">
                {tasks.map(t => <TaskCard key={t.id} task={t} onCreateMeeting={openMeetingFromTask} />)}
              </div>
            )}
          </div>
        )}

        {/* MEETINGS */}
        {page === 'meetings' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold text-slate-900">Встречи</h1>
                <p className="text-xs text-slate-400 mt-0.5">{meetings.length} встреч</p>
              </div>
              <button onClick={() => setShowMeetingWizard(true)} className="btn-primary flex items-center gap-1.5">
                <Plus size={15} /> Новая встреча
              </button>
            </div>
            {meetings.length === 0 ? (
              <div className="card p-12 text-center">
                <Calendar size={32} className="text-slate-200 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">Нет встреч. Создайте первую!</p>
                <button onClick={() => setShowMeetingWizard(true)} className="btn-primary mt-4">Создать встречу</button>
              </div>
            ) : (
              <div className="space-y-2">
                {meetings.map(m => <MeetingCard key={m.id} meeting={m} />)}
              </div>
            )}
          </div>
        )}

        {/* DASHBOARD */}
        {page === 'dashboard' && <Dashboard tasks={tasks} meetings={meetings} />}
      </main>

      {showTaskWizard && (
        <TaskWizard
          onClose={() => setShowTaskWizard(false)}
          onComplete={task => {
            setShowTaskWizard(false);
            reload();
            if (task.solution === 'meeting') {
              setTimeout(() => { setMeetingFromTask(task); setShowMeetingWizard(true); }, 300);
            }
          }}
        />
      )}

      {showMeetingWizard && (
        <MeetingWizard
          onClose={() => { setShowMeetingWizard(false); setMeetingFromTask(null); }}
          onComplete={() => { setShowMeetingWizard(false); setMeetingFromTask(null); reload(); }}
          fromTaskId={meetingFromTask?.id}
          initialGoal={meetingFromTask?.goal}
        />
      )}
    </div>
  );
}
