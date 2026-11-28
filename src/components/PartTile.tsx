import { Check, Cross, Crown, Star, Sun, type LucideIcon } from 'lucide-react';
import { ROSARY_PARTS } from '../data/prayers';
import type { PartKey, Phase } from '../domain/novena';
import { PHASE_STYLES, cx } from './ui';

export const PART_ICONS: Record<PartKey, LucideIcon> = {
  joyful: Star,
  luminous: Sun,
  sorrowful: Cross,
  glorious: Crown,
};

/** Duży kafelek-checkbox jednej części różańca, wygodny pod kciuk. */
export function PartTile({
  part,
  phase,
  done,
  disabled,
  compact,
  onToggle,
}: {
  part: PartKey;
  phase: Phase;
  done: boolean;
  disabled?: boolean;
  compact?: boolean;
  onToggle: () => void;
}) {
  const info = ROSARY_PARTS[part];
  const Icon = PART_ICONS[part];
  const styles = PHASE_STYLES[phase];

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={done}
      disabled={disabled}
      onClick={onToggle}
      className={cx(
        'flex w-full items-center gap-4 rounded-2xl border text-left transition duration-200 active:scale-[0.985] disabled:active:scale-100',
        compact ? 'min-h-16 px-3 py-2.5' : 'min-h-20 px-4 py-3',
        done ? cx(styles.fill, 'border-transparent shadow-sm') : 'border-line bg-surface hover:bg-sunken',
        disabled && !done && 'opacity-60',
      )}
    >
      <span
        aria-hidden
        className={cx(
          'flex shrink-0 items-center justify-center rounded-full',
          compact ? 'size-10' : 'size-12',
          done ? 'bg-white/15' : styles.soft,
        )}
      >
        <Icon className={compact ? 'size-5' : 'size-6'} strokeWidth={1.75} />
      </span>
      <span className="min-w-0 flex-1">
        <span className={cx('block font-semibold', compact ? 'text-base' : 'text-lg')}>
          Część {info.name.toLowerCase()}
        </span>
        <span className={cx('block text-sm', done ? 'opacity-80' : 'text-muted')}>
          {info.optional ? 'Nieobowiązkowa' : info.mysteriesTitle}
        </span>
      </span>
      <span
        aria-hidden
        className={cx(
          'flex size-8 shrink-0 items-center justify-center rounded-full border-2 transition',
          done ? 'border-on-accent/80 bg-on-accent/15' : 'border-line',
        )}
      >
        {done && <Check className="size-5" strokeWidth={2.5} />}
      </span>
    </button>
  );
}
