import { useState } from 'react';
import { CalendarDays, TriangleAlert } from 'lucide-react';
import { AppHeader, BottomNav, TAB_TITLES } from './components/Navigation';
import { ConfirmDialog, type ConfirmRequest } from './components/Sheet';
import { Button, Card } from './components/ui';
import { useHashTab } from './hooks/useHashTab';
import { useNovenaStorage } from './hooks/useNovenaStorage';
import { useTheme } from './hooks/useTheme';
import { useToday } from './hooks/useToday';
import { CalendarView } from './views/CalendarView';
import { PrayersView } from './views/PrayersView';
import { SettingsView } from './views/SettingsView';
import { SetupView } from './views/SetupView';
import { TodayView } from './views/TodayView';

export function App() {
  const { state, actions, storageError } = useNovenaStorage();
  const today = useToday();
  const dark = useTheme(state.settings.theme);
  const [tab, setTab] = useHashTab();
  const [confirm, setConfirm] = useState<ConfirmRequest | null>(null);
  const { active: novena, settings } = state;

  const shared = { settings, today, actions, requestConfirm: setConfirm };

  let view;
  switch (tab) {
    case 'dzis':
      view = novena ? (
        <TodayView novena={novena} goTo={setTab} {...shared} />
      ) : (
        <SetupView state={state} {...shared} />
      );
      break;
    case 'kalendarz':
      view = novena ? (
        <CalendarView novena={novena} {...shared} />
      ) : (
        <Card className="text-center">
          <CalendarDays className="mx-auto mb-2 size-8 text-gold-ink" strokeWidth={1.5} />
          <p className="text-muted">Kalendarz pojawi się po rozpoczęciu nowenny.</p>
          <Button variant="primary" className="mt-4 w-full" onClick={() => setTab('dzis')}>
            Rozpocznij nowennę
          </Button>
        </Card>
      );
      break;
    case 'modlitwy':
      view = <PrayersView novena={novena} settings={settings} today={today} actions={actions} />;
      break;
    case 'ustawienia':
      view = <SettingsView state={state} actions={actions} requestConfirm={setConfirm} />;
      break;
  }

  return (
    <div className="mx-auto max-w-lg px-4 pt-[calc(env(safe-area-inset-top)+1.25rem)] pb-[calc(6.5rem+env(safe-area-inset-bottom))]">
      <AppHeader
        title={tab === 'dzis' && !novena ? 'Witaj' : TAB_TITLES[tab]}
        dark={dark}
        onToggleTheme={() => actions.updateSettings({ theme: dark ? 'light' : 'dark' })}
      />

      {storageError && (
        <div role="alert" className="mb-4 flex gap-3 rounded-2xl border border-gold/40 bg-gold-soft px-4 py-3 text-sm text-ink">
          <TriangleAlert className="mt-0.5 size-5 shrink-0 text-gold-ink" />
          <p>{storageError}</p>
        </div>
      )}

      <main>{view}</main>

      <BottomNav tab={tab} onChange={setTab} />
      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </div>
  );
}
