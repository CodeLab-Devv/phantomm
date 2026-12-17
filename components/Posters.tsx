import type { StaticImageData } from 'next/image';
import type { CSSProperties } from 'react';
import InView from './InView';
import { turn } from './motion';
import aim from './poster-aim.webp';
import fairplay from './poster-fairplay.webp';
import fairplayWide from './poster-fairplay-wide.webp';
import synergy from './poster-synergy.webp';
import tactics from './poster-tactics.webp';
import tacticsWide from './poster-tactics-wide.webp';

interface Poster {
  title: [string, string];
  text: string;
  label: string;
  /** Carta con la stampa. Da 1024 pixel in su, se c'e', si usa quella larga. */
  paper: StaticImageData;
  wide?: StaticImageData;
  /** Carta bianca: le scritte sono nere. */
  light?: boolean;
  /** Angolo che si stacca: in basso o in alto a destra. */
  corner: 'br' | 'tr';
  tilt: number;
  /** Posto sul muro, da 1024 pixel in su. */
  place: string;
}

const POSTERS: Poster[] = [
  {
    title: ['Tactics &', 'Callouts'],
    text: 'Clean radio comms, zero panic in clutch situations, and total control of strategic angles across competitive maps.',
    label: 'COMMS // ZERO NOISE',
    paper: tactics,
    wide: tacticsWide,
    corner: 'br',
    tilt: -1.4,
    place: 'lg:left-0 lg:top-0 lg:w-[62%]',
  },
  {
    title: ['Aim &', 'Reflexes'],
    text: 'Consistent grinding on PvP arena servers, smooth tracking, recoil control, and mastery of movement mechanics.',
    label: 'PRECISION // FOCUS',
    paper: aim,
    light: true,
    corner: 'tr',
    tilt: 1.8,
    place: 'lg:right-0 lg:top-[1%] lg:w-[38%]',
  },
  {
    title: ['Team', 'Synergy'],
    text: 'Coordinated executes, disciplined holds, and high-intensity competitive matches built on complete trust between teammates.',
    label: 'SQUAD // LOCKED',
    paper: synergy,
    corner: 'br',
    tilt: -2,
    place: 'lg:bottom-0 lg:left-[1%] lg:w-[38%]',
  },
  {
    title: ['Fair Play &', 'Integrity'],
    text: 'Zero tolerance for cheats, exploits, or toxicity. Every PHANTOMM player represents the tag with integrity and respect.',
    label: 'INTEGRITY // VERIFIED',
    paper: fairplay,
    wide: fairplayWide,
    corner: 'br',
    tilt: 1.2,
    place: 'lg:bottom-[1%] lg:right-0 lg:w-[61%]',
  },
];

/** I quattro pilastri del team: manifesti strappati incollati al muro (stile in globals.css). */
export default function Posters() {
  return (
    <InView className="mt-10 grid grid-cols-1 gap-x-2 gap-y-1 sm:grid-cols-2 lg:relative lg:mt-12 lg:block lg:aspect-[1216/1090]">
      {POSTERS.map(({ title, text, label, paper, wide, light, corner, tilt, place }, i) => (
        <article
          key={label}
          data-corner={corner}
          className={`poster m-slap ${wide ? 'poster-wide' : ''} ${light ? 'text-obsidian' : 'text-white'} lg:absolute ${place}`}
          style={
            {
              ...turn(i * 2),
              '--tilt': `${tilt}deg`,
              '--shade': light ? 0.4 : 0.6,
              '--paper-tall': `url(${paper.src})`,
              '--paper-wide': `url(${(wide ?? paper).src})`,
            } as CSSProperties
          }
        >
          <div className="poster-sheet">
            <picture>
              {wide && <source media="(min-width: 1024px)" srcSet={wide.src} />}
              <img src={paper.src} alt="" loading="lazy" draggable={false} className="absolute inset-0 h-full w-full" />
            </picture>
            <div className="poster-print">
              <h3 className="poster-title font-display font-bold uppercase">
                {title[0]}
                <br />
                {title[1]}
              </h3>
              <p className={light ? 'text-obsidian/90' : 'text-platinum/90'}>{text}</p>
              <div className={`font-mono text-xs ${light ? 'text-obsidian/80' : 'text-platinum/75'}`}>{label}</div>
            </div>
          </div>
          <div aria-hidden="true" className="poster-flap" />
        </article>
      ))}
    </InView>
  );
}
