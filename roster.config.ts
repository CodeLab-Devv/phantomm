import type { RoleConfig } from '@/lib/types';

/* ============================================================
   CONFIGURAZIONE ROSTER

   BOT ACCESO (su FadeHost)
   Ruoli, ordine, nomi, persone e attivita' arrivano da Discord e si
   aggiornano da soli. Di ROLES contano solo i "tags", abbinati per ID.

   BOT SPENTO
   Vale la lista ROLES, completata da widget e Lanyard.
   ============================================================ */

export const GUILD_ID = '1582145932881825805';

/** Indirizzo del bot su FadeHost. Per usarne un altro basta BOT_URL in .env.local. */
export const BOT_URL = 'https://phantomm.fadehost.app';

/**
 * Ruoli dal piu' alto al piu' basso. Per ogni persona:
 *   id          ID utente Discord. Con l'ID e l'ingresso in https://discord.gg/lanyard
 *               si vedono Spotify, dettagli dei giochi, @nome vero e foto da offline
 *   widgetName  il nome che appare nel widget, se Discord lo accorcia ("g...")
 *   tags        altre etichette accanto al ruolo
 */
export const ROLES: RoleConfig[] = [
  {
    role: 'Owner phantomm',
    members: [
      { name: 'gabri.who', id: '1338150064622665738', widgetName: 'g...' },
    ],
  },
  {
    role: 'Ceo',
    members: [
      { name: '🐍 Cobra 🐍', id: '1233919534503563376' },
      { name: 'zen', id: '1137871321137680384' },
    ],
  },
  {
    role: 'Co ceo',
    members: [
      { name: 'm', id: '1520740926371266737' },
    ],
  },
  {
    role: 'MANAGER',
    members: [
      { name: 'Fagiolino', id: '496751434268672010', tags: ['50 FPS'] },
      { name: 'The White', id: '467301534741299211' },
    ],
  },
  { role: 'C.B.A', members: [] },
  { role: 'MAIN', members: [] },
  {
    role: 'B.A',
    members: [
      { name: 'boschetto', id: '587992336227631104' },
      { name: '🔥AURA🔥', id: '973344493166280744' },
    ],
  },
];

/** Con il bot: dove mettere chi non ha nessun ruolo. Con null non viene mostrato. */
export const DEFAULT_ROLE: string | null = 'TROPA';

/** Con il bot: nome del ruolo su Discord -> nome da mostrare sul sito. */
export const ROLE_LABELS: Record<string, string> = { MNG: 'MANAGER' };

/**
 * Ruoli esclusi dal sito, insieme a chi li ha come ruolo piu' alto.
 * ID del ruolo su Discord -> nome del ruolo.
 */
export const HIDDEN_ROLES: Record<string, string> = {
  '1582407291205058641': 'friends',
  '1582159895179042948': 'Phantom',
  '1582146367692742726': 'Informativa',
  '1582861183403163728': 'B.D',
};

/** Bot da non mostrare quando il nostro bot e' spento (da acceso li riconosce da solo). */
export const HIDDEN = ['Phantom', 'Tickets v2'];
