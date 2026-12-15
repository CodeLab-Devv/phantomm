import Image from 'next/image';
import { ActivePlayers, Pistols } from './LiveRoster';
import ghost from './ghost.webp';
import wordmark from './wordmark.webp';

export default function Hero() {
  return (
    <section id="home" className="relative min-h-screen flex flex-col justify-center items-center pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-tactical-grid animate-grid-move overflow-hidden">

        {/* Subtle Decorative Background Geometric Lines */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <svg className="w-full h-full opacity-20" viewBox="0 0 1440 800" fill="none" preserveAspectRatio="xMidYMid slice">
                <path d="M-100 180 L260 180 L340 260 L620 260" stroke="#52525B" strokeWidth="1.5"/>
                <path d="M1540 620 L1180 620 L1100 540 L820 540" stroke="#52525B" strokeWidth="1.5"/>
                <path d="M1150 120 L1280 120 L1350 190 L1350 380" stroke="#71717A" strokeWidth="1"/>
                <path d="M120 680 L240 680 L310 610 L310 460" stroke="#3F3F46" strokeWidth="1"/>
                <circle cx="340" cy="260" r="3" fill="#A1A1AA"/>
                <circle cx="1100" cy="540" r="3" fill="#A1A1AA"/>
            </svg>
            {/* Radial dark vignette for depth */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_25%,#09090B_85%)]"></div>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto w-full text-center flex flex-col items-center">
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-charcoal border border-white/15 text-xs font-semibold tracking-widest uppercase text-silver mb-6">
                <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
                FIVEM COMPETITIVE TEAM • PVP & ARENA
            </div>

            {/* CENTERPIECE: 3D GHOST LOGO WITH PHANTOMM WORDMARK */}
            <div className="relative w-full max-w-3xl mx-auto flex flex-col items-center justify-center pt-4 select-none">

                {/* Due livelli con la stessa misura: il fantasmino si muove dietro, la scritta resta ferma davanti */}
                <div className="relative w-full max-w-[21rem] sm:max-w-[28rem] md:max-w-[35rem]">
                    <div className="pointer-events-none absolute inset-x-[-5%] top-[-8%] h-[96%] bg-[radial-gradient(closest-side,rgba(255,255,255,0.11),transparent)]"></div>
                    <Image src={ghost} alt="" priority unoptimized draggable={false} className="pointer-events-none relative h-auto w-full animate-float" />
                    <h1 className="pointer-events-none absolute inset-0 z-10">
                        <Image src={wordmark} alt="PHANTOMM" priority unoptimized draggable={false} className="h-auto w-full" />
                    </h1>
                </div>
            </div>

            {/* Hero Description */}
            <p className="mt-4 max-w-2xl text-base sm:text-lg text-silver leading-relaxed">
                Surgical precision, tactical coordination, and relentless presence in FiveM PvP and competitive lobbies. No trace, no noise—we strike from the shadows.
            </p>

            {/* Hero Action Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
                <a href="#roster" className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white text-obsidian font-bold text-sm tracking-wide uppercase hover:bg-platinum transition-all shadow-xl shadow-white/10 active:scale-95">
                    View Roster
                </a>
                <a href="https://discord.gg/QpjPCpvqXv" target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto px-8 py-4 rounded-xl bg-charcoal text-white border border-white/20 font-bold text-sm tracking-wide uppercase hover:bg-graphite hover:border-white/50 transition-all active:scale-95">
                    Join Discord
                </a>
            </div>

            {/* Centered Quick Stats Bar (3 Cards) */}
            <div className="mt-14 w-full max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="glass-card rounded-2xl p-5 text-center">
                    <div className="font-display font-bold text-3xl sm:text-4xl text-white">0</div>
                    <div className="mt-1 text-xs uppercase tracking-widest text-silver">Tournaments & Scrims Won</div>
                </div>
                <div className="glass-card rounded-2xl p-5 text-center">
                    <div id="active-players-count" className="font-display font-bold text-3xl sm:text-4xl text-white"><ActivePlayers /></div>
                    <div className="mt-1 text-xs uppercase tracking-widest text-silver">Active Players</div>
                </div>
                <div className="glass-card rounded-2xl p-5 text-center">
                    <div id="pistols-count" className="font-display font-bold text-3xl sm:text-4xl text-white"><Pistols /></div>
                    <div className="mt-1 text-xs uppercase tracking-widest text-silver">Pistols</div>
                </div>
            </div>
        </div>
    </section>
  );
}
