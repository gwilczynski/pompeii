import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { MAX_INTENTION_LENGTH } from '../domain/state';
import { Button, Card, SectionTitle } from './ui';

export function IntentionField({
  id,
  value,
  onChange,
  autoFocus,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  autoFocus?: boolean;
}) {
  return (
    <textarea
      id={id}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      maxLength={MAX_INTENTION_LENGTH}
      rows={4}
      autoFocus={autoFocus}
      placeholder="Np. o zdrowie dla mamy, o dobrą pracę, o łaskę wiary dla…"
      className="w-full resize-y rounded-xl border border-line bg-bg px-4 py-3 font-serif text-lg leading-relaxed text-ink placeholder:font-sans placeholder:text-base placeholder:text-muted/70 focus:border-gold focus:outline-none"
    />
  );
}

/** Intencja nowenny z możliwością edycji w miejscu. */
export function IntentionCard({ intention, onSave }: { intention: string; onSave: (value: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const editing = draft !== null;

  return (
    <Card>
      <SectionTitle
        aside={
          !editing && (
            <button
              type="button"
              onClick={() => setDraft(intention)}
              className="-my-2 -mr-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm text-muted hover:bg-sunken hover:text-ink"
            >
              <Pencil className="size-4" /> {intention ? 'Edytuj' : 'Dodaj'}
            </button>
          )
        }
      >
        Intencja
      </SectionTitle>
      {editing ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSave(draft);
            setDraft(null);
          }}
        >
          <label className="sr-only" htmlFor="intention-edit">
            Intencja nowenny
          </label>
          <IntentionField id="intention-edit" value={draft} onChange={setDraft} autoFocus />
          <div className="mt-3 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setDraft(null)}>
              Anuluj
            </Button>
            <Button variant="primary" type="submit">
              Zapisz
            </Button>
          </div>
        </form>
      ) : intention ? (
        <p className="font-serif text-lg leading-relaxed whitespace-pre-line text-ink italic">{intention}</p>
      ) : (
        <p className="text-muted">Nie wpisano intencji. Możesz ją dodać w każdej chwili.</p>
      )}
    </Card>
  );
}
