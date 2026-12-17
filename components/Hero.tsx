import Ghost from './Ghost';
import { turn } from './motion';
import { ActivePlayers, Pistols } from './Stats';
import wordmark from './wordmark.webp';

export default function Hero() {
  return (
    <section id="home" data-view="in" className="relative min-h-screen flex flex-col justify-center items-center pt-24 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden">

        <div className="relative z-10 max-w-5xl mx-auto w-full text-center flex flex-col items-center">
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-charcoal border border-white/15 text-xs font-semibold tracking-widest uppercase text-silver mb-6">
                <span className="relative flex h-2 w-2">
                    <span className="absolute inset-0 rounded-full bg-white/60 animate-ping"></span>
                    <span className="relative h-2 w-2 rounded-full bg-white"></span>
                </span>
                FIVEM COMPETITIVE TEAM • PVP & ARENA
            </div>

            {/* CENTERPIECE: 3D GHOST LOGO WITH PHANTOMM WORDMARK */}
            <div className="relative w-full max-w-3xl mx-auto flex flex-col items-center justify-center pt-4 select-none">

                {/* Due livelli con la stessa misura: il fantasmino si muove dietro, la scritta resta ferma davanti */}
                <div className="relative w-full max-w-[21rem] sm:max-w-[28rem] md:max-w-[35rem]">
                    <Ghost />
                    <h1 className="pointer-events-none absolute inset-0 z-10">
                        <img src={wordmark.src} width={wordmark.width} height={wordmark.height} alt="PHANTOMM" fetchPriority="high" draggable={false} className="w-full drop-shadow-[0_10px_12px_rgba(0,0,0,0.75)]" />
                    </h1>
                </div>
            </div>

            {/* Hero Description */}
            {/* Ombra sul muro, per leggere bene il testo */}
            <p style={turn(0, 750)} className="m-rise relative before:absolute before:-inset-x-5 before:-inset-y-4 before:-z-10 before:rounded-[3rem] before:bg-obsidian/80 before:blur-xl mt-4 max-w-2xl text-base sm:text-lg text-silver leading-relaxed">
                Surgical precision, tactical coordination, and relentless presence in FiveM PvP and competitive lobbies. No trace, no noise—we strike from the shadows.
            </p>

            {/* Hero Action Buttons */}
            <div style={turn(1, 750)} className="m-rise mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
                <a href="#roster" className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white text-obsidian font-bold text-sm tracking-wide uppercase hover:bg-platinum transition shadow-xl shadow-white/10 active:scale-95">
                    View Roster
                </a>
                <a href="https://discord.gg/QpjPCpvqXv" target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto px-8 py-4 rounded-xl bg-charcoal text-white border border-white/20 font-bold text-sm tracking-wide uppercase hover:bg-graphite hover:border-white/50 transition active:scale-95">
                    Join Discord
                </a>
            </div>

            {/* Centered Quick Stats Bar (3 Cards) */}
            <div className="mt-14 w-full max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div style={turn(2, 750)} className="m-rise glass-card rounded-2xl p-5 text-center">
                    <div className="font-display font-bold text-3xl sm:text-4xl text-white">0</div>
                    <div className="mt-1 text-xs uppercase tracking-widest text-silver">Tournaments & Scrims Won</div>
                </div>
                <div style={turn(3, 750)} className="m-rise glass-card rounded-2xl p-5 text-center">
                    <div id="active-players-count" className="font-display font-bold text-3xl sm:text-4xl text-white"><ActivePlayers /></div>
                    <div className="mt-1 text-xs uppercase tracking-widest text-silver">Active Players</div>
                </div>
                <div style={turn(4, 750)} className="m-rise glass-card rounded-2xl p-5 text-center">
                    <div id="pistols-count" className="font-display font-bold text-3xl sm:text-4xl text-white"><Pistols /></div>
                    <div className="mt-1 text-xs uppercase tracking-widest text-silver">Pistols</div>
                </div>
            </div>
        </div>
    </section>
  );
}
