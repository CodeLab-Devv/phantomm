'use client';

import { useEffect, useState } from 'react';
import type { Activity, Roster as RosterData, RosterMember, RosterTier, Status } from '@/lib/types';

const REFRESH_MS = 3_000;

const STATUS: Record<Status, { label: string; dot: string; text: string; glow: string }> = {
  online: { label: 'Online', dot: 'bg-[#23A55A]', text: 'text-[#23A55A]', glow: 'via-[#23A55A]/70' },
  idle: { label: 'Idle', dot: 'bg-[#F0B232]', text: 'text-[#F0B232]', glow: 'via-[#F0B232]/70' },
  dnd: { label: 'Do Not Disturb', dot: 'bg-[#E03345]', text: 'text-[#E03345]', glow: 'via-[#E03345]/70' },
  offline: { label: 'Offline', dot: 'bg-[#80848E]', text: 'text-[#80848E]', glow: 'via-white/10' },
};

export default function Roster({ initial }: { initial: RosterData }) {
  const [roster, setRoster] = useState(initial);
  const [connected, setConnected] = useState(initial.connected);

  useEffect(() => {
    let active = true;

    const sync = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch('/api/roster', { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const next = (await res.json()) as RosterData;
        if (!active) return;
        setConnected(next.connected);
        // Se Discord non risponde restano gli ultimi dati buoni
        if (next.connected) setRoster(next);
      } catch {
        if (active) setConnected(false);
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

  return (
    <section id="roster" className="py-24 px-4 sm:px-6 lg:px-8 border-t border-white/5">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-silver">{'02 // ACTIVE LINEUP'}</span>
            <h2 className="mt-2 font-display font-bold text-3xl sm:text-5xl text-white uppercase tracking-tight">
              Official Roster
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white/60 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
            </span>
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-silver">
              {connected ? `LIVE // ${roster.online} ONLINE` : 'DISCORD // OFFLINE'}
            </span>
          </div>
        </div>

        <div className="mt-12 space-y-12">
          {roster.tiers.map((tier, i) => (
            <Tier key={tier.role} tier={tier} rank={i + 1} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Tier({ tier, rank }: { tier: RosterTier; rank: number }) {
  return (
    <div>
      <div className="flex items-center gap-4">
        <span className="text-xs font-mono text-silver/60">R{rank}</span>
        <h3 className="font-display font-bold text-xl sm:text-2xl text-white uppercase tracking-[0.12em] whitespace-nowrap">
          {tier.role}
        </h3>
        <div className="flex-1 h-px bg-gradient-to-r from-white/20 to-transparent" />
        <span className="text-xs font-mono text-silver">{tier.members.length}</span>
      </div>
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {tier.members.length > 0 ? (
          tier.members.map((m, i) => <MemberCard key={`${m.name}-${i}`} member={m} role={tier.role} />)
        ) : (
          <div className="rounded-2xl border border-dashed border-white/10 p-4 text-xs font-mono uppercase tracking-wider text-silver/40">
            &mdash; VACANT
          </div>
        )}
      </div>
    </div>
  );
}

function MemberCard({ member, role }: { member: RosterMember; role: string }) {
  const status = STATUS[member.status];
  return (
    <div
      className={`glass-card relative overflow-hidden rounded-2xl p-5 flex flex-col items-center text-center border border-white/10${
        member.status === 'offline' ? ' opacity-60' : ''
      }`}
    >
      <span className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-transparent ${status.glow} to-transparent`} />

      <Avatar key={member.avatar} member={member} />
      <div className="mt-5 max-w-full font-display font-bold text-lg leading-tight text-white uppercase truncate">
        {member.name}
      </div>
      <div className="mt-1 max-w-full text-xs font-mono text-silver/70 truncate">@{member.handle}</div>

      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <span className="px-2.5 py-1 rounded-lg bg-steel border border-white/20 text-[10px] font-bold uppercase tracking-wide text-white">
          {role}
        </span>
        {member.tags.map((tag) => (
          <span
            key={tag}
            className="px-2.5 py-1 rounded-lg bg-graphite border border-white/10 text-[10px] font-semibold uppercase tracking-wide text-silver"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-5 h-px w-full bg-white/[0.07]" />
      <div className={`mt-4 text-xs font-semibold ${status.text}`}>{status.label}</div>

      {member.activities.map((a) => (
        <ActivityBox key={`${a.verb}-${a.title}`} activity={a} />
      ))}
    </div>
  );
}

function ActivityBox({ activity }: { activity: Activity }) {
  const color = activity.kind === 'spotify' ? 'text-[#1ED760]' : 'text-platinum';
  return (
    <div className="mt-3 w-full flex items-center gap-3 rounded-xl border border-white/[0.08] bg-black/50 p-2.5 text-left">
      <div className="relative shrink-0 w-10 h-10 rounded-md overflow-hidden bg-graphite flex items-center justify-center text-silver">
        <ActivityIcon kind={activity.kind} className="w-5 h-5" />
        {activity.image && <SafeImage key={activity.image} src={activity.image} alt="" className="absolute inset-0 w-full h-full object-cover" />}
      </div>
      <div className="min-w-0">
        <div className={`flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide ${color}`}>
          <ActivityIcon kind={activity.kind} className="w-3 h-3 shrink-0" />
          {activity.verb}
        </div>
        <div className="text-[13px] leading-snug font-semibold text-white truncate" title={activity.title}>
          {activity.title}
        </div>
        {activity.detail && (
          <div className="text-xs leading-snug text-silver truncate" title={activity.detail}>
            {activity.detail}
          </div>
        )}
      </div>
    </div>
  );
}

function ActivityIcon({ kind, className }: { kind: Activity['kind']; className: string }) {
  if (kind === 'spotify') {
    return (
      <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
      </svg>
    );
  }
  const paths = {
    game: 'M7.5 10v4M5.5 12h4M15.5 13.5h.01M18 10.5h.01M7.5 6.5h9a5.5 5.5 0 010 11h-9a5.5 5.5 0 010-11z',
    voice: 'M11 5L6 9H3v6h3l5 4V5zM15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13',
    other: 'M10 8.5l5.5 3.5-5.5 3.5v-7zM21.5 12a9.5 9.5 0 11-19 0 9.5 9.5 0 0119 0z',
  };
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d={paths[kind]} />
    </svg>
  );
}

function Avatar({ member }: { member: RosterMember }) {
  const initial = (member.name.match(/[\p{L}\p{N}]/u)?.[0] ?? '?').toUpperCase();
  return (
    <div className="relative shrink-0 w-20 h-20">
      <div className="absolute inset-0 rounded-2xl bg-graphite border-2 border-white/15 flex items-center justify-center font-display font-bold text-2xl text-silver">
        {initial}
      </div>
      {member.avatar && (
        <SafeImage
          src={member.avatar}
          alt={member.name}
          className="absolute inset-0 w-20 h-20 rounded-2xl object-cover border-2 border-white/15"
        />
      )}
      <span
        className={`absolute -bottom-1 -right-1 w-[18px] h-[18px] rounded-full border-[3px] border-charcoal ${STATUS[member.status].dot}`}
      />
    </div>
  );
}

/** Immagine che sparisce se non si carica, lasciando vedere quello che c'e' sotto. */
function SafeImage({ src, alt, className }: { src: string; alt: string; className: string }) {
  const [broken, setBroken] = useState(false);
  if (broken) return null;
  return (
    <img
      // L'errore puo' arrivare prima che React sia attivo: si controlla anche qui
      ref={(el) => {
        if (el?.complete && el.naturalWidth === 0) setBroken(true);
      }}
      src={src}
      alt={alt}
      className={className}
      onError={() => setBroken(true)}
    />
  );
}
