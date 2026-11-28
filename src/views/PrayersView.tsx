import { useState, type ReactNode } from 'react';
import { ChevronDown, Cross } from 'lucide-react';
import { FontSizeControl, prayerTextSize } from '../components/FontSizeControl';
import { PART_ICONS } from '../components/PartTile';
import { Card, PHASE_STYLES, Segmented, Switch, cx } from '../components/ui';
import {
  CLOSING_INVOCATION,
  CLOSING_PRAYERS,
  HOW_TO_PRAY,
  INTENTION_NOTE,
  INTRO_PRAYERS,
  OPENING_FORMULA,
  ROSARY_PARTS,
  SIGN_OF_THE_CROSS,
  SUB_TUUM,
  type Prayer,
} from '../data/prayers';
import type { IsoDate } from '../domain/dates';
import { PART_ORDER, completedParts, phaseOf, positionOn, type Novena, type PartKey, type Phase } from '../domain/novena';
import type { Settings } from '../domain/state';
import type { NovenaActions } from '../hooks/useNovenaStorage';

function currentContext(novena: Novena | null, today: IsoDate): { phase: Phase; day: number | null } {
  if (!novena) return { phase: 'plea', day: null };
  const position = positionOn(novena, today);
  if (position.kind === 'active') return { phase: phaseOf(position.day), day: position.day };
  return { phase: position.kind === 'after' ? 'thanks' : 'plea', day: null };
}

/** Kolejne etapy codziennej modlitwy – w kolejności, w jakiej się je odmawia. */
export function PrayersView({
  novena,
  settings,
  today,
  actions,
}: {
  novena: Novena | null;
  settings: Settings;
  today: IsoDate;
  actions: NovenaActions;
}) {
  const { phase: currentPhase, day } = currentContext(novena, today);
  const parts = PART_ORDER.filter((part) => part !== 'luminous' || settings.includeLuminous);
  const doneToday = novena && day !== null ? completedParts(novena, day) : [];

  const [phase, setPhase] = useState<Phase>(currentPhase);
  const [part, setPart] = useState<PartKey>(() => parts.find((p) => !doneToday.includes(p)) ?? 'joyful');

  const textSize = prayerTextSize(settings.prayerFontSize);
  const activePart = parts.includes(part) ? part : 'joyful';
  const rosaryPart = ROSARY_PARTS[activePart];
  const PartIcon = PART_ICONS[activePart];

  return (
    <div className="space-y-4">
      <Card className="flex items-center justify-between gap-3 py-3">
        <span className="text-sm text-muted">Rozmiar tekstu</span>
        <FontSizeControl
          value={settings.prayerFontSize}
          onChange={(prayerFontSize) => actions.updateSettings({ prayerFontSize })}
        />
      </Card>

      <details className="group rounded-2xl border border-line bg-surface">
        <summary className="flex min-h-14 list-none items-center justify-between gap-3 px-4 font-medium text-ink [&::-webkit-details-marker]:hidden">
          Zasady nowenny
          <ChevronDown className="size-5 text-muted transition group-open:rotate-180" />
        </summary>
        <ul className="list-disc space-y-2 px-4 pb-4 pl-9 leading-relaxed text-ink marker:text-gold-ink">
          {HOW_TO_PRAY.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </details>

      <Step number={1} title="Modlitwy początkowe" note="Raz dziennie">
        <SignOfTheCross size={textSize} />
        <div>
          <ItemTitle>Intencja</ItemTitle>
          <p className="leading-relaxed text-muted">{INTENTION_NOTE}</p>
          {novena?.intention && (
            <p className={cx('mt-2 border-l-2 border-gold pl-3 font-serif leading-relaxed text-ink italic', textSize)}>
              {novena.intention}
            </p>
          )}
        </div>
        <div>
          <ItemTitle>Akt strzelisty</ItemTitle>
          <p className={cx('font-serif leading-relaxed text-ink', textSize)}>„{OPENING_FORMULA}”</p>
        </div>
      </Step>

      <Step number={2} title="Modlitwy wstępne różańca" note="Raz dziennie">
        {INTRO_PRAYERS.map((prayer) => (
          <PrayerText key={prayer.title} prayer={prayer} size={textSize} />
        ))}
      </Step>

      <Step number={3} title="Tajemnice różańca" note="15 tajemnic (dziesiątek) – po 5 w każdej części">
        <div>
          <Segmented
            label="Część różańca"
            value={activePart}
            onChange={setPart}
            options={parts.map((value) => ({ value, label: ROSARY_PARTS[value].name }))}
          />
          <div className="mt-2">
            <Switch
              checked={settings.showClauses}
              onChange={(showClauses) => actions.updateSettings({ showClauses })}
              label="Pokaż klauzule dominikańskie"
              description="Dopowiedzenie po imieniu „Jezus” w każdym Zdrowaś Maryjo."
            />
          </div>

          <div className="mt-3 flex items-center gap-2">
            <PartIcon className={cx('size-5', PHASE_STYLES[currentPhase].ink)} strokeWidth={1.75} />
            <h3 className="font-serif text-xl font-semibold text-ink">{rosaryPart.mysteriesTitle}</h3>
            {rosaryPart.optional && <span className="text-sm text-muted">· nieobowiązkowe</span>}
          </div>
          <ol className="mt-3 space-y-3">
            {rosaryPart.mysteries.map((mystery, index) => (
              <li key={mystery.title} className="flex gap-3">
                <span
                  aria-hidden
                  className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-sunken text-sm font-semibold text-muted"
                >
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <p className={cx('font-serif leading-snug text-ink', textSize)}>{mystery.title}</p>
                  {settings.showClauses && (
                    <p
                      className={cx(
                        'mt-1 font-serif leading-snug text-muted italic',
                        textSize === 'text-base' ? 'text-sm' : 'text-base',
                      )}
                    >
                      …Jezus, {mystery.clause}.
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Step>

      <Step number={4} title="Modlitwy końcowe" note="Raz dziennie, po 15 tajemnicach">
        <PrayerText prayer={SUB_TUUM} size={textSize} />

        <div>
          <Segmented
            label="Modlitwa końcowa"
            value={phase}
            onChange={setPhase}
            options={(['plea', 'thanks'] as const).map((value) => ({
              value,
              label: (
                <>
                  {value === 'plea' ? 'Błagalna' : 'Dziękczynna'}
                  {value === currentPhase && novena && (
                    <span className="rounded-full bg-gold-soft px-1.5 py-px text-[0.6875rem] font-semibold text-gold-ink">
                      dziś
                    </span>
                  )}
                </>
              ),
            }))}
          />
          <div className="mt-4">
            <ItemTitle aside={CLOSING_PRAYERS[phase].days}>
              <span className={PHASE_STYLES[phase].ink}>{CLOSING_PRAYERS[phase].title}</span>
            </ItemTitle>
            <p className={cx('font-serif leading-relaxed text-ink', textSize)}>{CLOSING_PRAYERS[phase].text}</p>
          </div>
        </div>

        <div className="rounded-xl bg-gold-soft/70 px-4 py-4">
          <ItemTitle aside="3 ×">Akt strzelisty</ItemTitle>
          {[1, 2, 3].map((n) => (
            <p key={n} className={cx('font-serif leading-relaxed text-ink', textSize)}>
              {CLOSING_INVOCATION}
            </p>
          ))}
        </div>

        <SignOfTheCross size={textSize} />
      </Step>
    </div>
  );
}

function Step({ number, title, note, children }: { number: number; title: string; note: string; children: ReactNode }) {
  return (
    <Card>
      <header className="mb-5 flex items-start gap-3">
        <span
          aria-hidden
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gold-soft font-serif text-lg font-semibold text-gold-ink"
        >
          {number}
        </span>
        <div>
          <h2 className="font-serif text-xl leading-tight font-semibold text-ink">{title}</h2>
          <p className="mt-0.5 text-sm text-muted">{note}</p>
        </div>
      </header>
      <div className="space-y-6">{children}</div>
    </Card>
  );
}

function ItemTitle({ children, aside }: { children: ReactNode; aside?: string }) {
  return (
    <h3 className="mb-1.5 flex items-baseline justify-between gap-2 font-semibold text-ink">
      {children}
      {aside && <span className="text-sm font-medium text-gold-ink">{aside}</span>}
    </h3>
  );
}

function PrayerText({ prayer, size }: { prayer: Prayer; size: string }) {
  return (
    <div>
      <ItemTitle aside={prayer.repeat ? `${prayer.repeat} ×` : undefined}>{prayer.title}</ItemTitle>
      <p className={cx('font-serif leading-relaxed text-ink', size)}>{prayer.text}</p>
    </div>
  );
}

function SignOfTheCross({ size }: { size: string }) {
  return (
    <p className={cx('flex items-center gap-2.5 font-serif text-muted italic', size)}>
      <Cross className="size-4 shrink-0 text-gold-ink" strokeWidth={2} aria-hidden />
      {SIGN_OF_THE_CROSS}
    </p>
  );
}
