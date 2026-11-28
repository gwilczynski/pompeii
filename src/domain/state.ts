import type { IsoDate } from './dates';
import {
  DECADE_NUMBERS,
  DECADES_PER_PART,
  TOTAL_DAYS,
  isDayComplete,
  isPartComplete,
  type DayProgress,
  type Novena,
  type PartKey,
} from './novena';

/** v2: postęp zapisywany per dziesiątek (v1: całe części – migrowane przy odczycie). */
export const STATE_VERSION = 2;
export const MAX_INTENTION_LENGTH = 2000;
export const FONT_SCALE_STEPS = 4;

export type ThemePreference = 'system' | 'light' | 'dark';

export interface Settings {
  theme: ThemePreference;
  includeLuminous: boolean;
  showClauses: boolean;
  /** Indeks rozmiaru czcionki w zakładce Modlitwy (0 … FONT_SCALE_STEPS-1). */
  prayerFontSize: number;
}

export interface ArchivedNovena extends Novena {
  archivedAt: string;
}

export interface AppState {
  version: typeof STATE_VERSION;
  active: Novena | null;
  archive: ArchivedNovena[];
  settings: Settings;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  includeLuminous: false,
  showClauses: false,
  prayerFontSize: 1,
};

export function createInitialState(): AppState {
  return { version: STATE_VERSION, active: null, archive: [], settings: { ...DEFAULT_SETTINGS } };
}

function withActive(state: AppState, update: (novena: Novena) => Novena): AppState {
  return state.active ? { ...state, active: update(state.active) } : state;
}

export function startNovena(
  state: AppState,
  input: { id: string; intention: string; startDate: IsoDate; now: string },
): AppState {
  const novena: Novena = {
    id: input.id,
    intention: input.intention.trim().slice(0, MAX_INTENTION_LENGTH),
    startDate: input.startDate,
    createdAt: input.now,
    progress: {},
    shifts: [],
  };
  return { ...state, active: novena };
}

export function setIntention(state: AppState, intention: string): AppState {
  return withActive(state, (n) => ({ ...n, intention: intention.trim().slice(0, MAX_INTENTION_LENGTH) }));
}

export function setStartDate(state: AppState, startDate: IsoDate): AppState {
  return withActive(state, (n) => ({ ...n, startDate }));
}

/** Ustawia dziesiątki jednej części danego dnia, usuwając puste wpisy. */
function setDecades(state: AppState, day: number, part: PartKey, decades: readonly number[]): AppState {
  if (day < 1 || day > TOTAL_DAYS) return state;
  return withActive(state, (n) => {
    const dayProgress: DayProgress = { ...n.progress[day] };
    const sorted = DECADE_NUMBERS.filter((d) => decades.includes(d));
    if (sorted.length > 0) dayProgress[part] = sorted;
    else delete dayProgress[part];
    const progress = { ...n.progress };
    if (Object.keys(dayProgress).length > 0) progress[day] = dayProgress;
    else delete progress[day];
    return { ...n, progress };
  });
}

export function setDecade(state: AppState, day: number, part: PartKey, decade: number, done: boolean): AppState {
  if (decade < 1 || decade > DECADES_PER_PART) return state;
  const current = state.active?.progress[day]?.[part] ?? [];
  const next = done ? [...current, decade] : current.filter((d) => d !== decade);
  return setDecades(state, day, part, next);
}

export function toggleDecade(state: AppState, day: number, part: PartKey, decade: number): AppState {
  const done = state.active?.progress[day]?.[part]?.includes(decade) ?? false;
  return setDecade(state, day, part, decade, !done);
}

/** Zaznacza całą część (wszystkie 5 dziesiątków) albo ją czyści. */
export function setPartDone(state: AppState, day: number, part: PartKey, done: boolean): AppState {
  return setDecades(state, day, part, done ? DECADE_NUMBERS : []);
}

/** Ukończona część → wyczyść; częściowa lub pusta → uzupełnij wszystkie dziesiątki. */
export function togglePart(state: AppState, day: number, part: PartKey): AppState {
  const complete = state.active ? isPartComplete(state.active, day, part) : false;
  return setPartDone(state, day, part, !complete);
}

export function shiftDatesFrom(state: AppState, day: number): AppState {
  if (day < 1 || day > TOTAL_DAYS) return state;
  return withActive(state, (n) => (isDayComplete(n, day) ? n : { ...n, shifts: [...n.shifts, day] }));
}

export function undoLastShift(state: AppState): AppState {
  return withActive(state, (n) => ({ ...n, shifts: n.shifts.slice(0, -1) }));
}

export function archiveActive(state: AppState, now: string): AppState {
  if (!state.active) return state;
  return { ...state, active: null, archive: [{ ...state.active, archivedAt: now }, ...state.archive] };
}

export function discardActive(state: AppState): AppState {
  return { ...state, active: null };
}

export function deleteArchived(state: AppState, id: string): AppState {
  return { ...state, archive: state.archive.filter((n) => n.id !== id) };
}

export function updateSettings(state: AppState, patch: Partial<Settings>): AppState {
  return { ...state, settings: { ...state.settings, ...patch } };
}
