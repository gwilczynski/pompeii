import { addDays, daysBetween, type IsoDate } from './dates';

export const TOTAL_DAYS = 54;
export const PLEA_DAYS = 27;

/** Część nowenny: błagalna (dni 1–27) lub dziękczynna (dni 28–54). */
export type Phase = 'plea' | 'thanks';

/** Części różańca. Część światła jest nieobowiązkowa. */
export type PartKey = 'joyful' | 'luminous' | 'sorrowful' | 'glorious';

export const PART_ORDER: readonly PartKey[] = ['joyful', 'luminous', 'sorrowful', 'glorious'];
export const REQUIRED_PARTS: readonly PartKey[] = ['joyful', 'sorrowful', 'glorious'];

/** Każda część różańca to 5 tajemnic, czyli 5 dziesiątków. */
export const DECADES_PER_PART = 5;
export const DECADE_NUMBERS: readonly number[] = Array.from({ length: DECADES_PER_PART }, (_, i) => i + 1);
/** Dzień jest ukończony po 15 dziesiątkach (3 obowiązkowe części × 5). */
export const REQUIRED_DECADES = REQUIRED_PARTS.length * DECADES_PER_PART;

/** Odmówione dziesiątki (numery 1–5, rosnąco) w poszczególnych częściach jednego dnia. */
export type DayProgress = Partial<Record<PartKey, number[]>>;

export interface Novena {
  id: string;
  intention: string;
  startDate: IsoDate;
  createdAt: string;
  /** Odmówione dziesiątki, kluczem jest numer dnia (1–54). */
  progress: Record<number, DayProgress>;
  /**
   * Przesunięcia dat: każdy wpis `n` oznacza, że dni od n-tego wzwyż
   * wypadają o jeden dzień później. Kolejność = kolejność dodania (do cofania).
   */
  shifts: number[];
}

export type DayStatus = 'complete' | 'partial' | 'open' | 'missed' | 'future';

export type NovenaPosition =
  | { kind: 'before'; daysUntilStart: number }
  | { kind: 'active'; day: number }
  | { kind: 'after' };

export const DAY_NUMBERS: readonly number[] = Array.from({ length: TOTAL_DAYS }, (_, i) => i + 1);

export function phaseOf(day: number): Phase {
  return day <= PLEA_DAYS ? 'plea' : 'thanks';
}

export function dateOfDay(novena: Novena, day: number): IsoDate {
  const shiftCount = novena.shifts.filter((from) => from <= day).length;
  return addDays(novena.startDate, day - 1 + shiftCount);
}

export function endDate(novena: Novena): IsoDate {
  return dateOfDay(novena, TOTAL_DAYS);
}

/** Który dzień nowenny przypada na `today` (ostatni dzień z datą ≤ today). */
export function positionOn(novena: Novena, today: IsoDate): NovenaPosition {
  if (today < novena.startDate) {
    return { kind: 'before', daysUntilStart: daysBetween(today, novena.startDate) };
  }
  if (today > endDate(novena)) return { kind: 'after' };
  let current = 1;
  for (const day of DAY_NUMBERS) {
    if (dateOfDay(novena, day) <= today) current = day;
    else break;
  }
  return { kind: 'active', day: current };
}

export function decadesDone(novena: Novena, day: number, part: PartKey): readonly number[] {
  return novena.progress[day]?.[part] ?? [];
}

export function isPartComplete(novena: Novena, day: number, part: PartKey): boolean {
  return decadesDone(novena, day, part).length === DECADES_PER_PART;
}

/** Części ukończone w całości (wszystkie 5 dziesiątków). */
export function completedParts(novena: Novena, day: number): PartKey[] {
  return PART_ORDER.filter((part) => isPartComplete(novena, day, part));
}

/** Czy danego dnia zaznaczono cokolwiek (także w nieobowiązkowej części światła). */
export function hasAnyProgress(novena: Novena, day: number): boolean {
  return PART_ORDER.some((part) => decadesDone(novena, day, part).length > 0);
}

/** Części pokazywane danego dnia: obowiązkowe + światła (gdy włączona lub już zaczęta). */
export function visibleParts(novena: Novena, day: number, includeLuminous: boolean): PartKey[] {
  const luminousStarted = decadesDone(novena, day, 'luminous').length > 0;
  return PART_ORDER.filter((part) => part !== 'luminous' || includeLuminous || luminousStarted);
}

export function requiredDoneCount(novena: Novena, day: number): number {
  return REQUIRED_PARTS.filter((part) => isPartComplete(novena, day, part)).length;
}

/** Odmówione dziesiątki w częściach obowiązkowych (0–15). */
export function requiredDecadesDone(novena: Novena, day: number): number {
  return REQUIRED_PARTS.reduce((sum, part) => sum + decadesDone(novena, day, part).length, 0);
}

export function isDayComplete(novena: Novena, day: number): boolean {
  return requiredDecadesDone(novena, day) === REQUIRED_DECADES;
}

export function dayStatus(novena: Novena, day: number, today: IsoDate): DayStatus {
  if (isDayComplete(novena, day)) return 'complete';
  if (requiredDecadesDone(novena, day) > 0) return 'partial';
  const date = dateOfDay(novena, day);
  if (date > today) return 'future';
  return date === today ? 'open' : 'missed';
}

export function completedDaysCount(novena: Novena): number {
  return DAY_NUMBERS.filter((day) => isDayComplete(novena, day)).length;
}

export function isNovenaComplete(novena: Novena): boolean {
  return completedDaysCount(novena) === TOTAL_DAYS;
}

/** Dni, których data już minęła, a nie zostały ukończone (łącznie z częściowo odmówionymi). */
export function overdueDays(novena: Novena, today: IsoDate): number[] {
  return DAY_NUMBERS.filter((day) => dateOfDay(novena, day) < today && !isDayComplete(novena, day));
}

/**
 * Przesunąć daty można tylko od dnia zaległego (data w przeszłości – dzięki temu dzisiejsza
 * data zawsze odpowiada jakiemuś dniu nowenny), po którym nie odhaczono jeszcze żadnego dziesiątka.
 * Inaczej już odmówione dni „zmieniłyby” daty – takie zaległości uzupełnia się ręcznie.
 */
export function canShiftFrom(novena: Novena, day: number, today: IsoDate): boolean {
  if (day < 1 || day > TOTAL_DAYS || isDayComplete(novena, day) || dateOfDay(novena, day) >= today) return false;
  return DAY_NUMBERS.every((later) => later <= day || !hasAnyProgress(novena, later));
}

/** Czy wolno odhaczać części danego dnia (nie można „modlić się na zapas”). */
export function isDayEditable(novena: Novena, day: number, today: IsoDate): boolean {
  return dateOfDay(novena, day) <= today;
}
