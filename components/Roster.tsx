'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { Activity, RosterMember, RosterTier, Status } from '@/lib/types';
import InView from './InView';
import { useLiveRoster } from './LiveRoster';
import { turn } from './motion';
import official from './stencil-official.webp';
import roster from './stencil-roster.webp';

/** Ogni stato ha un colore (rgb, usato con trasparenze diverse) e una forma sua, come su Discord. */
const STATUS: Record<Status, { label: string; rgb: string; text: string; icon: string }> = {
  online: {
    label: 'Online',
    rgb: '43 196 107',
    text: 'text-[#5EE39A]',
    icon: 'M8 0a8 8 0 100 16A8 8 0 008 0z',
  },
  idle: {
    label: 'Idle',
    rgb: '240 178 50',
    text: 'text-[#F8CB6B]',
    icon: 'M10.4.37A8 8 0 11.37 10.4 7.5 7.5 0 0010.4.37z',
  },
  dnd: {
    label: 'Do Not Disturb',
    rgb: '242 63 67',
    text: 'text-[#FF8286]',
    icon: 'M8 0a8 8 0 100 16A8 8 0 008 0zM4.75 6.4h6.5a1.6 1.6 0 010 3.2h-6.5a1.6 1.6 0 010-3.2z',
  },
  offline: {
    label: 'Offline',
    rgb: '128 132 142',
    text: 'text-silver',
    icon: 'M8 0a8 8 0 100 16A8 8 0 008 0zM8 4a4 4 0 100 8 4 4 0 000-8z',
  },
};

export default function Roster() {
  const { tiers, online, connected } = useLiveRoster();

  return (
    <section id="roster" className="py-24 px-4 sm:px-6 lg:px-8 border-t border-white/5">
      <div className="max-w-7xl mx-auto">
        <InView className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="m-rise inline-block text-xs font-bold uppercase tracking-[0.2em] text-silver">{'02 // ACTIVE LINEUP'}</span>
            {/* Titolo verniciato sul muro: due immagini, cosi' sul telefono va a capo da solo */}
            <h2 className="stencil mt-5 max-md:mb-5">
              <img src={official.src} width={official.width} height={official.height} alt="Official" loading="lazy" draggable={false} style={turn(1)} />
              <img src={roster.src} width={roster.width} height={roster.height} alt="Roster" loading="lazy" draggable={false} style={turn(1, 420)} />
            </h2>
          </div>
          <div style={turn(4)} className="m-rise flex shrink-0 items-center gap-3">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white/60 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
            </span>
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-silver">
              {connected ? `LIVE // ${online} ONLINE` : 'DISCORD // OFFLINE'}
            </span>
          </div>
        </InView>

        <div className="mt-12 md:mt-16 space-y-12">
          {tiers.map((tier, i) => (
            <Tier key={tier.role} tier={tier} rank={i + 1} />
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Le schede che cambiano posto (qualcuno entra, esce o apre un gioco) ci scivolano invece di saltare.
 * Va messo sul contenitore delle schede.
 */
function useSlidingChildren<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const places = useRef(new Map<HTMLElement, { x: number; y: number }>());

  const measure = () =>
    new Map(
      ([...(ref.current?.children ?? [])] as HTMLElement[]).map((el) => [el, { x: el.offsetLeft, y: el.offsetTop }]),
    );

  useLayoutEffect(() => {
    const next = measure();
    for (const [el, to] of next) {
      const from = places.current.get(el);
      if (!from || (from.x === to.x && from.y === to.y)) continue;
      el.animate(
        { translate: [`${from.x - to.x}px ${from.y - to.y}px`, '0px 0px'] },
        { duration: 550, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      );
    }
    places.current = next;
  });

  // Se cambia la larghezza della pagina le schede si spostano subito, senza animazione
  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(() => {
      places.current = measure();
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return ref;
}

/** Sezione di un ruolo: il titolo la apre e la chiude. */
function Tier({ tier, rank }: { tier: RosterTier; rank: number }) {
  const [open, setOpen] = useState(true);
  const panel = useId();
  const cards = useSlidingChildren<HTMLDivElement>();
  return (
    <InView>
      <h3>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls={panel}
          className="group flex w-full items-center gap-3 sm:gap-4 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-4 focus-visible:ring-offset-obsidian"
        >
          <span className="text-xs font-mono text-silver/80">R{rank}</span>
          <span className="min-w-0 truncate font-display font-bold text-lg sm:text-2xl text-white uppercase tracking-[0.08em] sm:tracking-[0.12em]">
            {tier.role}
          </span>
          <span className="m-rule flex-1 h-px bg-gradient-to-r from-white/20 to-transparent" />
          <span className="text-xs font-mono text-silver">{tier.members.length}</span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-charcoal text-silver transition-colors group-hover:border-white/40 group-hover:text-white">
            <svg
              className={`h-4 w-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 9l6 6 6-6" />
            </svg>
          </span>
        </button>
      </h3>
      {/* I margini negativi lasciano spazio all'ombra delle schede, che altrimenti verrebbe tagliata */}
      <div
        id={panel}
        inert={!open}
        className={`grid transition-[grid-template-rows,margin,opacity] duration-300 ease-out ${
          open ? 'grid-rows-[1fr] -mb-12 opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="-mx-4 min-h-0 overflow-hidden">
          <div ref={cards} className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 px-4 pt-5 pb-12">
            {tier.members.length > 0 ? (
              tier.members.map((m, i) => <MemberCard key={m.handle} member={m} role={tier.role} place={i} />)
            ) : (
              <div style={turn(0, 150)} className="m-rise rounded-2xl border border-dashed border-white/10 p-4 text-xs font-mono uppercase tracking-wider text-silver/40">
                &mdash; VACANT
              </div>
            )}
          </div>
        </div>
      </div>
    </InView>
  );
}

function MemberCard({ member, role, place }: { member: RosterMember; role: string; place: number }) {
  const status = STATUS[member.status];
  const offline = member.status === 'offline';
  return (
    <div
      style={{ '--st': status.rgb, ...turn(Math.min(place, 8), 150) } as CSSProperties}
      className={`m-rise glass-card relative isolate overflow-hidden rounded-2xl p-5 flex flex-col items-center text-center border border-white/10${
        offline ? ' opacity-60' : ''
      }`}
    >
      {/* Riga in alto e luce soffusa del colore dello stato */}
      <span
        key={`line-${member.status}`}
        className={`m-line absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-transparent to-transparent ${
          offline ? 'via-white/10' : 'via-[rgb(var(--st)/0.85)]'
        }`}
      />
      {!offline && (
        <span className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-44 bg-[radial-gradient(60%_100%_at_50%_0%,rgb(var(--st)/0.16),transparent)]" />
      )}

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
      <div
        key={`badge-${member.status}`}
        className={`m-new mt-4 inline-flex items-center gap-2 rounded-full border border-[rgb(var(--st)/0.35)] bg-[rgb(var(--st)/0.12)] py-1.5 pl-2.5 pr-3.5 text-[11px] font-bold uppercase leading-none tracking-[0.12em] ${status.text}`}
      >
        <StatusIcon status={member.status} className="h-3 w-3" />
        {status.label}
      </div>

      {member.activities.map((a) =>
        a.kind === 'voice' ? (
          <VoiceBox key="voice" activity={a} member={member} />
        ) : (
          <ActivityBox key={`${a.verb}-${a.title}`} activity={a} />
        ),
      )}
    </div>
  );
}

/** Nome usato per i canali privati: non si sa quale sia, quindi nemmeno chi c'e' insieme. */
const PRIVATE_CHANNEL = 'Voice channel';
const MAX_FACES = 4;

const VOICE_ICONS = {
  Muted: 'M3 3l18 18M9 9v2a3 3 0 005.1 2.1M15 10.5V6a3 3 0 00-5.9-.7M5.5 11a6.5 6.5 0 0010.9 4.8M18.5 11a6.5 6.5 0 01-.6 2.7M12 17.5V21',
  Deafened:
    'M3 3l18 18M4 15v-2a8 8 0 012.3-5.6M9.5 5.4A8 8 0 0120 13v2.5M4 15h2.5a1 1 0 011 1v3a1 1 0 01-1 1H6a2 2 0 01-2-2v-3z',
  screen: 'M3.5 5h17v11h-17zM8.5 20h7M12 16v4',
};

/** Chat vocale: canale, microfono e chi altro del roster e' nello stesso canale. */
function VoiceBox({ activity, member }: { activity: Activity; member: RosterMember }) {
  const { tiers } = useLiveRoster();
  const { title, verb, detail } = activity;
  const sharing = verb === 'Sharing screen';
  const others =
    title === PRIVATE_CHANNEL
      ? []
      : tiers
          .flatMap((t) => t.members)
          .filter((m) => m !== member && m.activities.some((a) => a.kind === 'voice' && a.title === title));
  const names = others.map((m) => m.name).join(', ');

  return (
    <div
      style={{ '--vc': '124 138 255' } as CSSProperties}
      className="m-new mt-3 w-full overflow-hidden rounded-xl border border-[rgb(var(--vc)/0.3)] bg-black/50 bg-[linear-gradient(115deg,rgb(var(--vc)/0.2),rgb(var(--vc)/0.05)_65%)] text-left"
    >
      <div className="flex items-center gap-3 p-2.5">
        <SoundBars still={detail !== null} />
        <div className="min-w-0 flex-1">
          <div className="flex h-4 items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-[#AEB8FF]">
            {sharing ? (
              <LineIcon d={VOICE_ICONS.screen} className="h-3 w-3 shrink-0" />
            ) : (
              <ActivityIcon kind="voice" className="h-3 w-3 shrink-0" />
            )}
            <span className="truncate">{verb}</span>
            {sharing && (
              <span className="ml-auto shrink-0 rounded bg-[#F23F43] px-1.5 py-[3px] leading-none tracking-wider text-white">
                Live
              </span>
            )}
          </div>
          <div className="mt-1 flex items-center gap-2">
            <span className="min-w-0 truncate text-sm font-semibold leading-snug text-white" title={title}>
              {title}
            </span>
            {detail && (
              <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded border border-white/10 bg-white/[0.07] px-1.5 py-[3px] text-[10px] font-semibold leading-none text-platinum">
                {detail in VOICE_ICONS && (
                  <LineIcon d={VOICE_ICONS[detail as keyof typeof VOICE_ICONS]} className="h-3 w-3 text-[#FF8286]" />
                )}
                {detail}
              </span>
            )}
          </div>
        </div>
      </div>
      {others.length > 0 && (
        <div className="flex items-center gap-2.5 border-t border-[rgb(var(--vc)/0.16)] bg-black/25 px-2.5 py-2">
          <div className="flex shrink-0 -space-x-1.5">
            {others.slice(0, MAX_FACES).map((m, i) => (
              <Face key={`${m.handle}-${i}`} member={m} />
            ))}
          </div>
          <span className="min-w-0 truncate text-[11px] text-silver" title={names}>
            with <span className="font-semibold text-platinum">{names}</span>
          </span>
        </div>
      )}
    </div>
  );
}

/** Barrette audio: ferme e basse se il microfono e' spento. */
function SoundBars({ still }: { still: boolean }) {
  return (
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center gap-[3px] rounded-lg bg-[rgb(var(--vc)/0.2)] ${
        still ? 'text-silver/70' : 'text-[#C3CAFF]'
      }`}
      aria-hidden="true"
    >
      {['-0.9s', '-0.35s', '-0.6s', '-0.1s'].map((delay) => (
        <span
          key={delay}
          style={{ animationDelay: delay }}
          className={`h-5 w-[3px] rounded-full bg-current ${still ? 'scale-y-[0.2]' : 'animate-voice-bar'}`}
        />
      ))}
    </div>
  );
}

function Face({ member }: { member: RosterMember }) {
  return (
    <span className="relative flex h-6 w-6 items-center justify-center overflow-hidden rounded-full bg-graphite text-[10px] font-bold text-silver ring-2 ring-[#111119]">
      {initialOf(member.name)}
      {member.avatar && (
        <SafeImage key={member.avatar} src={member.avatar} alt="" className="absolute inset-0 h-full w-full object-cover" />
      )}
    </span>
  );
}

function LineIcon({ d, className }: { d: string; className: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={d} />
    </svg>
  );
}

function ActivityBox({ activity }: { activity: Activity }) {
  const color = activity.kind === 'spotify' ? 'text-[#1ED760]' : 'text-platinum';
  return (
    <div className="m-new mt-3 w-full flex items-center gap-3 rounded-xl border border-white/[0.08] bg-black/50 p-2.5 text-left">
      <div className="relative shrink-0 w-10 h-10 rounded-md overflow-hidden bg-graphite flex items-center justify-center text-silver">
        <ActivityIcon kind={activity.kind} className="w-5 h-5" />
        {activity.image && <SafeImage key={activity.image} src={thumbnail(activity.image)} alt="" className="absolute inset-0 w-full h-full object-cover" />}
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

/** Le copertine arrivano grandi, ma si vedono in 40 pixel: dove si puo' si chiede quella piccola. */
function thumbnail(url: string): string {
  if (url.startsWith('https://i.scdn.co/')) return url.replace('ab67616d0000b273', 'ab67616d00001e02');
  if (url.startsWith('https://media.discordapp.net/')) return `${url}${url.includes('?') ? '&' : '?'}width=96&height=96`;
  return url;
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

function StatusIcon({ status, className }: { status: Status; className: string }) {
  return (
    <svg className={`shrink-0 text-[rgb(var(--st))] ${className}`} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d={STATUS[status].icon} />
    </svg>
  );
}

const initialOf = (name: string) => (name.match(/[\p{L}\p{N}]/u)?.[0] ?? '?').toUpperCase();

function Avatar({ member }: { member: RosterMember }) {
  const frame =
    member.status === 'offline'
      ? 'border-white/15'
      : 'border-[rgb(var(--st)/0.7)] shadow-[0_0_22px_rgb(var(--st)/0.28)]';
  return (
    <div className="relative shrink-0 w-20 h-20">
      <div className={`absolute inset-0 rounded-2xl bg-graphite border-2 ${frame} flex items-center justify-center font-display font-bold text-2xl text-silver`}>
        {initialOf(member.name)}
      </div>
      {member.avatar && (
        <SafeImage
          src={member.avatar}
          alt={member.name}
          className={`absolute inset-0 w-20 h-20 rounded-2xl object-cover border-2 ${frame}`}
        />
      )}
      <span className="absolute -bottom-2 -right-2 flex h-[26px] w-[26px] items-center justify-center rounded-full bg-charcoal">
        {member.status === 'online' && (
          <span className="absolute inset-1 rounded-full bg-[rgb(var(--st)/0.6)] animate-status-pulse" />
        )}
        <StatusIcon status={member.status} className="relative h-[18px] w-[18px]" />
      </span>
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
      loading="lazy"
      decoding="async"
      className={className}
      onError={() => setBroken(true)}
    />
  );
}
