import { useRef, useState, type ChangeEvent } from 'react';
import { Download, Share2, Upload } from 'lucide-react';
import { formatMedium, localToday } from '../domain/dates';
import { completedDaysCount } from '../domain/novena';
import type { AppState } from '../domain/state';
import { createBackup, parseBackup } from '../domain/validation';
import type { ConfirmRequest } from './Sheet';
import { Button, cx } from './ui';

type Status = { tone: 'ok' | 'error'; text: string } | null;

function backupFile(state: AppState): File {
  const json = JSON.stringify(createBackup(state, new Date().toISOString()), null, 2);
  return new File([json], `nowenna-pompejanska-${localToday()}.json`, { type: 'application/json' });
}

function canShareFiles(): boolean {
  try {
    const probe = new File(['{}'], 'test.json', { type: 'application/json' });
    return typeof navigator.canShare === 'function' && navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

/** Import pliku JSON z kopią zapasową – po walidacji prosi o potwierdzenie nadpisania danych. */
export function ImportButton({
  onImport,
  requestConfirm,
  onStatus,
  label = 'Importuj kopię zapasową',
  variant = 'secondary',
}: {
  onImport: (state: AppState) => void;
  requestConfirm: (request: ConfirmRequest) => void;
  onStatus?: (status: Status) => void;
  label?: string;
  variant?: 'secondary' | 'ghost';
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const result = parseBackup(await file.text());
    if (!result.ok) {
      onStatus?.({ tone: 'error', text: result.error });
      return;
    }
    const { data, exportedAt } = result.backup;
    const exported = exportedAt.slice(0, 10);
    requestConfirm({
      title: 'Przywrócić kopię zapasową?',
      confirmLabel: 'Przywróć',
      message: (
        <>
          <p>
            Kopia{/^\d{4}-\d{2}-\d{2}$/.test(exported) ? ` z ${formatMedium(exported)}` : ''} zawiera:{' '}
            {data.active
              ? `aktywną nowennę (ukończone dni: ${completedDaysCount(data.active)} z 54)`
              : 'brak aktywnej nowenny'}
            {data.archive.length > 0 && ` oraz ${data.archive.length} w archiwum`}.
          </p>
          <p>Obecne dane na tym urządzeniu zostaną zastąpione.</p>
        </>
      ),
      onConfirm: () => {
        onImport(data);
        onStatus?.({ tone: 'ok', text: 'Kopia zapasowa została przywrócona.' });
      },
    });
  };

  return (
    <>
      <Button variant={variant} className="w-full" onClick={() => inputRef.current?.click()}>
        <Upload className="size-5" /> {label}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(event) => void handleFile(event)}
      />
    </>
  );
}

export function BackupControls({
  state,
  onImport,
  requestConfirm,
}: {
  state: AppState;
  onImport: (state: AppState) => void;
  requestConfirm: (request: ConfirmRequest) => void;
}) {
  const [status, setStatus] = useState<Status>(null);
  const [shareSupported] = useState(canShareFiles);

  const download = () => {
    const file = backupFile(state);
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus({ tone: 'ok', text: `Zapisano plik ${file.name}.` });
  };

  const share = async () => {
    try {
      await navigator.share({ files: [backupFile(state)], title: 'Nowenna Pompejańska – kopia zapasowa' });
      setStatus({ tone: 'ok', text: 'Kopia zapasowa została udostępniona.' });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setStatus({ tone: 'error', text: 'Nie udało się udostępnić pliku. Użyj przycisku „Eksportuj”.' });
    }
  };

  return (
    <div className="space-y-2">
      <p className="mb-3 text-sm leading-relaxed text-muted">
        Postęp jest zapisywany tylko w tej przeglądarce. Eksportuj kopię, zanim wyczyścisz dane przeglądarki lub
        zmienisz telefon.
      </p>
      <Button className="w-full" onClick={download}>
        <Download className="size-5" /> Eksportuj kopię (JSON)
      </Button>
      {shareSupported && (
        <Button className="w-full" onClick={() => void share()}>
          <Share2 className="size-5" /> Udostępnij kopię…
        </Button>
      )}
      <ImportButton onImport={onImport} requestConfirm={requestConfirm} onStatus={setStatus} />
      {status && (
        <p
          role="status"
          className={cx('pt-1 text-sm', status.tone === 'ok' ? 'text-thanks-ink' : 'text-[#9b3b2f] dark:text-[#e59a8c]')}
        >
          {status.text}
        </p>
      )}
    </div>
  );
}
