import { isIsoDate, type IsoDate } from './dates';
import { DECADE_NUMBERS, PART_ORDER, TOTAL_DAYS, type DayProgress, type Novena } from './novena';
import {
  DEFAULT_SETTINGS,
  FONT_SCALE_STEPS,
  MAX_INTENTION_LENGTH,
  STATE_VERSION,
  createInitialState,
  type AppState,
  type ArchivedNovena,
  type Settings,
} from './state';

export const BACKUP_APP_ID = 'nowenna-pompejanska';
const MAX_SHIFTS = 366;
const MAX_ARCHIVE = 500;
export const MIN_START_DATE = '2000-01-01';
export const MAX_START_DATE = '2199-12-31';

export interface Backup {
  app: typeof BACKUP_APP_ID;
  version: typeof STATE_VERSION;
  exportedAt: string;
  data: AppState;
}

export type BackupResult = { ok: true; backup: Backup } | { ok: false; error: string };

/** Data rozpoczęcia w rozsądnym zakresie (chroni przed literówkami typu rok 0202). */
export function isSupportedStartDate(value: unknown): value is IsoDate {
  return isIsoDate(value) && value >= MIN_START_DATE && value <= MAX_START_DATE;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isDayNumber(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 1 && (value as number) <= TOTAL_DAYS;
}

function text(value: unknown, maxLength: number): string | null {
  return typeof value === 'string' ? value.slice(0, maxLength) : null;
}

/** Lista dziesiątków: tylko liczby 1–5, bez duplikatów, rosnąco. */
function normalizeDecades(raw: unknown): number[] {
  return Array.isArray(raw) ? DECADE_NUMBERS.filter((decade) => raw.includes(decade)) : [];
}

/**
 * Postęp dnia. Format v2: `{ joyful: [1, 2, 3], … }`.
 * Format v1 (lista ukończonych części, np. `["joyful"]`) jest migrowany do pełnych 5 dziesiątków.
 */
function normalizeDayProgress(raw: unknown): DayProgress {
  const day: DayProgress = {};
  for (const part of PART_ORDER) {
    const decades = Array.isArray(raw)
      ? raw.includes(part)
        ? [...DECADE_NUMBERS]
        : []
      : isRecord(raw)
        ? normalizeDecades(raw[part])
        : [];
    if (decades.length > 0) day[part] = decades;
  }
  return day;
}

function normalizeProgress(raw: unknown): Record<number, DayProgress> {
  const progress: Record<number, DayProgress> = {};
  if (!isRecord(raw)) return progress;
  for (const [key, value] of Object.entries(raw)) {
    const day = Number(key);
    if (!isDayNumber(day)) continue;
    const dayProgress = normalizeDayProgress(value);
    if (Object.keys(dayProgress).length > 0) progress[day] = dayProgress;
  }
  return progress;
}

function normalizeNovena(raw: unknown): Novena | null {
  if (!isRecord(raw)) return null;
  const { id, startDate } = raw;
  if (typeof id !== 'string' || id.length === 0 || id.length > 100) return null;
  if (!isSupportedStartDate(startDate)) return null;
  const shifts = Array.isArray(raw.shifts) ? raw.shifts.filter(isDayNumber).slice(0, MAX_SHIFTS) : [];
  return {
    id,
    intention: text(raw.intention, MAX_INTENTION_LENGTH) ?? '',
    startDate,
    createdAt: text(raw.createdAt, 40) ?? '',
    progress: normalizeProgress(raw.progress),
    shifts,
  };
}

function normalizeArchived(raw: unknown): ArchivedNovena | null {
  const novena = normalizeNovena(raw);
  if (!novena || !isRecord(raw)) return null;
  return { ...novena, archivedAt: text(raw.archivedAt, 40) ?? '' };
}

function normalizeSettings(raw: unknown): Settings {
  if (!isRecord(raw)) return { ...DEFAULT_SETTINGS };
  const pick = <T>(value: unknown, allowed: readonly T[], fallback: T): T =>
    allowed.includes(value as T) ? (value as T) : fallback;
  const fontSize = raw.prayerFontSize;
  return {
    theme: pick(raw.theme, ['system', 'light', 'dark'] as const, DEFAULT_SETTINGS.theme),
    includeLuminous: typeof raw.includeLuminous === 'boolean' ? raw.includeLuminous : DEFAULT_SETTINGS.includeLuminous,
    showClauses: typeof raw.showClauses === 'boolean' ? raw.showClauses : DEFAULT_SETTINGS.showClauses,
    prayerFontSize:
      Number.isInteger(fontSize) && (fontSize as number) >= 0 && (fontSize as number) < FONT_SCALE_STEPS
        ? (fontSize as number)
        : DEFAULT_SETTINGS.prayerFontSize,
  };
}

/**
 * Bezpiecznie zamienia dowolne dane na poprawny stan aplikacji.
 * Uszkodzone fragmenty są pomijane zamiast psuć całość.
 */
export function normalizeState(raw: unknown): AppState {
  if (!isRecord(raw)) return createInitialState();
  const archive = Array.isArray(raw.archive)
    ? raw.archive
        .slice(0, MAX_ARCHIVE)
        .map(normalizeArchived)
        .filter((n): n is ArchivedNovena => n !== null)
    : [];
  return {
    version: STATE_VERSION,
    active: normalizeNovena(raw.active),
    archive,
    settings: normalizeSettings(raw.settings),
  };
}

export function parseStoredState(raw: string | null): AppState {
  if (!raw) return createInitialState();
  try {
    return normalizeState(JSON.parse(raw));
  } catch {
    return createInitialState();
  }
}

export function createBackup(state: AppState, exportedAt: string): Backup {
  return { app: BACKUP_APP_ID, version: STATE_VERSION, exportedAt, data: state };
}

export function parseBackup(raw: string): BackupResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'Plik nie jest poprawnym plikiem JSON.' };
  }
  if (!isRecord(parsed) || parsed.app !== BACKUP_APP_ID || !isRecord(parsed.data)) {
    return { ok: false, error: 'To nie jest kopia zapasowa tej aplikacji.' };
  }
  if (typeof parsed.version !== 'number' || parsed.version > STATE_VERSION) {
    return { ok: false, error: 'Kopia pochodzi z nowszej wersji aplikacji. Zaktualizuj aplikację i spróbuj ponownie.' };
  }
  if (parsed.data.active != null && normalizeNovena(parsed.data.active) === null) {
    return { ok: false, error: 'Kopia zapasowa jest uszkodzona (niepoprawne dane nowenny).' };
  }
  return {
    ok: true,
    backup: {
      app: BACKUP_APP_ID,
      version: STATE_VERSION,
      exportedAt: text(parsed.exportedAt, 40) ?? '',
      data: normalizeState(parsed.data),
    },
  };
}
