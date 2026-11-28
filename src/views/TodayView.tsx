import { ArrowRight, BookOpen, CalendarClock, CheckCircle2, Hourglass } from 'lucide-react';
import { IntentionCard } from '../components/IntentionCard';
import { NovenaProgress } from '../components/NovenaProgress';
import { PartTile } from '../components/PartTile';
import type { ConfirmRequest } from '../components/Sheet';
import { Button, Card, PHASE_STYLES, PhaseBadge, cx } from '../components/ui';
import { CLOSING_INVOCATION, CLOSING_PRAYERS, OPENING_FORMULA } from '../data/prayers';
import { formatLong, formatMedium, type IsoDate } from '../domain/dates';
import {
  REQUIRED_DECADES,
  canShiftFrom,
  decadesDone,
  TOTAL_DAYS,
  endDate,
  isDayComplete,
  isNovenaComplete,
  overdueDays,
  phaseOf,
  positionOn,
  requiredDecadesDone,
  visibleParts,
  type Novena,
} from '../domain/novena';
import type { Settings } from '../domain/state';
import type { Tab } from '../hooks/useHashTab';
import type { NovenaActions } from '../hooks/useNovenaStorage';

function listDays(days: number[]): string {
  const shown = days.slice(0, 6).join(', ');
  return days.length > 6 ? `${shown} i ${days.length - 6} innych` : shown;
}

export function TodayView({
  novena,
  settings,
  today,
  actions,
  requestConfirm,
  goTo,
}: {
  novena: Novena;
  settings: Settings;
  today: IsoDate;
  actions: NovenaActions;
  requestConfirm: (request: ConfirmRequest) => void;
  goTo: (tab: Tab) => void;
}) {
  const position = positionOn(novena, today);
  const overdue = overdueDays(novena, today);
  const complete = isNovenaComplete(novena);

  const archive = () =>
    requestConfirm({
      title: 'Zakończyć nowennę?',
      message: (
        <p>
          Nowenna trafi do archiwum (znajdziesz ją w Ustawieniach), a potem możesz rozpocząć kolejną.
        </p>
      ),
      confirmLabel: 'Zarchiwizuj',
      onConfirm: actions.archiveActive,
    });

  const completion = complete && (
    <Card tone="gold" className="text-center">
      <CheckCircle2 className="mx-auto mb-2 size-9 text-gold-ink" strokeWidth={1.5} />
      <h2 className="font-serif text-2xl font-semibold text-ink">Nowenna ukończona</h2>
      <p className="mx-auto mt-2 max-w-sm leading-relaxed text-muted">
        Wszystkie {TOTAL_DAYS} dni zostały odmówione. Królowo Różańca Świętego, dziękujemy!
      </p>
      <Button variant="primary" className="mt-4 w-full" onClick={archive}>
        Zarchiwizuj i rozpocznij nową
      </Button>
    </Card>
  );

  const overdueNotice = overdue.length > 0 && (
    <Card tone="gold">
      <div className="flex gap-3">
        <CalendarClock className="mt-0.5 size-5 shrink-0 text-gold-ink" />
        <div className="min-w-0 flex-1">
          <p className="font-medium text-ink">
            {overdue.length === 1 ? `Dzień ${overdue[0]} czeka na uzupełnienie` : `Nieukończone dni: ${listDays(overdue)}`}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {overdue.some((day) => canShiftFrom(novena, day, today))
              ? 'Możesz dopisać odmówione dziesiątki w kalendarzu albo przesunąć daty o jeden dzień.'
              : 'Możesz dopisać odmówione dziesiątki w kalendarzu – bez rozpoczynania nowenny od nowa.'}
          </p>
          <button
            type="button"
            onClick={() => goTo('kalendarz')}
            className="mt-2 -ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 font-medium text-gold-ink hover:bg-gold/15"
          >
            Otwórz kalendarz <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </Card>
  );

  if (position.kind === 'before') {
    return (
      <div className="space-y-4">
        <Card className="text-center">
          <Hourglass className="mx-auto mb-2 size-8 text-gold-ink" strokeWidth={1.5} />
          <h2 className="font-serif text-2xl font-semibold text-ink">
            {position.daysUntilStart === 1 ? 'Nowenna zaczyna się jutro' : `Do rozpoczęcia: ${position.daysUntilStart} dni`}
          </h2>
          <p className="mt-2 text-muted">
            Dzień 1 przypada na {formatLong(novena.startDate)}.
            <br />
            Ostatni dzień: {formatMedium(endDate(novena))}.
          </p>
        </Card>
        <IntentionCard intention={novena.intention} onSave={actions.setIntention} />
        <PrayerHint onOpen={() => goTo('modlitwy')} phase="plea" />
      </div>
    );
  }

  if (position.kind === 'after') {
    return (
      <div className="space-y-4">
        {completion || (
          <Card className="text-center">
            <h2 className="font-serif text-2xl font-semibold text-ink">Czas nowenny dobiegł końca</h2>
            <p className="mx-auto mt-2 max-w-sm leading-relaxed text-muted">
              Ostatni dzień przypadał na {formatMedium(endDate(novena))}. Uzupełnij brakujące dni w kalendarzu
              lub zarchiwizuj nowennę.
            </p>
            <Button className="mt-4 w-full" onClick={archive}>
              Zarchiwizuj nowennę
            </Button>
          </Card>
        )}
        {!complete && overdueNotice}
        <IntentionCard intention={novena.intention} onSave={actions.setIntention} />
        <Card>
          <NovenaProgress novena={novena} today={today} currentDay={null} />
        </Card>
      </div>
    );
  }

  const day = position.day;
  const phase = phaseOf(day);
  const dayComplete = isDayComplete(novena, day);

  return (
    <div className="space-y-4">
      {completion}

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <PhaseBadge phase={phase} />
          <span className="text-sm text-muted first-letter:uppercase">{formatLong(today)}</span>
        </div>
        <p className="mt-3 font-serif text-4xl font-semibold tracking-tight text-ink">
          Dzień {day} <span className="text-2xl font-normal text-muted">z {TOTAL_DAYS}</span>
        </p>
        <div className="mt-5">
          <NovenaProgress novena={novena} today={today} currentDay={day} />
        </div>
      </Card>

      <IntentionCard intention={novena.intention} onSave={actions.setIntention} />

      {overdueNotice}

      <section aria-labelledby="today-parts">
        <div className="mb-3 flex items-baseline justify-between px-1">
          <h2 id="today-parts" className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">
            Dzisiejszy różaniec
          </h2>
          <span className={cx('text-sm font-medium', dayComplete ? PHASE_STYLES[phase].ink : 'text-muted')}>
            {requiredDecadesDone(novena, day)} z {REQUIRED_DECADES} dziesiątków
          </span>
        </div>
        <div className="space-y-3">
          {visibleParts(novena, day, settings.includeLuminous).map((part) => (
            <PartTile
              key={part}
              part={part}
              phase={phase}
              decades={decadesDone(novena, day, part)}
              onTogglePart={() => actions.togglePart(day, part)}
              onToggleDecade={(decade) => actions.toggleDecade(day, part, decade)}
            />
          ))}
        </div>
        <div aria-live="polite" className="mt-4 min-h-6 text-center">
          {dayComplete ? (
            <div className={cx('flex flex-col items-center gap-1', PHASE_STYLES[phase].ink)}>
              <CheckCircle2 className="size-6" strokeWidth={1.75} />
              <p className="font-serif text-lg font-semibold">Dzień {day} ukończony</p>
              <p className="font-serif text-muted italic">Bogu niech będą dzięki.</p>
            </div>
          ) : (
            <p className="text-sm text-muted">Zaznacz odmówiony dziesiątek albo dotknij nazwy, by zaznaczyć całą część.</p>
          )}
        </div>
      </section>

      <PrayerHint onOpen={() => goTo('modlitwy')} phase={phase} />
    </div>
  );
}

function PrayerHint({ phase, onOpen }: { phase: 'plea' | 'thanks'; onOpen: () => void }) {
  return (
    <Card>
      <p className="text-sm text-muted">Na początku (raz dziennie): znak krzyża, intencja i akt strzelisty</p>
      <p className="mt-1 font-serif text-lg leading-relaxed text-ink italic">„{OPENING_FORMULA}”</p>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Po 15 tajemnicach: Pod Twoją obronę,{' '}
        <span className="font-medium text-ink">{CLOSING_PRAYERS[phase].title.toLowerCase()}</span>, trzykrotnie
        „{CLOSING_INVOCATION}” i znak krzyża.
      </p>
      <button
        type="button"
        onClick={onOpen}
        className="mt-2 -ml-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 font-medium text-plea-ink hover:bg-sunken"
      >
        <BookOpen className="size-4" /> Otwórz modlitwy
      </button>
    </Card>
  );
}
