'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Roster } from '@/lib/types';

const REFRESH_MS = 3_000;

const LiveRoster = createContext<Roster | null>(null);

/** Dati del roster sempre aggiornati: una sola richiesta per tutte le parti della pagina. */
export function useLiveRoster(): Roster {
  const roster = useContext(LiveRoster);
  if (!roster) throw new Error('useLiveRoster va usato dentro LiveRosterProvider');
  return roster;
}

export function LiveRosterProvider({ initial, children }: { initial: Roster; children: ReactNode }) {
  const [roster, setRoster] = useState(initial);

  useEffect(() => {
    let active = true;
    let busy = false;
    /** Ultima risposta, parola per parola: se e' la stessa la pagina non si ridisegna. */
    let seen = JSON.stringify(initial);

    const sync = async () => {
      if (document.hidden || busy) return;
      busy = true;
      try {
        const res = await fetch('/api/roster', { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        if (!active || text === seen) return;
        seen = text;
        const next = JSON.parse(text) as Roster;
        // Se Discord o il bot non rispondono restano gli ultimi dati buoni
        setRoster((last) =>
          next.connected ? { ...next, pistols: next.pistols ?? last.pistols } : { ...last, connected: false },
        );
      } catch {
        if (!active) return;
        seen = '';
        setRoster((last) => (last.connected ? { ...last, connected: false } : last));
      } finally {
        busy = false;
      }
    };

    const timer = setInterval(sync, REFRESH_MS);
    document.addEventListener('visibilitychange', sync);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [initial]);

  return <LiveRoster.Provider value={roster}>{children}</LiveRoster.Provider>;
}
