import { DEFAULT_ROLE, GUILD_ID, HIDDEN, HIDDEN_ROLES, ROLE_LABELS, ROLES } from '@/roster.config';
import { fetchBot } from './bot';
import { fetchPresence, fetchWidget, type OnlineMember } from './discord';
import { nameKey, roleFromName } from './names';
import type { Activity, BotSnapshot, MemberConfig, Roster, RosterMember, RosterTier } from './types';

/** Con il bot acceso arriva tutto da Discord; altrimenti lista a mano, widget e Lanyard. */
export async function getRoster(version?: string): Promise<Roster> {
  const bot = await fetchBot(version);
  return bot ? fromBot(bot) : fromConfig();
}

/* ---------- Bot acceso: ruoli, persone e attivita' in diretta ---------- */

function fromBot({ roles, members, pistols }: BotSnapshot): Roster {
  const tags = new Map(
    ROLES.flatMap((r) => r.members)
      .map(asObject)
      .flatMap((m) => (m.id && m.tags ? [[m.id, m.tags] as const] : [])),
  );
  const labels = new Map(Object.entries(ROLE_LABELS).map(([name, label]) => [nameKey(name), label]));
  const labelById = new Map(roles.map((r) => [r.id, labels.get(nameKey(r.name)) ?? r.name]));
  const isHidden = (roleId: string) => roleId in HIDDEN_ROLES;
  const tiers = new Tiers([...labelById].filter(([id]) => !isHidden(id)).map(([, label]) => label));

  for (const m of members) {
    if (m.roleId && isHidden(m.roleId)) continue;
    const role = (m.roleId && labelById.get(m.roleId)) || DEFAULT_ROLE;
    if (!role) continue;
    tiers.add(role, {
      name: m.name,
      handle: m.username,
      tags: tags.get(m.id) ?? [],
      avatar: m.avatar,
      status: m.status,
      activities: m.activities,
    });
  }
  return {
    connected: true,
    online: tiers.online,
    pistols: pistols ?? null,
    tiers: tiers.list,
  };
}

/* ---------- Bot spento: roster.config.ts, widget e Lanyard ---------- */

const TTL_MS = 10_000;
let cached: { at: number; roster: Promise<Roster> } | null = null;

/** I visitatori collegati insieme condividono la stessa richiesta per 10 secondi. */
function fromConfig(): Promise<Roster> {
  if (!cached || Date.now() - cached.at > TTL_MS) {
    cached = { at: Date.now(), roster: buildFromConfig() };
  }
  return cached.roster;
}

export async function buildFromConfig(): Promise<Roster> {
  const hiddenRoles = new Set(Object.values(HIDDEN_ROLES).map(nameKey));
  const roleNames = ROLES.map((r) => r.role).filter((role) => !hiddenRoles.has(nameKey(role)));
  const tiers = new Tiers(roleNames);

  const [widget, configured] = await Promise.all([
    fetchWidget(GUILD_ID),
    Promise.all(
      ROLES.filter(({ role }) => roleNames.includes(role)).flatMap(({ role, members }) =>
        members.map(asObject).map(async (member) => ({
          role,
          member,
          presence: member.id ? await fetchPresence(member.id) : null,
        })),
      ),
    ),
  ]);

  const hidden = new Set(HIDDEN.map(nameKey));
  const visible = (widget?.members ?? []).filter((m) => !hidden.has(nameKey(m.name)));

  // Persone online secondo il widget: ognuna viene abbinata una volta sola
  const pool = new Set(visible);
  const take = (names: string[]): OnlineMember | null => {
    const keys = new Set(names.filter(Boolean).map(nameKey));
    for (const m of pool) {
      const bare = roleFromName(m.name, roleNames)?.name;
      if (keys.has(nameKey(m.name)) || (bare && keys.has(nameKey(bare)))) {
        pool.delete(m);
        return m;
      }
    }
    return null;
  };

  for (const { role, member, presence } of configured) {
    const live = take([member.name, member.widgetName ?? '', ...(presence?.names ?? [])]);
    tiers.add(role, {
      name: presence?.names[0] ?? member.name,
      handle: presence?.username ?? member.name,
      tags: member.tags ?? [],
      avatar: presence?.avatar ?? live?.avatar ?? null,
      status: presence?.status ?? live?.status ?? 'offline',
      activities: withVoice(presence?.activities ?? live?.activities ?? [], live),
    });
  }

  // Degli altri online il ruolo non si conosce: si mostrano solo se e' scritto nel nome
  for (const live of pool) {
    const tagged = roleFromName(live.name, roleNames);
    if (!tagged) continue;
    const { role, name } = tagged;
    tiers.add(role, {
      name,
      handle: name,
      tags: [],
      avatar: live.avatar,
      status: live.status,
      activities: withVoice(live.activities, live),
    });
  }

  return {
    connected: widget !== null,
    online: tiers.online,
    pistols: null,
    tiers: tiers.list,
  };
}

/* ---------- Pezzi comuni ---------- */

const asObject = (m: MemberConfig): Exclude<MemberConfig, string> => (typeof m === 'string' ? { name: m } : m);

const withVoice = (activities: Activity[], member: OnlineMember | null): Activity[] =>
  member?.voice ? [...activities, member.voice] : activities;

class Tiers {
  readonly list: RosterTier[];
  constructor(roles: string[]) {
    this.list = [...new Set(roles)].map((role) => ({ role, members: [] }));
  }
  /** Online tra le persone mostrate. */
  get online(): number {
    return this.list.flatMap((t) => t.members).filter((m) => m.status !== 'offline').length;
  }
  add(role: string, member: RosterMember) {
    let tier = this.list.find((t) => nameKey(t.role) === nameKey(role));
    if (!tier) this.list.push((tier = { role, members: [] }));
    // Chi e' offline (o invisibile) non mostra ne' chat vocale ne' attivita'
    tier.members.push(member.status === 'offline' ? { ...member, activities: [] } : member);
  }
}
