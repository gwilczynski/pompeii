import { addDays, daysBetween, type IsoDate } from './dates';

export const TOTAL_DAYS = 54;
export const PLEA_DAYS = 27;

/** Część nowenny: błagalna (dni 1–27) lub dziękczynna (dni 28–54). */
export type Phase = 'plea' | 'thanks';

/** Części różańca. Część światła jest nieobowiązkowa. */
export type PartKey = 'joyful' | 'luminous' | 'sorrowful' | 'glorious';

export const PART_ORDER: readonly PartKey[] = ['joyful', 'luminous', 'sorrowful', 'glorious'];
export const REQUIRED_PARTS: readonly PartKey[] = ['joyful', 'sorrowful', 'glorious'];

export interface Novena {
  id: string;
  intention: string;
  startDate: IsoDate;
  createdAt: string;
  /** Odmówione części, kluczem jest numer dnia (1–54). */
  progress: Record<number, PartKey[]>;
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

export function partsDone(novena: Novena, day: number): readonly PartKey[] {
  return novena.progress[day] ?? [];
}

/** Części pokazywane danego dnia: obowiązkowe + światła (gdy włączona lub już zaznaczona). */
export function visibleParts(novena: Novena, day: number, includeLuminous: boolean): PartKey[] {
  const done = partsDone(novena, day);
  return PART_ORDER.filter((part) => part !== 'luminous' || includeLuminous || done.includes('luminous'));
}

export function requiredDoneCount(novena: Novena, day: number): number {
  const done = partsDone(novena, day);
  return REQUIRED_PARTS.filter((part) => done.includes(part)).length;
}

export function isDayComplete(novena: Novena, day: number): boolean {
  return requiredDoneCount(novena, day) === REQUIRED_PARTS.length;
}

export function dayStatus(novena: Novena, day: number, today: IsoDate): DayStatus {
  if (isDayComplete(novena, day)) return 'complete';
  if (requiredDoneCount(novena, day) > 0) return 'partial';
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
 * data zawsze odpowiada jakiemuś dniu nowenny), po którym nie odhaczono jeszcze żadnej części.
 * Inaczej już odmówione dni „zmieniłyby” daty – takie zaległości uzupełnia się ręcznie.
 */
export function canShiftFrom(novena: Novena, day: number, today: IsoDate): boolean {
  if (day < 1 || day > TOTAL_DAYS || isDayComplete(novena, day) || dateOfDay(novena, day) >= today) return false;
  return DAY_NUMBERS.every((later) => later <= day || partsDone(novena, later).length === 0);
}

/** Czy wolno odhaczać części danego dnia (nie można „modlić się na zapas”). */
export function isDayEditable(novena: Novena, day: number, today: IsoDate): boolean {
  return dateOfDay(novena, day) <= today;
}
