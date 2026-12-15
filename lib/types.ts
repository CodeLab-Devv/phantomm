export type Status = 'online' | 'idle' | 'dnd' | 'offline';

export interface Activity {
  kind: 'spotify' | 'game' | 'voice' | 'other';
  /** Es. "Playing", "Listening" */
  verb: string;
  title: string;
  detail: string | null;
  image: string | null;
}

/** Quello che il bot consegna al sito: deve restare uguale a src/types.ts del bot. */
export interface BotSnapshot {
  roles: { id: string; name: string }[];
  members: BotMember[];
}

export interface BotMember {
  id: string;
  name: string;
  username: string;
  avatar: string;
  /** Ruolo piu' alto tra quelli mostrati separatamente, come nella lista membri di Discord. */
  roleId: string | null;
  status: Status;
  activities: Activity[];
}

export type MemberConfig = string | { name: string; id?: string; widgetName?: string; tags?: string[] };

export interface RoleConfig {
  role: string;
  members: MemberConfig[];
}

export interface RosterMember {
  name: string;
  handle: string;
  tags: string[];
  avatar: string | null;
  status: Status;
  activities: Activity[];
}

export interface RosterTier {
  role: string;
  members: RosterMember[];
}

export interface Roster {
  /** false se Discord non ha risposto: in quel caso gli stati non sono attendibili. */
  connected: boolean;
  online: number;
  tiers: RosterTier[];
}
