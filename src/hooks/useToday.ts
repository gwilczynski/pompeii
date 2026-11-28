import { useEffect, useState } from 'react';
import { localToday, type IsoDate } from '../domain/dates';

/**
 * Dzisiejsza data, odświeżana po północy oraz po powrocie do aplikacji
 * (PWA potrafi wisieć w tle wiele godzin).
 */
export function useToday(): IsoDate {
  const [today, setToday] = useState(localToday);

  useEffect(() => {
    const refresh = () => setToday(localToday());
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  return today;
}
