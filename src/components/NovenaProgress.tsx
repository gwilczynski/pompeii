import { Fragment } from 'react';
import type { IsoDate } from '../domain/dates';
import {
  DAY_NUMBERS,
  PLEA_DAYS,
  TOTAL_DAYS,
  completedDaysCount,
  dayStatus,
  phaseOf,
  type Novena,
} from '../domain/novena';
import { PHASE_STYLES, cx } from './ui';

/** Pasek postępu z 54 „paciorków” i wyraźną granicą między dniem 27. a 28. */
export function NovenaProgress({
  novena,
  today,
  currentDay,
}: {
  novena: Novena;
  today: IsoDate;
  currentDay: number | null;
}) {
  const completed = completedDaysCount(novena);

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-2 text-sm">
        <span className="text-muted">Postęp nowenny</span>
        <span className="font-medium text-ink">
          {completed} z {TOTAL_DAYS} dni
        </span>
      </div>
      <div
        role="img"
        aria-label={`Ukończono ${completed} z ${TOTAL_DAYS} dni nowenny`}
        className="flex h-4 items-center gap-[2px]"
      >
        {DAY_NUMBERS.map((day) => {
          const status = dayStatus(novena, day, today);
          const styles = PHASE_STYLES[phaseOf(day)];
          const isCurrent = day === currentDay;
          return (
            <Fragment key={day}>
              {day === PLEA_DAYS + 1 && <span aria-hidden className="mx-1 h-4 w-[3px] shrink-0 rounded-full bg-gold" />}
              <span
                className={cx(
                  'min-w-0 flex-1 rounded-full transition-colors',
                  isCurrent ? 'h-4' : 'h-2.5',
                  status === 'complete' ? styles.bead : status === 'partial' ? styles.beadPartial : 'bg-sunken',
                  isCurrent && status !== 'complete' && 'ring-1 ring-gold ring-inset',
                )}
              />
            </Fragment>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted">
        <span>Błagalna · dni 1–27</span>
        <span>Dziękczynna · dni 28–54</span>
      </div>
    </div>
  );
}
