import { useState } from 'react';
import { CalendarPlus, Check, Undo2 } from 'lucide-react';
import { PartTile } from '../components/PartTile';
import { Sheet, type ConfirmRequest } from '../components/Sheet';
import { Button, Card, PHASE_STYLES, PhaseBadge, cx } from '../components/ui';
import { addDays, formatLong, formatMedium, formatShort, type IsoDate } from '../domain/dates';
import {
  DAY_NUMBERS,
  PLEA_DAYS,
  REQUIRED_DECADES,
  TOTAL_DAYS,
  canShiftFrom,
  completedDaysCount,
  dateOfDay,
  dayStatus,
  endDate,
  isDayComplete,
  isDayEditable,
  overdueDays,
  decadesDone,
  phaseOf,
  requiredDecadesDone,
  visibleParts,
  type DayStatus,
  type Novena,
  type Phase,
} from '../domain/novena';
import type { Settings } from '../domain/state';
import type { NovenaActions } from '../hooks/useNovenaStorage';

const STATUS_LABELS: Record<DayStatus, string> = {
  complete: 'ukończony',
  partial: 'w trakcie',
  open: 'dzisiaj, jeszcze nie rozpoczęty',
  missed: 'nieuzupełniony',
  future: 'przyszły',
};

function cellClasses(status: DayStatus, phase: Phase): string {
  switch (status) {
    case 'complete':
      return PHASE_STYLES[phase].fill;
    case 'partial':
      return cx(PHASE_STYLES[phase].soft, 'border border-current/25');
    case 'open':
      return 'border border-line bg-surface text-ink';
    case 'missed':
      return 'border border-dashed border-muted/50 text-muted';
    case 'future':
      return 'bg-sunken/60 text-muted';
  }
}

function shiftConfirmation(novena: Novena, actions: NovenaActions, requestConfirm: (r: ConfirmRequest) => void) {
  return (day: number) => {
    const newEnd = addDays(endDate(novena), 1);
    requestConfirm({
      title: 'Przesunąć daty o +1 dzień?',
      message: (
        <>
          <p>
            Dni od {day}. do {TOTAL_DAYS}. wypadną o jeden dzień później. Dzień {day}. przypadnie na{' '}
            {formatLong(addDays(dateOfDay(novena, day), 1))}, a nowenna zakończy się {formatMedium(newEnd)}.
          </p>
          <p>Zaznaczone już części pozostaną bez zmian. Przesunięcie można cofnąć.</p>
        </>
      ),
      confirmLabel: 'Przesuń daty',
      onConfirm: () => actions.shiftDatesFrom(day),
    });
  };
}

export function CalendarView({
  novena,
  settings,
  today,
  actions,
  requestConfirm,
}: {
  novena: Novena;
  settings: Settings;
  today: IsoDate;
  actions: NovenaActions;
  requestConfirm: (request: ConfirmRequest) => void;
}) {
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const overdue = overdueDays(novena, today);
  const firstShiftable = overdue.find((day) => canShiftFrom(novena, day, today));
  const confirmShift = shiftConfirmation(novena, actions, requestConfirm);

  return (
    <div className="space-y-4">
      <Card>
        <dl className="grid grid-cols-2 gap-4">
          <div>
            <dt className="text-sm text-muted">Rozpoczęcie</dt>
            <dd className="mt-0.5 font-medium text-ink">{formatMedium(novena.startDate)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Zakończenie</dt>
            <dd className="mt-0.5 font-medium text-ink">{formatMedium(endDate(novena))}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-sm text-muted">Ukończone dni</dt>
            <dd className="mt-0.5 font-medium text-ink">
              {completedDaysCount(novena)} z {TOTAL_DAYS}
            </dd>
          </div>
        </dl>

        {(firstShiftable !== undefined || novena.shifts.length > 0) && (
          <div className="mt-4 space-y-2 border-t border-line pt-4">
            {firstShiftable !== undefined && (
              <>
                <p className="text-sm leading-relaxed text-muted">
                  Opuszczony dzień? Uzupełnij go (dotknij dnia w siatce) albo przesuń daty od dnia {firstShiftable}. –
                  nowenna wydłuży się wtedy o jeden dzień.
                </p>
                <Button className="w-full" onClick={() => confirmShift(firstShiftable)}>
                  <CalendarPlus className="size-5" /> Przesuń daty o +1 dzień
                </Button>
              </>
            )}
            {novena.shifts.length > 0 && (
              <Button variant="ghost" className="w-full text-sm" onClick={actions.undoLastShift}>
                <Undo2 className="size-4" /> Cofnij ostatnie przesunięcie
                <span className="text-muted">(łącznie: +{novena.shifts.length})</span>
              </Button>
            )}
          </div>
        )}
      </Card>

      <Legend />

      <DayGrid
        title="Część błagalna"
        range="dni 1–27"
        days={DAY_NUMBERS.slice(0, PLEA_DAYS)}
        novena={novena}
        today={today}
        onSelect={setSelectedDay}
      />
      <DayGrid
        title="Część dziękczynna"
        range="dni 28–54"
        days={DAY_NUMBERS.slice(PLEA_DAYS)}
        novena={novena}
        today={today}
        onSelect={setSelectedDay}
      />

      <DaySheet
        day={selectedDay}
        novena={novena}
        settings={settings}
        today={today}
        actions={actions}
        onShift={(day) => {
          setSelectedDay(null);
          confirmShift(day);
        }}
        onClose={() => setSelectedDay(null)}
      />
    </div>
  );
}

function Legend() {
  const items: { label: string; className: string }[] = [
    { label: 'Ukończony', className: 'bg-plea' },
    { label: 'W trakcie', className: 'bg-plea-soft border border-plea/25' },
    { label: 'Dzisiaj', className: 'bg-surface ring-2 ring-gold' },
    { label: 'Nieuzupełniony', className: 'border border-dashed border-muted/60' },
    { label: 'Przyszły', className: 'bg-sunken' },
  ];
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2 px-1 text-sm text-muted" aria-label="Legenda">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2">
          <span aria-hidden className={cx('inline-block size-4 rounded-md', item.className)} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

function DayGrid({
  title,
  range,
  days,
  novena,
  today,
  onSelect,
}: {
  title: string;
  range: string;
  days: readonly number[];
  novena: Novena;
  today: IsoDate;
  onSelect: (day: number) => void;
}) {
  const completed = days.filter((day) => isDayComplete(novena, day)).length;
  const phase = phaseOf(days[0] ?? 1);

  return (
    <Card>
      <div className="mb-4 flex items-baseline justify-between gap-2">
        <h2 className={cx('font-serif text-xl font-semibold', PHASE_STYLES[phase].ink)}>
          {title} <span className="font-sans text-sm font-normal text-muted">· {range}</span>
        </h2>
        <span className="text-sm text-muted">
          {completed}/{days.length}
        </span>
      </div>
      <ol className="grid grid-cols-6 gap-2 sm:grid-cols-9">
        {days.map((day) => {
          const status = dayStatus(novena, day, today);
          const date = dateOfDay(novena, day);
          const isToday = date === today;
          const count = requiredDecadesDone(novena, day);
          return (
            <li key={day}>
              <button
                type="button"
                onClick={() => onSelect(day)}
                aria-label={`Dzień ${day}, ${formatLong(date)}: ${isToday ? 'dzisiaj, ' : ''}${STATUS_LABELS[status]}${
                  status === 'partial' ? ` (${count} z ${REQUIRED_DECADES} dziesiątków)` : ''
                }`}
                className={cx(
                  'flex h-16 w-full flex-col items-center justify-center gap-0.5 rounded-xl transition active:scale-95',
                  cellClasses(status, phase),
                  isToday && 'ring-2 ring-gold ring-offset-2 ring-offset-surface',
                )}
              >
                <span className="text-base leading-none font-semibold">{day}</span>
                <span className="text-[0.6875rem] leading-tight opacity-80">{formatShort(date)}</span>
                <span aria-hidden className="flex h-3 items-center text-[0.625rem] leading-none font-semibold">
                  {status === 'complete' ? <Check className="size-3" strokeWidth={3} /> : status === 'partial' ? `${count}/${REQUIRED_DECADES}` : ''}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

function DaySheet({
  day,
  onClose,
  ...bodyProps
}: {
  day: number | null;
  novena: Novena;
  settings: Settings;
  today: IsoDate;
  actions: NovenaActions;
  onShift: (day: number) => void;
  onClose: () => void;
}) {
  return (
    <Sheet
      open={day !== null}
      onClose={onClose}
      title={day !== null ? `Dzień ${day} z ${TOTAL_DAYS}` : ''}
      subtitle={
        day !== null && <span className="first-letter:uppercase">{formatLong(dateOfDay(bodyProps.novena, day))}</span>
      }
    >
      {day !== null && <DaySheetBody day={day} {...bodyProps} />}
    </Sheet>
  );
}

function DaySheetBody({
  day,
  novena,
  settings,
  today,
  actions,
  onShift,
}: {
  day: number;
  novena: Novena;
  settings: Settings;
  today: IsoDate;
  actions: NovenaActions;
  onShift: (day: number) => void;
}) {
  const phase = phaseOf(day);
  const date = dateOfDay(novena, day);
  const editable = isDayEditable(novena, day, today);
  const count = requiredDecadesDone(novena, day);
  const complete = count === REQUIRED_DECADES;

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-2">
        <PhaseBadge phase={phase} />
        <span className={cx('text-sm font-medium', complete ? PHASE_STYLES[phase].ink : 'text-muted')}>
          {complete ? 'Dzień ukończony' : `${count} z ${REQUIRED_DECADES} dziesiątków`}
        </span>
      </div>

      {!editable && (
        <p className="mb-4 rounded-xl bg-sunken px-4 py-3 text-sm leading-relaxed text-muted">
          Ten dzień jeszcze nie nadszedł. Dziesiątki będzie można zaznaczyć od {formatMedium(date)}.
        </p>
      )}

      <div className="space-y-2.5">
        {visibleParts(novena, day, settings.includeLuminous).map((part) => (
          <PartTile
            key={part}
            compact
            part={part}
            phase={phase}
            decades={decadesDone(novena, day, part)}
            disabled={!editable}
            onTogglePart={() => actions.togglePart(day, part)}
            onToggleDecade={(decade) => actions.toggleDecade(day, part, decade)}
          />
        ))}
      </div>

      {canShiftFrom(novena, day, today) && (
        <div className="mt-5 border-t border-line pt-4">
          <p className="mb-3 text-sm leading-relaxed text-muted">
            Nie udało się odmówić tego dnia? Zamiast go uzupełniać, możesz przesunąć daty – nowenna wydłuży się o
            jeden dzień.
          </p>
          <Button className="w-full" onClick={() => onShift(day)}>
            <CalendarPlus className="size-5" /> Przesuń daty od dnia {day}. o +1
          </Button>
        </div>
      )}
    </>
  );
}
