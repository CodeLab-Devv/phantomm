import { BOT_URL } from '@/roster.config';
import { botKey } from './key';
import type { BotSnapshot } from './types';

// Se il bot si riavvia il sito tiene per un minuto gli ultimi dati, poi passa alla lista a mano
const GRACE_MS = 60_000;
// I visitatori collegati insieme condividono la stessa richiesta
const SHARE_MS = 1_000;

let last: { at: number; data: BotSnapshot } | null = null;
let current: { at: number; version: string; result: Promise<BotSnapshot | null> } | null = null;
let warned = false;

/**
 * Ruoli, persone e attivita' dal bot. null se il bot e' spento.
 * version e' quella annunciata dal bot: se e' nuova non si riusa una risposta di prima.
 */
export function fetchBot(version = ''): Promise<BotSnapshot | null> {
  if (!current || current.version !== version || Date.now() - current.at > SHARE_MS) {
    current = { at: Date.now(), version, result: requestBot() };
  }
  return current.result;
}

async function requestBot(): Promise<BotSnapshot | null> {
  try {
    const key = botKey(process.env);
    const res = await fetch(botUrl('/roster'), {
      cache: 'no-store',
      headers: key ? { Authorization: `Bearer ${key}` } : {},
      signal: AbortSignal.timeout(2000),
    });
    if (res.status === 401 && !warned) {
      warned = true;
      console.warn('Il bot ha rifiutato il sito: BOT_KEY (o il token in .env.local) non corrisponde al token usato dal bot.');
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    last = { at: Date.now(), data: (await res.json()) as BotSnapshot };
    warned = false;
  } catch {
    if (last && Date.now() - last.at > GRACE_MS) last = null;
  }
  return last?.data ?? null;
}

/** Da qui il bot avvisa il browser quando cambia qualcosa (dist/changes.js del bot). */
export const changesUrl = () => botUrl('/changes').href;

/** L'indirizzo va bene con o senza https:// */
function botUrl(path: string): URL {
  const base = process.env.BOT_URL?.trim() || BOT_URL;
  return new URL(path, /^https?:\/\//.test(base) ? base : `https://${base}`);
}
