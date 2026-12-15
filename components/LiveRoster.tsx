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

    const sync = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch('/api/roster', { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const next = (await res.json()) as Roster;
        // Se Discord o il bot non rispondono restano gli ultimi dati buoni
        if (active) {
          setRoster((last) =>
            next.connected ? { ...next, pistols: next.pistols ?? last.pistols } : { ...last, connected: false },
          );
        }
      } catch {
        if (active) setRoster((last) => ({ ...last, connected: false }));
      }
    };

    void sync();
    const timer = setInterval(sync, REFRESH_MS);
    document.addEventListener('visibilitychange', sync);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return <LiveRoster.Provider value={roster}>{children}</LiveRoster.Provider>;
}

/** Quante persone del roster sono online adesso. */
export function ActivePlayers() {
  return useLiveRoster().online;
}

/** Pistole vinte meno quelle perse, dalla stanza esiti di Discord. */
export function Pistols() {
  return useLiveRoster().pistols?.toLocaleString('en-US') ?? '—';
}
