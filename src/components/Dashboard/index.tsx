import { useMemo } from 'react';
import { TrendingUp, TrendingDown, Minus, Clock, CheckCircle, BarChart3, Users } from 'lucide-react';
import clsx from 'clsx';
import type { Task, Meeting } from '../../types';
import { MEETING_TYPES } from '../../types';

interface Props {
  tasks: Task[];
  meetings: Meeting[];
}

function MetricCard({ label, value, target, unit, icon: Icon, trend }: {
  label: string; value: number; target: number; unit?: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  trend?: 'up' | 'down' | 'neutral';
}) {
  const pct = Math.min((value / target) * 100, 100);
  const good = value >= target;

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="p-2 bg-blue-50 rounded-lg">
          <Icon size={18} className="text-blue-600" />
        </div>
        {trend && (
          <span className={clsx('text-xs font-medium flex items-center gap-1', trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-500' : 'text-slate-400')}>
            {trend === 'up' ? <TrendingUp size={12} /> : trend === 'down' ? <TrendingDown size={12} /> : <Minus size={12} />}
            {trend === 'up' ? '+12%' : trend === 'down' ? '−5%' : '0%'}
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-slate-900">
        {value}{unit}
      </p>
      <p className="text-xs text-slate-500 mt-0.5">{label}</p>
      <div className="mt-3">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
          <span>Цель: {target}{unit}</span>
          <span className={good ? 'text-green-600' : 'text-amber-500'}>{Math.round(pct)}%</span>
        </div>
        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={clsx('h-full rounded-full transition-all', good ? 'bg-green-500' : 'bg-amber-400')}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard({ tasks, meetings }: Props) {
  const stats = useMemo(() => {
    const noMeeting = tasks.filter(t => t.solution !== 'meeting').length;
    const pctNoMeeting = tasks.length ? Math.round((noMeeting / tasks.length) * 100) : 0;

    const avgDuration = meetings.length
      ? Math.round(meetings.reduce((s, m) => s + m.duration, 0) / meetings.length)
      : 0;

    const fullContext = tasks.filter(t => t.goal && t.complexity && t.priority && t.owner && t.solution).length;
    const pctFullContext = tasks.length ? Math.round((fullContext / tasks.length) * 100) : 0;

    const byType = MEETING_TYPES.map(mt => ({
      ...mt,
      count: meetings.filter(m => m.type === mt.id).length,
    })).filter(m => m.count > 0).sort((a, b) => b.count - a.count);

    const bySolution: Record<string, number> = {};
    tasks.forEach(t => { bySolution[t.solution] = (bySolution[t.solution] || 0) + 1; });

    return { pctNoMeeting, avgDuration, pctFullContext, byType, bySolution };
  }, [tasks, meetings]);

  const SOLUTION_LABELS: Record<string, string> = {
    self: 'Самостоятельно',
    async: 'Асинхронно',
    call: 'Звонок',
    meeting: 'Совещание',
  };
  const SOLUTION_COLORS: Record<string, string> = {
    self: 'bg-green-500',
    async: 'bg-blue-500',
    call: 'bg-purple-500',
    meeting: 'bg-orange-500',
  };

  const totalTasks = tasks.length;
  const totalMeetings = meetings.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Аналитика</h1>
        <p className="text-sm text-slate-500 mt-0.5">{totalTasks} задач · {totalMeetings} встреч</p>
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Задач без совещания"
          value={stats.pctNoMeeting}
          target={65}
          unit="%"
          icon={CheckCircle}
          trend="up"
        />
        <MetricCard
          label="Средняя длина встречи"
          value={stats.avgDuration}
          target={40}
          unit=" мин"
          icon={Clock}
          trend={stats.avgDuration <= 40 ? 'up' : 'down'}
        />
        <MetricCard
          label="Задач с полным контекстом"
          value={stats.pctFullContext}
          target={80}
          unit="%"
          icon={BarChart3}
          trend="neutral"
        />
        <MetricCard
          label="Встреч создано"
          value={totalMeetings}
          target={10}
          unit=""
          icon={Users}
          trend="neutral"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Solution distribution */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Как решаются задачи</h2>
          {totalTasks === 0 ? (
            <p className="text-sm text-slate-400 text-center py-8">Нет данных</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(stats.bySolution).sort((a, b) => b[1] - a[1]).map(([sol, count]) => {
                const pct = Math.round((count / totalTasks) * 100);
                return (
                  <div key={sol}>
                    <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
                      <span>{SOLUTION_LABELS[sol] || sol}</span>
                      <span className="font-medium">{count} ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={clsx('h-full rounded-full transition-all', SOLUTION_COLORS[sol] || 'bg-slate-400')}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Meeting types */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Типы встреч</h2>
          {stats.byType.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-8">Нет встреч</p>
          ) : (
            <div className="space-y-3">
              {stats.byType.map(mt => {
                const pct = Math.round((mt.count / totalMeetings) * 100);
                return (
                  <div key={mt.id}>
                    <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
                      <span className="flex items-center gap-1.5">{mt.icon} {mt.label}</span>
                      <span className="font-medium">{mt.count} ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-blue-400 transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Insights */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold text-slate-900 mb-3">💡 Инсайты системы</h2>
        <div className="space-y-2">
          {stats.pctNoMeeting >= 65 && (
            <div className="flex items-start gap-2.5 bg-green-50 border border-green-100 rounded-xl p-3 text-sm text-green-800">
              <CheckCircle size={15} className="shrink-0 mt-0.5" />
              <p>{stats.pctNoMeeting}% задач решается без совещания — цель достигнута (≥65%). Хорошая культура коммуникации.</p>
            </div>
          )}
          {stats.pctNoMeeting < 65 && totalTasks > 0 && (
            <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-100 rounded-xl p-3 text-sm text-amber-800">
              <TrendingDown size={15} className="shrink-0 mt-0.5" />
              <p>Только {stats.pctNoMeeting}% задач решается без совещания (цель: 65%). Рассмотрите асинхронные форматы.</p>
            </div>
          )}
          {stats.avgDuration > 40 && totalMeetings > 0 && (
            <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-100 rounded-xl p-3 text-sm text-amber-800">
              <Clock size={15} className="shrink-0 mt-0.5" />
              <p>Среднее время встречи ({stats.avgDuration} мин) превышает цель (40 мин). Установите жёсткий таймер.</p>
            </div>
          )}
          {(stats.bySolution['info'] || 0) > 1 && (
            <div className="flex items-start gap-2.5 bg-blue-50 border border-blue-100 rounded-xl p-3 text-sm text-blue-800">
              <BarChart3 size={15} className="shrink-0 mt-0.5" />
              <p>{stats.bySolution['info'] || 0} информационных встреч — часть из них можно заменить рассылкой.</p>
            </div>
          )}
          {totalTasks === 0 && totalMeetings === 0 && (
            <p className="text-sm text-slate-400 text-center py-4">Создайте задачи и встречи, чтобы увидеть инсайты.</p>
          )}
        </div>
      </div>
    </div>
  );
}
