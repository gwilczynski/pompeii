import { useEffect, useState } from 'react';
import type { ThemePreference } from '../domain/state';

const THEME_COLORS = { light: '#f6f1e7', dark: '#10141d' } as const;
const DARK_QUERY = '(prefers-color-scheme: dark)';

function systemPrefersDark(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(DARK_QUERY).matches;
}

/** Nakłada klasę `dark` na <html> i dopasowuje kolor paska systemowego. Zwraca, czy aktywny jest tryb ciemny. */
export function useTheme(preference: ThemePreference): boolean {
  const [systemDark, setSystemDark] = useState(systemPrefersDark);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia(DARK_QUERY);
    const onChange = () => setSystemDark(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const dark = preference === 'dark' || (preference === 'system' && systemDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? THEME_COLORS.dark : THEME_COLORS.light);
  }, [dark]);

  return dark;
}
