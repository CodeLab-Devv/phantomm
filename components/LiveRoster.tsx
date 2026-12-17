'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Roster } from '@/lib/types';

/** Se il bot non avvisa dei cambiamenti, il sito chiede da solo ogni 2 secondi. */
const POLL_MS = 2_000;
/** Se avvisa, basta un controllo ogni tanto per sicurezza. */
const CHECK_MS = 30_000;
/** Il bot si fa sentire almeno ogni 20 secondi: oltre questo tempo il collegamento e' perso. */
const SILENCE_MS = 30_000;
/** Quanto aspettare prima di ricollegarsi a un bot che non ha risposto. */
const RETRY_MS = 60_000;
/** Quando i cambiamenti arrivano a raffica, distanza minima tra una richiesta e l'altra. */
const GAP_MS = 700;

const LiveRoster = createContext<Roster | null>(null);

/** Dati del roster sempre aggiornati: una sola richiesta per tutte le parti della pagina. */
export function useLiveRoster(): Roster {
  const roster = useContext(LiveRoster);
  if (!roster) throw new Error('useLiveRoster va usato dentro LiveRosterProvider');
  return roster;
}

interface Props {
  initial: Roster;
  /** Indirizzo da cui il bot avvisa quando cambia qualcosa. */
  changes: string;
  children: ReactNode;
}

export function LiveRosterProvider({ initial, changes, children }: Props) {
  const [roster, setRoster] = useState(initial);

  useEffect(() => {
    let active = true;
    let busy = false;
    /** Ultima risposta, parola per parola: se e' la stessa la pagina non si ridisegna. */
    let seen = JSON.stringify(initial);
    /** Ultima versione annunciata dal bot. */
    let version = '';
    let asked = 0;
    let soon: ReturnType<typeof setTimeout> | undefined;

    const sync = async () => {
      clearTimeout(soon);
      soon = undefined;
      if (document.hidden || busy) return;
      busy = true;
      asked = Date.now();
      const asking = version;
      try {
        // La versione nell'indirizzo evita di ricevere una risposta tenuta da parte da prima
        const res = await fetch(asking ? `/api/roster?v=${encodeURIComponent(asking)}` : '/api/roster', { cache: 'no-store' });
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
        if (active && version !== asking) syncSoon();
      }
    };
    const syncSoon = () => {
      soon ??= setTimeout(sync, Math.max(0, GAP_MS - (Date.now() - asked)));
    };

    let stream: EventSource | undefined;
    let heard = 0;
    let dialed = 0;
    /** Si collega al bot solo quando la pagina e' davanti agli occhi. */
    const listen = () => {
      stream?.close();
      heard = 0;
      if (document.hidden) return;
      dialed = Date.now();
      stream = new EventSource(changes);
      stream.onmessage = ({ data }: MessageEvent<string>) => {
        heard = Date.now();
        if (data === version) return;
        version = data;
        syncSoon();
      };
    };

    const tick = () => {
      const now = Date.now();
      if (now - heard > SILENCE_MS || now - asked >= CHECK_MS) void sync();
      if (stream?.readyState === EventSource.CLOSED && now - dialed > RETRY_MS) listen();
    };
    const onVisibility = () => {
      listen();
      void sync();
    };

    listen();
    const timer = setInterval(tick, POLL_MS);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      active = false;
      stream?.close();
      clearInterval(timer);
      clearTimeout(soon);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [initial, changes]);

  return <LiveRoster.Provider value={roster}>{children}</LiveRoster.Provider>;
}
