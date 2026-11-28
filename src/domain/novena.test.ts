import { describe, expect, it } from 'vitest';
import { addDays, daysBetween, formatLong, isIsoDate } from './dates';
import {
  canShiftFrom,
  completedDaysCount,
  dateOfDay,
  dayStatus,
  endDate,
  isDayEditable,
  overdueDays,
  phaseOf,
  positionOn,
  type Novena,
} from './novena';
import {
  archiveActive,
  createInitialState,
  setPart,
  shiftDatesFrom,
  startNovena,
  togglePart,
  undoLastShift,
  type AppState,
} from './state';
import { createBackup, parseBackup, parseStoredState } from './validation';

function stateWithNovena(startDate = '2026-11-01'): AppState {
  return startNovena(createInitialState(), {
    id: 'n1',
    intention: '  O zdrowie dla mamy  ',
    startDate,
    now: '2026-11-01T08:00:00.000Z',
  });
}

function active(state: AppState): Novena {
  if (!state.active) throw new Error('brak aktywnej nowenny');
  return state.active;
}

function completeDay(state: AppState, day: number): AppState {
  return ['joyful', 'sorrowful', 'glorious'].reduce(
    (s, part) => setPart(s, day, part as 'joyful', true),
    state,
  );
}

describe('dates', () => {
  it('validates ISO dates strictly', () => {
    expect(isIsoDate('2026-02-28')).toBe(true);
    expect(isIsoDate('2026-02-30')).toBe(false);
    expect(isIsoDate('2026-2-3')).toBe(false);
    expect(isIsoDate(20260228)).toBe(false);
  });

  it('adds days across DST and year boundaries', () => {
    expect(addDays('2026-03-28', 1)).toBe('2026-03-29');
    expect(addDays('2026-03-29', 1)).toBe('2026-03-30');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(daysBetween('2026-10-24', '2026-10-26')).toBe(2);
  });

  it('formats dates in Polish', () => {
    expect(formatLong('2026-11-28')).toBe('sobota, 28 listopada 2026');
  });
});

describe('schedule', () => {
  it('computes 54 consecutive days split into two phases', () => {
    const novena = active(stateWithNovena());
    expect(dateOfDay(novena, 1)).toBe('2026-11-01');
    expect(dateOfDay(novena, 27)).toBe('2026-11-27');
    expect(dateOfDay(novena, 28)).toBe('2026-11-28');
    expect(endDate(novena)).toBe('2026-12-24');
    expect(phaseOf(27)).toBe('plea');
    expect(phaseOf(28)).toBe('thanks');
  });

  it('locates today within the novena', () => {
    const novena = active(stateWithNovena());
    expect(positionOn(novena, '2026-10-29')).toEqual({ kind: 'before', daysUntilStart: 3 });
    expect(positionOn(novena, '2026-11-14')).toEqual({ kind: 'active', day: 14 });
    expect(positionOn(novena, '2026-12-24')).toEqual({ kind: 'active', day: 54 });
    expect(positionOn(novena, '2026-12-25')).toEqual({ kind: 'after' });
  });

  it('trims the intention on start', () => {
    expect(active(stateWithNovena()).intention).toBe('O zdrowie dla mamy');
  });
});

describe('progress', () => {
  it('marks a day complete only when all three required parts are done', () => {
    let state = stateWithNovena();
    state = togglePart(state, 1, 'joyful');
    state = togglePart(state, 1, 'luminous');
    expect(dayStatus(active(state), 1, '2026-11-01')).toBe('partial');
    state = togglePart(state, 1, 'sorrowful');
    state = togglePart(state, 1, 'glorious');
    expect(dayStatus(active(state), 1, '2026-11-01')).toBe('complete');
    expect(completedDaysCount(active(state))).toBe(1);
  });

  it('does not require the optional luminous part', () => {
    const state = completeDay(stateWithNovena(), 5);
    expect(active(state).progress[5]).toEqual(['joyful', 'sorrowful', 'glorious']);
    expect(dayStatus(active(state), 5, '2026-11-10')).toBe('complete');
  });

  it('toggling a part twice removes the day entry', () => {
    let state = togglePart(stateWithNovena(), 3, 'joyful');
    state = togglePart(state, 3, 'joyful');
    expect(active(state).progress[3]).toBeUndefined();
  });

  it('distinguishes open, missed and future days', () => {
    const novena = active(stateWithNovena());
    expect(dayStatus(novena, 10, '2026-11-10')).toBe('open');
    expect(dayStatus(novena, 9, '2026-11-10')).toBe('missed');
    expect(dayStatus(novena, 11, '2026-11-10')).toBe('future');
    expect(isDayEditable(novena, 11, '2026-11-10')).toBe(false);
  });
});

describe('shifting dates', () => {
  it('moves the missed day and everything after it by one day', () => {
    let state = stateWithNovena();
    for (let day = 1; day <= 13; day++) state = completeDay(state, day);
    const today = '2026-11-15'; // dzień 14 (14 listopada) został opuszczony
    expect(overdueDays(active(state), today)).toEqual([14]);
    expect(canShiftFrom(active(state), 14, today)).toBe(true);

    state = shiftDatesFrom(state, 14);
    const novena = active(state);
    expect(dateOfDay(novena, 13)).toBe('2026-11-13');
    expect(dateOfDay(novena, 14)).toBe('2026-11-15');
    expect(endDate(novena)).toBe('2026-12-25');
    expect(positionOn(novena, today)).toEqual({ kind: 'active', day: 14 });
    expect(overdueDays(novena, today)).toEqual([]);

    expect(endDate(active(undoLastShift(state)))).toBe('2026-12-24');
  });

  it('refuses to shift a missed day once later days already have progress', () => {
    let state = stateWithNovena();
    for (let day = 1; day <= 20; day++) if (day !== 12) state = completeDay(state, day);
    const today = '2026-11-21';
    expect(overdueDays(active(state), today)).toEqual([12]);
    expect(canShiftFrom(active(state), 12, today)).toBe(false);
  });

  it('allows shifting a partially prayed day at the frontier', () => {
    let state = stateWithNovena();
    for (let day = 1; day <= 12; day++) state = completeDay(state, day);
    state = setPart(state, 13, 'joyful', true);
    expect(canShiftFrom(active(state), 13, '2026-11-15')).toBe(true);
    expect(canShiftFrom(active(state), 14, '2026-11-15')).toBe(true);
  });

  it('refuses to shift today, future or completed days', () => {
    const state = completeDay(stateWithNovena(), 2);
    const novena = active(state);
    expect(canShiftFrom(novena, 10, '2026-11-10')).toBe(false);
    expect(canShiftFrom(novena, 12, '2026-11-10')).toBe(false);
    expect(canShiftFrom(novena, 2, '2026-11-10')).toBe(false);
    expect(active(shiftDatesFrom(state, 2)).shifts).toEqual([]);
  });
});

describe('archive', () => {
  it('moves the active novena to the archive', () => {
    const state = archiveActive(stateWithNovena(), '2026-12-25T10:00:00.000Z');
    expect(state.active).toBeNull();
    expect(state.archive[0]?.id).toBe('n1');
    expect(state.archive[0]?.archivedAt).toBe('2026-12-25T10:00:00.000Z');
  });
});

describe('storage parsing', () => {
  it('falls back to the initial state for missing or corrupted data', () => {
    expect(parseStoredState(null)).toEqual(createInitialState());
    expect(parseStoredState('{nie json')).toEqual(createInitialState());
    expect(parseStoredState('"tekst"')).toEqual(createInitialState());
  });

  it('drops invalid fields but keeps valid ones', () => {
    const state = parseStoredState(
      JSON.stringify({
        active: {
          id: 'x',
          intention: 42,
          startDate: '2026-11-01',
          progress: { '1': ['joyful', 'joyful', 'hacked'], '99': ['joyful'], '2': 'zle' },
          shifts: [3, 0, 'a', 70],
        },
        archive: [{ id: 'bez-daty' }],
        settings: { theme: 'neon', includeLuminous: true, prayerFontSize: 9 },
      }),
    );
    expect(state.active).toMatchObject({
      intention: '',
      progress: { 1: ['joyful'] },
      shifts: [3],
    });
    expect(state.archive).toEqual([]);
    expect(state.settings).toMatchObject({ theme: 'system', includeLuminous: true, prayerFontSize: 1 });
  });

  it('round-trips a backup', () => {
    const state = completeDay(stateWithNovena(), 1);
    const json = JSON.stringify(createBackup(state, '2026-11-02T00:00:00.000Z'));
    const result = parseBackup(json);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.backup.data).toEqual(state);
  });

  it('rejects foreign or broken backups with a readable message', () => {
    expect(parseBackup('nope')).toMatchObject({ ok: false });
    expect(parseBackup('{"app":"inna","data":{}}')).toMatchObject({ ok: false });
    expect(parseBackup('{"app":"nowenna-pompejanska","version":1,"data":{"active":{"id":1}}}')).toMatchObject({
      ok: false,
    });
  });
});
