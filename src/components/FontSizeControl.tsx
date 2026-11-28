import { Minus, Plus } from 'lucide-react';
import { FONT_SCALE_STEPS } from '../domain/state';
import { cx } from './ui';

/** Klasy rozmiaru tekstu modlitw dla kolejnych stopni powiększenia. */
export const PRAYER_TEXT_SIZES = ['text-base', 'text-lg', 'text-xl', 'text-2xl'] as const;

export function prayerTextSize(step: number): string {
  return PRAYER_TEXT_SIZES[Math.min(Math.max(step, 0), PRAYER_TEXT_SIZES.length - 1)] ?? 'text-lg';
}

export function FontSizeControl({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const max = FONT_SCALE_STEPS - 1;
  const buttonClass =
    'inline-flex size-11 items-center justify-center rounded-full border border-line bg-surface text-ink transition hover:bg-sunken disabled:opacity-40';

  return (
    <div className="flex items-center gap-2" role="group" aria-label="Rozmiar tekstu modlitw">
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(value - 1)}
        disabled={value <= 0}
        aria-label="Zmniejsz tekst"
      >
        <Minus className="size-4" />
      </button>
      <span aria-live="polite" className="flex min-w-12 items-baseline justify-center gap-0.5 font-serif text-ink">
        <span className="text-sm">A</span>
        <span className={cx(value >= 2 ? 'text-2xl' : 'text-xl')}>A</span>
        <span className="sr-only">
          rozmiar {value + 1} z {max + 1}
        </span>
      </span>
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Powiększ tekst"
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
