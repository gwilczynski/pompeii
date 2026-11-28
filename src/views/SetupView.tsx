import { useState } from 'react';
import { Flower2 } from 'lucide-react';
import { ImportButton } from '../components/BackupControls';
import { IntentionField } from '../components/IntentionCard';
import type { ConfirmRequest } from '../components/Sheet';
import { Button, Card, Switch } from '../components/ui';
import { addDays, formatMedium, type IsoDate } from '../domain/dates';
import { PLEA_DAYS, TOTAL_DAYS } from '../domain/novena';
import type { AppState } from '../domain/state';
import { MAX_START_DATE, MIN_START_DATE, isSupportedStartDate } from '../domain/validation';
import type { NovenaActions } from '../hooks/useNovenaStorage';

export function SetupView({
  state,
  today,
  actions,
  requestConfirm,
}: {
  state: AppState;
  today: IsoDate;
  actions: NovenaActions;
  requestConfirm: (request: ConfirmRequest) => void;
}) {
  const [intention, setIntention] = useState('');
  const [startDate, setStartDate] = useState<IsoDate>(today);
  const [importError, setImportError] = useState<string | null>(null);
  const validDate = isSupportedStartDate(startDate);

  return (
    <div className="space-y-4">
      <Card className="text-center">
        <span className="mx-auto mb-3 flex size-14 items-center justify-center rounded-full bg-gold-soft text-gold-ink">
          <Flower2 className="size-7" strokeWidth={1.5} />
        </span>
        <h2 className="font-serif text-2xl font-semibold text-ink">Rozpocznij nowennę</h2>
        <p className="mx-auto mt-2 max-w-sm leading-relaxed text-muted">
          Przez {TOTAL_DAYS} dni odmawiasz codziennie trzy części różańca: {PLEA_DAYS} dni w części błagalnej
          i {PLEA_DAYS} dni w części dziękczynnej.
        </p>
      </Card>

      <Card>
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            if (validDate) actions.startNovena(intention, startDate);
          }}
        >
          <div>
            <label htmlFor="setup-intention" className="mb-2 block font-medium text-ink">
              Twoja intencja
            </label>
            <IntentionField id="setup-intention" value={intention} onChange={setIntention} />
            <p className="mt-1.5 text-sm text-muted">Intencję możesz później zmienić.</p>
          </div>

          <div>
            <label htmlFor="setup-date" className="mb-2 block font-medium text-ink">
              Data rozpoczęcia
            </label>
            <input
              id="setup-date"
              type="date"
              value={startDate}
              min={MIN_START_DATE}
              max={MAX_START_DATE}
              required
              onChange={(event) => setStartDate(event.target.value)}
              className="min-h-12 w-full rounded-xl border border-line bg-bg px-4 text-base text-ink focus:border-gold focus:outline-none"
            />
            {validDate && (
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-xl bg-sunken px-4 py-3 text-sm">
                <dt className="text-muted">Błagalna</dt>
                <dd className="text-ink">
                  {formatMedium(startDate)} – {formatMedium(addDays(startDate, PLEA_DAYS - 1))}
                </dd>
                <dt className="text-muted">Dziękczynna</dt>
                <dd className="text-ink">
                  {formatMedium(addDays(startDate, PLEA_DAYS))} – {formatMedium(addDays(startDate, TOTAL_DAYS - 1))}
                </dd>
              </dl>
            )}
          </div>

          <div className="border-t border-line pt-2">
            <Switch
              checked={state.settings.includeLuminous}
              onChange={(includeLuminous) => actions.updateSettings({ includeLuminous })}
              label="Dodaj część światła"
              description="Nieobowiązkowa, nie wpływa na ukończenie dnia."
            />
          </div>

          <Button type="submit" variant="primary" className="w-full text-lg" disabled={!validDate}>
            Rozpocznij nowennę
          </Button>
        </form>
      </Card>

      <div className="px-1">
        <p className="mb-2 text-center text-sm text-muted">Masz kopię zapasową z innego urządzenia?</p>
        <ImportButton
          variant="ghost"
          onImport={actions.replaceState}
          requestConfirm={requestConfirm}
          onStatus={(status) => setImportError(status?.tone === 'error' ? status.text : null)}
        />
        {importError && (
          <p role="alert" className="mt-2 text-center text-sm text-[#9b3b2f] dark:text-[#e59a8c]">
            {importError}
          </p>
        )}
      </div>
    </div>
  );
}
