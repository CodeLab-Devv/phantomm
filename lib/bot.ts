import { BOT_URL } from '@/roster.config';
import { botKey } from './key';
import type { BotSnapshot } from './types';

// Se il bot si riavvia il sito tiene per un minuto gli ultimi dati, poi passa alla lista a mano
const GRACE_MS = 60_000;
// I visitatori collegati insieme condividono la stessa richiesta
const SHARE_MS = 2_000;

let last: { at: number; data: BotSnapshot } | null = null;
let current: { at: number; result: Promise<BotSnapshot | null> } | null = null;
let warned = false;

/** Ruoli, persone e attivita' dal bot. null se il bot e' spento. */
export function fetchBot(): Promise<BotSnapshot | null> {
  if (!current || Date.now() - current.at > SHARE_MS) {
    current = { at: Date.now(), result: requestBot() };
  }
  return current.result;
}

async function requestBot(): Promise<BotSnapshot | null> {
  try {
    const key = botKey(process.env);
    const res = await fetch(rosterUrl(), {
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

/** L'indirizzo va bene con o senza https:// */
function rosterUrl(): URL {
  const base = process.env.BOT_URL?.trim() || BOT_URL;
  return new URL('/roster', /^https?:\/\//.test(base) ? base : `https://${base}`);
}
