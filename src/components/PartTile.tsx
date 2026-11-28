import { Check, Cross, Crown, Star, Sun, type LucideIcon } from 'lucide-react';
import { ROSARY_PARTS } from '../data/prayers';
import { DECADE_NUMBERS, DECADES_PER_PART, type PartKey, type Phase } from '../domain/novena';
import { PHASE_STYLES, cx } from './ui';

export const PART_ICONS: Record<PartKey, LucideIcon> = {
  joyful: Star,
  luminous: Sun,
  sorrowful: Cross,
  glorious: Crown,
};

/**
 * Kafelek jednej części różańca: nagłówek zaznacza/czyści całą część,
 * a 5 „paciorków” pod spodem to pojedyncze dziesiątki.
 */
export function PartTile({
  part,
  phase,
  decades,
  disabled,
  compact,
  onTogglePart,
  onToggleDecade,
}: {
  part: PartKey;
  phase: Phase;
  /** Odmówione dziesiątki (1–5). */
  decades: readonly number[];
  disabled?: boolean;
  compact?: boolean;
  onTogglePart: () => void;
  onToggleDecade: (decade: number) => void;
}) {
  const info = ROSARY_PARTS[part];
  const Icon = PART_ICONS[part];
  const styles = PHASE_STYLES[phase];
  const count = decades.length;
  const complete = count === DECADES_PER_PART;
  const nextDecade = DECADE_NUMBERS.find((d) => !decades.includes(d));
  const nextMystery = nextDecade !== undefined ? info.mysteries[nextDecade - 1] : undefined;

  const subtitle = complete
    ? info.mysteriesTitle
    : count > 0 && nextMystery
      ? `Dalej: ${nextDecade}. ${nextMystery.title}`
      : info.optional
        ? 'Nieobowiązkowa'
        : info.mysteriesTitle;

  return (
    <div
      className={cx(
        'rounded-2xl border transition duration-200',
        complete ? cx(styles.fill, 'border-transparent shadow-sm') : 'border-line bg-surface',
        disabled && !complete && 'opacity-60',
      )}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={complete ? true : count > 0 ? 'mixed' : false}
        aria-label={`Część ${info.name.toLowerCase()}: ${count} z ${DECADES_PER_PART} dziesiątków`}
        disabled={disabled}
        onClick={onTogglePart}
        className={cx(
          'flex w-full items-center gap-4 rounded-t-2xl text-left transition active:scale-[0.985] disabled:active:scale-100',
          compact ? 'px-3 pt-2.5 pb-1.5' : 'px-4 pt-3 pb-2',
          !complete && !disabled && 'hover:bg-sunken/60',
        )}
      >
        <span
          aria-hidden
          className={cx(
            'flex shrink-0 items-center justify-center rounded-full',
            compact ? 'size-10' : 'size-12',
            complete ? 'bg-white/15' : styles.soft,
          )}
        >
          <Icon className={compact ? 'size-5' : 'size-6'} strokeWidth={1.75} />
        </span>
        <span className="min-w-0 flex-1">
          <span className={cx('block font-semibold', compact ? 'text-base' : 'text-lg')}>
            Część {info.name.toLowerCase()}
          </span>
          <span className={cx('block truncate text-sm', complete ? 'opacity-80' : 'text-muted')}>{subtitle}</span>
        </span>
        <span
          aria-hidden
          className={cx(
            'flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold transition',
            complete ? 'border-on-accent/80 bg-on-accent/15' : count > 0 ? cx('border-current', styles.ink) : 'border-line',
          )}
        >
          {complete ? <Check className="size-5" strokeWidth={2.5} /> : count > 0 ? `${count}/5` : null}
        </span>
      </button>

      <div
        role="group"
        aria-label={`Dziesiątki – część ${info.name.toLowerCase()}`}
        className={compact ? 'px-3 pt-1 pb-3' : 'px-4 pt-1 pb-4'}
      >
        <div className="relative flex items-center justify-between">
          {!complete && <span aria-hidden className="absolute inset-x-4 top-1/2 h-px bg-line" />}
          {DECADE_NUMBERS.map((decade) => {
            const done = decades.includes(decade);
            const mystery = info.mysteries[decade - 1];
            return (
              <button
                key={decade}
                type="button"
                role="checkbox"
                aria-checked={done}
                aria-label={`Dziesiątek ${decade}: ${mystery?.title ?? ''}`}
                title={mystery?.title}
                disabled={disabled}
                onClick={() => onToggleDecade(decade)}
                className={cx(
                  'relative flex items-center justify-center rounded-full text-sm font-semibold transition active:scale-90 disabled:active:scale-100',
                  compact ? 'size-10' : 'size-11',
                  complete
                    ? 'bg-on-accent/20 text-on-accent'
                    : done
                      ? styles.fill
                      : 'border-2 border-line bg-surface text-muted hover:border-muted/60',
                )}
              >
                {decade}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
