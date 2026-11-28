import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { IsoDate } from '../domain/dates';
import type { PartKey } from '../domain/novena';
import * as transitions from '../domain/state';
import type { AppState, Settings } from '../domain/state';
import { parseStoredState } from '../domain/validation';

export const STORAGE_KEY = 'nowenna-pompejanska:v1';

function readStorage(): { state: AppState; raw: string | null; error: string | null } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return { state: parseStoredState(raw), raw, error: null };
  } catch {
    return { state: transitions.createInitialState(), raw: null, error: 'Pamięć przeglądarki jest niedostępna.' };
  }
}

function newId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

/**
 * Stan aplikacji trzymany w localStorage. Każda zmiana jest zapisywana od razu,
 * dane są walidowane przy odczycie, a zmiany z innych kart są synchronizowane.
 */
export function useNovenaStorage() {
  const initial = useMemo(readStorage, []);
  const [state, setState] = useState<AppState>(initial.state);
  const [storageError, setStorageError] = useState<string | null>(initial.error);
  const lastRaw = useRef<string | null>(initial.raw);

  useEffect(() => {
    const raw = JSON.stringify(state);
    if (raw === lastRaw.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, raw);
      lastRaw.current = raw;
      setStorageError(null);
    } catch {
      setStorageError('Nie udało się zapisać postępu w pamięci przeglądarki. Zrób kopię zapasową w Ustawieniach.');
    }
  }, [state]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      lastRaw.current = event.newValue;
      setState(parseStoredState(event.newValue));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const apply = useCallback((update: (s: AppState) => AppState) => setState(update), []);

  const actions = useMemo(
    () => ({
      startNovena: (intention: string, startDate: IsoDate) =>
        apply((s) => transitions.startNovena(s, { id: newId(), intention, startDate, now: new Date().toISOString() })),
      setIntention: (intention: string) => apply((s) => transitions.setIntention(s, intention)),
      setStartDate: (date: IsoDate) => apply((s) => transitions.setStartDate(s, date)),
      togglePart: (day: number, part: PartKey) => apply((s) => transitions.togglePart(s, day, part)),
      toggleDecade: (day: number, part: PartKey, decade: number) =>
        apply((s) => transitions.toggleDecade(s, day, part, decade)),
      shiftDatesFrom: (day: number) => apply((s) => transitions.shiftDatesFrom(s, day)),
      undoLastShift: () => apply(transitions.undoLastShift),
      archiveActive: () => apply((s) => transitions.archiveActive(s, new Date().toISOString())),
      discardActive: () => apply(transitions.discardActive),
      deleteArchived: (id: string) => apply((s) => transitions.deleteArchived(s, id)),
      updateSettings: (patch: Partial<Settings>) => apply((s) => transitions.updateSettings(s, patch)),
      replaceState: (next: AppState) => apply(() => next),
    }),
    [apply],
  );

  return { state, actions, storageError };
}

export type NovenaActions = ReturnType<typeof useNovenaStorage>['actions'];
