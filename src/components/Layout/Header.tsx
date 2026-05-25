import { LayoutDashboard, ListTodo, Calendar, Menu, X } from 'lucide-react';
import { useState } from 'react';
import clsx from 'clsx';

type Page = 'home' | 'tasks' | 'meetings' | 'dashboard';

interface Props {
  page: Page;
  onNavigate: (p: Page) => void;
}

const nav = [
  { id: 'tasks' as Page, label: 'Задачи', icon: ListTodo },
  { id: 'meetings' as Page, label: 'Встречи', icon: Calendar },
  { id: 'dashboard' as Page, label: 'Аналитика', icon: LayoutDashboard },
];

export default function Header({ page, onNavigate }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-100 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14">
        <button onClick={() => onNavigate('home')} className="flex items-center gap-2 font-semibold text-slate-900 hover:opacity-80 transition-opacity">
          <span className="text-xl">🗓</span>
          <span className="text-base tracking-tight">МитингОС</span>
        </button>

        <nav className="hidden sm:flex items-center gap-1">
          {nav.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={clsx(
                'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                page === id
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              )}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </nav>

        <button className="sm:hidden p-2 rounded-lg hover:bg-slate-50" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="sm:hidden border-t border-slate-100 bg-white px-4 py-2">
          {nav.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => { onNavigate(id); setMobileOpen(false); }}
              className={clsx(
                'flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                page === id ? 'bg-blue-50 text-blue-600' : 'text-slate-700'
              )}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
