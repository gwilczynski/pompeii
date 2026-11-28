import { useCallback, useEffect, useState } from 'react';

export const TABS = ['dzis', 'kalendarz', 'modlitwy', 'ustawienia'] as const;
export type Tab = (typeof TABS)[number];

function readTab(): Tab {
  const hash = window.location.hash.replace(/^#\/?/, '');
  return (TABS as readonly string[]).includes(hash) ? (hash as Tab) : 'dzis';
}

/** Aktywna zakładka w adresie (#kalendarz), dzięki czemu działa systemowy gest „wstecz”. */
export function useHashTab(): [Tab, (tab: Tab) => void] {
  const [tab, setTabState] = useState<Tab>(readTab);

  useEffect(() => {
    const onHashChange = () => {
      setTabState(readTab());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const setTab = useCallback((next: Tab) => {
    if (next === readTab()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.location.hash = next;
  }, []);

  return [tab, setTab];
}
