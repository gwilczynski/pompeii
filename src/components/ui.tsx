import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type { Phase } from '../domain/novena';

export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

/** Klasy kolorystyczne dla części błagalnej (granat) i dziękczynnej (oliwka). */
export const PHASE_STYLES: Record<
  Phase,
  { label: string; fill: string; soft: string; ink: string; bead: string; beadPartial: string }
> = {
  plea: {
    label: 'Część błagalna',
    fill: 'bg-plea text-on-accent',
    soft: 'bg-plea-soft text-plea-ink',
    ink: 'text-plea-ink',
    bead: 'bg-plea',
    beadPartial: 'bg-plea/35',
  },
  thanks: {
    label: 'Część dziękczynna',
    fill: 'bg-thanks text-on-accent',
    soft: 'bg-thanks-soft text-thanks-ink',
    ink: 'text-thanks-ink',
    bead: 'bg-thanks',
    beadPartial: 'bg-thanks/35',
  },
};

const CARD_TONES = {
  default: 'border-line bg-surface',
  gold: 'border-gold/40 bg-gold-soft',
} as const;

export function Card({
  children,
  className,
  tone = 'default',
}: {
  children: ReactNode;
  className?: string;
  tone?: keyof typeof CARD_TONES;
}) {
  return (
    <section className={cx('rounded-2xl border p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]', CARD_TONES[tone], className)}>
      {children}
    </section>
  );
}

export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">{children}</h2>
      {aside}
    </div>
  );
}

export function PhaseBadge({ phase }: { phase: Phase }) {
  return (
    <span className={cx('inline-flex items-center rounded-full px-3 py-1 text-sm font-medium', PHASE_STYLES[phase].soft)}>
      {PHASE_STYLES[phase].label}
    </span>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-plea text-on-accent hover:brightness-110 disabled:opacity-50',
  secondary: 'border border-line bg-surface text-ink hover:bg-sunken disabled:opacity-50',
  ghost: 'text-ink hover:bg-sunken disabled:opacity-50',
  danger: 'border border-line bg-surface text-[#9b3b2f] hover:bg-sunken dark:text-[#e59a8c] disabled:opacity-50',
};

export function Button({
  variant = 'secondary',
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      type="button"
      className={cx(
        'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 text-base font-medium transition',
        BUTTON_VARIANTS[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex min-h-14 w-full items-center justify-between gap-4 py-2 text-left"
    >
      <span>
        <span className="block text-base text-ink">{label}</span>
        {description && <span className="mt-0.5 block text-sm text-muted">{description}</span>}
      </span>
      <span
        aria-hidden
        className={cx(
          'relative inline-flex h-7 w-12 shrink-0 rounded-full transition-colors',
          checked ? 'bg-plea' : 'bg-sunken ring-1 ring-line ring-inset',
        )}
      >
        <span
          className={cx(
            'absolute top-0.5 left-0.5 size-6 rounded-full bg-surface shadow transition-transform',
            checked && 'translate-x-5',
          )}
        />
      </span>
    </button>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: readonly { value: T; label: ReactNode }[];
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-xl bg-sunken p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          onClick={() => onChange(option.value)}
          className={cx(
            'flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-medium transition',
            value === option.value ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
