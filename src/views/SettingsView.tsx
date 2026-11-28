import { useState } from 'react';
import { Archive, RotateCcw, Trash2 } from 'lucide-react';
import { BackupControls } from '../components/BackupControls';
import { FontSizeControl } from '../components/FontSizeControl';
import { IntentionCard } from '../components/IntentionCard';
import type { ConfirmRequest } from '../components/Sheet';
import { Button, Card, SectionTitle, Segmented, Switch } from '../components/ui';
import { formatMedium, type IsoDate } from '../domain/dates';
import {
  TOTAL_DAYS,
  completedDaysCount,
  endDate,
  isNovenaComplete,
  type Novena,
} from '../domain/novena';
import type { AppState, ArchivedNovena, ThemePreference } from '../domain/state';
import { MAX_START_DATE, MIN_START_DATE, isSupportedStartDate } from '../domain/validation';
import type { NovenaActions } from '../hooks/useNovenaStorage';

export function SettingsView({
  state,
  actions,
  requestConfirm,
}: {
  state: AppState;
  actions: NovenaActions;
  requestConfirm: (request: ConfirmRequest) => void;
}) {
  const { active, settings } = state;

  return (
    <div className="space-y-4">
      {active && (
        <NovenaSettings key={active.id} novena={active} actions={actions} requestConfirm={requestConfirm} />
      )}

      <Card>
        <SectionTitle>Różaniec</SectionTitle>
        <div className="divide-y divide-line">
          <Switch
            checked={settings.includeLuminous}
            onChange={(includeLuminous) => actions.updateSettings({ includeLuminous })}
            label="Część światła"
            description="Dodatkowy, nieobowiązkowy kafelek. Nie wpływa na ukończenie dnia."
          />
          <Switch
            checked={settings.showClauses}
            onChange={(showClauses) => actions.updateSettings({ showClauses })}
            label="Klauzule dominikańskie"
            description="Pokazuj dopowiedzenia do tajemnic w zakładce Modlitwy."
          />
        </div>
      </Card>

      <Card>
        <SectionTitle>Wygląd</SectionTitle>
        <div className="space-y-5">
          <div>
            <p className="mb-2 text-ink">Motyw</p>
            <Segmented<ThemePreference>
              label="Motyw"
              value={settings.theme}
              onChange={(theme) => actions.updateSettings({ theme })}
              options={[
                { value: 'system', label: 'Systemowy' },
                { value: 'light', label: 'Jasny' },
                { value: 'dark', label: 'Ciemny' },
              ]}
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-ink">Rozmiar tekstu modlitw</p>
            <FontSizeControl
              value={settings.prayerFontSize}
              onChange={(prayerFontSize) => actions.updateSettings({ prayerFontSize })}
            />
          </div>
        </div>
      </Card>

      <Card>
        <SectionTitle>Kopia zapasowa</SectionTitle>
        <BackupControls state={state} onImport={actions.replaceState} requestConfirm={requestConfirm} />
      </Card>

      {state.archive.length > 0 && (
        <ArchiveList archive={state.archive} onDelete={actions.deleteArchived} requestConfirm={requestConfirm} />
      )}

      <p className="px-2 pb-2 text-center text-xs leading-relaxed text-muted">
        Aplikacja działa w pełni offline. Wszystkie dane – intencja i postęp – są przechowywane wyłącznie na tym
        urządzeniu.
      </p>
    </div>
  );
}

function NovenaSettings({
  novena,
  actions,
  requestConfirm,
}: {
  novena: Novena;
  actions: NovenaActions;
  requestConfirm: (request: ConfirmRequest) => void;
}) {
  const [dateDraft, setDateDraft] = useState<IsoDate>(novena.startDate);
  const complete = isNovenaComplete(novena);
  const hasProgress = Object.keys(novena.progress).length > 0;
  const dateChanged = dateDraft !== novena.startDate;

  const saveStartDate = () => {
    if (!isSupportedStartDate(dateDraft)) return;
    if (!hasProgress) {
      actions.setStartDate(dateDraft);
      return;
    }
    requestConfirm({
      title: 'Zmienić datę rozpoczęcia?',
      message: (
        <p>
          Daty wszystkich dni zostaną przeliczone od {formatMedium(dateDraft)}. Zaznaczone części zostaną przypisane do
          tych samych numerów dni.
        </p>
      ),
      confirmLabel: 'Zmień datę',
      onConfirm: () => actions.setStartDate(dateDraft),
    });
  };

  return (
    <>
      <IntentionCard intention={novena.intention} onSave={actions.setIntention} />

      <Card>
        <SectionTitle>Nowenna</SectionTitle>
        <label htmlFor="settings-start" className="mb-2 block text-ink">
          Data rozpoczęcia
        </label>
        <div className="flex gap-2">
          <input
            id="settings-start"
            type="date"
            value={dateDraft}
            min={MIN_START_DATE}
            max={MAX_START_DATE}
            onChange={(event) => setDateDraft(event.target.value)}
            className="min-h-12 min-w-0 flex-1 rounded-xl border border-line bg-bg px-4 text-base text-ink focus:border-gold focus:outline-none"
          />
          {dateChanged && (
            <Button variant="primary" onClick={saveStartDate} disabled={!isSupportedStartDate(dateDraft)}>
              Zapisz
            </Button>
          )}
        </div>
        <p className="mt-2 text-sm text-muted">
          Zakończenie: {formatMedium(endDate(novena))} · ukończone dni: {completedDaysCount(novena)} z {TOTAL_DAYS}
        </p>

        <div className="mt-5 space-y-2 border-t border-line pt-4">
          <Button
            variant={complete ? 'primary' : 'secondary'}
            className="w-full"
            onClick={() =>
              requestConfirm({
                title: complete ? 'Zarchiwizować nowennę?' : 'Zakończyć nowennę przed czasem?',
                message: complete ? (
                  <p>Ukończona nowenna trafi do archiwum, a Ty możesz rozpocząć kolejną.</p>
                ) : (
                  <p>
                    Nowenna nie jest jeszcze ukończona (dni: {completedDaysCount(novena)} z {TOTAL_DAYS}). Zostanie
                    zapisana w archiwum w obecnym stanie.
                  </p>
                ),
                confirmLabel: 'Zarchiwizuj',
                onConfirm: actions.archiveActive,
              })
            }
          >
            <Archive className="size-5" /> Zarchiwizuj i rozpocznij nową
          </Button>
          <Button
            variant="danger"
            className="w-full"
            onClick={() =>
              requestConfirm({
                title: 'Zresetować nowennę?',
                message: (
                  <p>
                    Intencja i cały postęp tej nowenny zostaną trwale usunięte. Jeśli chcesz zachować ślad, użyj
                    archiwizacji.
                  </p>
                ),
                confirmLabel: 'Zresetuj',
                tone: 'danger',
                onConfirm: actions.discardActive,
              })
            }
          >
            <RotateCcw className="size-5" /> Zresetuj nowennę
          </Button>
        </div>
      </Card>
    </>
  );
}

function ArchiveList({
  archive,
  onDelete,
  requestConfirm,
}: {
  archive: ArchivedNovena[];
  onDelete: (id: string) => void;
  requestConfirm: (request: ConfirmRequest) => void;
}) {
  return (
    <Card>
      <SectionTitle>Archiwum</SectionTitle>
      <ul className="divide-y divide-line">
        {archive.map((novena) => {
          const completed = completedDaysCount(novena);
          return (
            <li key={novena.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 font-serif text-ink italic">{novena.intention || 'Bez wpisanej intencji'}</p>
                <p className="mt-1 text-sm text-muted">
                  {formatMedium(novena.startDate)} – {formatMedium(endDate(novena))}
                </p>
                <p className="text-sm text-muted">
                  {completed === TOTAL_DAYS ? 'Ukończona' : `Ukończone dni: ${completed} z ${TOTAL_DAYS}`}
                </p>
              </div>
              <button
                type="button"
                aria-label="Usuń z archiwum"
                onClick={() =>
                  requestConfirm({
                    title: 'Usunąć z archiwum?',
                    message: <p>Ten wpis zostanie trwale usunięty z urządzenia.</p>,
                    confirmLabel: 'Usuń',
                    tone: 'danger',
                    onConfirm: () => onDelete(novena.id),
                  })
                }
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-sunken hover:text-ink"
              >
                <Trash2 className="size-5" />
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
