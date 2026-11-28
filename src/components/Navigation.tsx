import { BookOpen, CalendarDays, Moon, Settings, Sun, Sunrise, type LucideIcon } from 'lucide-react';
import type { Tab } from '../hooks/useHashTab';
import { cx } from './ui';

const NAV_ITEMS: readonly { tab: Tab; label: string; icon: LucideIcon }[] = [
  { tab: 'dzis', label: 'Dziś', icon: Sunrise },
  { tab: 'kalendarz', label: 'Kalendarz', icon: CalendarDays },
  { tab: 'modlitwy', label: 'Modlitwy', icon: BookOpen },
  { tab: 'ustawienia', label: 'Ustawienia', icon: Settings },
];

export const TAB_TITLES: Record<Tab, string> = {
  dzis: 'Dziś',
  kalendarz: 'Kalendarz',
  modlitwy: 'Modlitwy',
  ustawienia: 'Ustawienia',
};

export function BottomNav({ tab, onChange }: { tab: Tab; onChange: (tab: Tab) => void }) {
  return (
    <nav
      aria-label="Nawigacja główna"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4">
        {NAV_ITEMS.map(({ tab: itemTab, label, icon: Icon }) => {
          const active = itemTab === tab;
          return (
            <li key={itemTab}>
              <button
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onChange(itemTab)}
                className={cx(
                  'flex min-h-16 w-full flex-col items-center justify-center gap-1 text-xs font-medium transition-colors',
                  active ? 'text-plea-ink' : 'text-muted hover:text-ink',
                )}
              >
                <span
                  className={cx(
                    'flex h-8 w-14 items-center justify-center rounded-full transition-colors',
                    active && 'bg-plea-soft',
                  )}
                >
                  <Icon className="size-5" strokeWidth={active ? 2.25 : 1.75} />
                </span>
                {label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function AppHeader({ title, dark, onToggleTheme }: { title: string; dark: boolean; onToggleTheme: () => void }) {
  return (
    <header className="mb-5 flex items-center justify-between gap-3">
      <div>
        <p className="text-xs font-semibold tracking-[0.16em] text-gold-ink uppercase">Nowenna Pompejańska</p>
        <h1 className="font-serif text-[1.75rem] leading-tight font-semibold text-ink">{title}</h1>
      </div>
      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={dark ? 'Włącz tryb jasny' : 'Włącz tryb ciemny'}
        className="inline-flex size-12 items-center justify-center rounded-full border border-line bg-surface text-ink transition hover:bg-sunken"
      >
        {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
      </button>
    </header>
  );
}
