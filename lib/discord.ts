import type { Activity, Status } from './types';

/* ---------- Widget pubblico del server (solo chi e' online) ---------- */

interface WidgetMember {
  username: string;
  nick?: string;
  status: string;
  avatar_url: string;
  // Discord usa "game", la documentazione "activity"
  game?: { name?: string };
  activity?: { name?: string };
  // Presente solo per chi e' in un canale vocale
  channel_id?: string;
  self_mute?: boolean;
  self_deaf?: boolean;
}

interface WidgetResponse {
  members: WidgetMember[];
}

export interface OnlineMember {
  name: string;
  avatar: string;
  status: Status;
  activities: Activity[];
  voice: Activity | null;
}

export interface Widget {
  members: OnlineMember[];
}

const toStatus = (s: string): Status =>
  s === 'online' || s === 'idle' || s === 'dnd' ? s : 'offline';

export async function fetchWidget(guildId: string): Promise<Widget | null> {
  try {
    const res = await fetch(`https://discord.com/api/guilds/${guildId}/widget.json`, {
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as WidgetResponse;

    return {
      members: data.members.map((m) => {
        const playing = (m.activity ?? m.game)?.name;
        return {
          name: m.nick ?? m.username,
          avatar: m.avatar_url,
          status: toStatus(m.status),
          activities: playing
            ? [{ kind: 'game', verb: 'Playing', title: playing, detail: null, image: null }]
            : [],
          voice: m.channel_id
            ? {
                kind: 'voice',
                verb: 'In voice',
                title: 'Voice channel',
                detail: m.self_deaf ? 'Deafened' : m.self_mute ? 'Muted' : null,
                image: null,
              }
            : null,
        };
      }),
    };
  } catch {
    return null;
  }
}

/* ---------- Lanyard: presenza completa di chi e' nel server Lanyard ---------- */

interface LanyardActivity {
  type: number;
  name: string;
  details?: string | null;
  state?: string | null;
  application_id?: string;
  assets?: { large_image?: string };
}

interface LanyardData {
  discord_user: { id: string; username: string; global_name: string | null; avatar: string | null };
  discord_status: string;
  listening_to_spotify: boolean;
  spotify: { song: string; artist: string; album_art_url: string | null } | null;
  activities: LanyardActivity[];
}

export interface Presence {
  username: string;
  names: string[];
  avatar: string;
  status: Status;
  activities: Activity[];
}

// Chi non e' su Lanyard si ricontrolla una volta al minuto, non a ogni aggiornamento
const RECHECK_MS = 60_000;
const notOnLanyard = new Map<string, number>();

export async function fetchPresence(userId: string): Promise<Presence | null> {
  if (!/^\d{17,20}$/.test(userId)) return null;
  if ((notOnLanyard.get(userId) ?? 0) > Date.now()) return null;
  try {
    const res = await fetch(`https://api.lanyard.rest/v1/users/${userId}`, {
      signal: AbortSignal.timeout(6000),
    });
    if (res.status === 404) notOnLanyard.set(userId, Date.now() + RECHECK_MS);
    if (!res.ok) return null;
    const { data } = (await res.json()) as { data: LanyardData };
    const user = data.discord_user;

    return {
      username: user.username,
      names: [user.global_name, user.username].filter((n): n is string => Boolean(n)),
      avatar: user.avatar
        ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.webp?size=128`
        : `https://cdn.discordapp.com/embed/avatars/${(BigInt(user.id) >> 22n) % 6n}.png`,
      status: toStatus(data.discord_status),
      activities: activitiesFromLanyard(data),
    };
  } catch {
    return null;
  }
}

const VERBS: Record<number, string> = {
  0: 'Playing',
  1: 'Streaming',
  2: 'Listening',
  3: 'Watching',
  5: 'Competing',
};

function activityImage({ application_id, assets }: LanyardActivity): string | null {
  const image = assets?.large_image;
  if (!image) return null;
  if (image.startsWith('mp:')) return `https://media.discordapp.net/${image.slice(3)}`;
  if (image.startsWith('spotify:')) return `https://i.scdn.co/image/${image.slice(8)}`;
  return application_id ? `https://cdn.discordapp.com/app-assets/${application_id}/${image}.png` : null;
}

function activitiesFromLanyard(data: LanyardData): Activity[] {
  const list: Activity[] = [];

  for (const a of data.activities) {
    const verb = VERBS[a.type];
    if (!verb) continue; // 4 = stato personalizzato
    if (a.type === 2 && a.name === 'Spotify' && data.spotify) continue;
    list.push({
      kind: a.type === 0 ? 'game' : 'other',
      verb,
      title: a.name,
      detail: a.details || a.state || null,
      image: activityImage(a),
    });
  }
  if (data.listening_to_spotify && data.spotify) {
    list.push({
      kind: 'spotify',
      verb: 'Listening',
      title: data.spotify.song,
      detail: data.spotify.artist,
      image: data.spotify.album_art_url,
    });
  }
  return list;
}
