import { ActivePlayers } from './LiveRoster';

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

            {/* CENTERPIECE: 3D GHOST LOGO BEHIND PHANTOMM WORDMARK */}
            <div className="relative w-full max-w-3xl mx-auto flex flex-col items-center justify-center py-4 sm:py-6 select-none">

                {/* Sharp 3D Ghost Mascot in White, Grey, and Black */}
                <div className="w-64 sm:w-80 md:w-96 animate-float pointer-events-none">
                    <svg viewBox="0 0 400 340" className="w-full h-auto drop-shadow-[0_25px_35px_rgba(0,0,0,0.95)]" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            {/* Metallic/Satin 3D Greyscale Gradients */}
                            <radialGradient id="head3D" cx="42%" cy="32%" r="65%">
                                <stop offset="0%" stopColor="#FFFFFF"/>
                                <stop offset="45%" stopColor="#D4D4D8"/>
                                <stop offset="80%" stopColor="#71717A"/>
                                <stop offset="100%" stopColor="#27272A"/>
                            </radialGradient>

                            <linearGradient id="spikeLeft" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#FFFFFF"/>
                                <stop offset="55%" stopColor="#A1A1AA"/>
                                <stop offset="100%" stopColor="#3F3F46"/>
                            </linearGradient>

                            <linearGradient id="spikeRight" x1="100%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" stopColor="#F4F4F5"/>
                                <stop offset="55%" stopColor="#71717A"/>
                                <stop offset="100%" stopColor="#18181B"/>
                            </linearGradient>

                            <linearGradient id="clawGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" stopColor="#F4F4F5"/>
                                <stop offset="60%" stopColor="#A1A1AA"/>
                                <stop offset="100%" stopColor="#27272A"/>
                            </linearGradient>
                        </defs>

                        {/* Lower pointed tail (visible beneath text) */}
                        <polygon points="175,245 200,332 218,265" fill="url(#spikeLeft)"/>
                        <polygon points="195,250 228,312 232,245" fill="#52525B"/>

                        {/* Large upper horns / spikes */}
                        <polygon points="62,48 152,92 115,148" fill="url(#spikeLeft)"/>
                        <polygon points="62,48 115,148 96,125" fill="#52525B"/>

                        <polygon points="338,48 248,92 285,148" fill="url(#spikeRight)"/>
                        <polygon points="338,48 285,148 304,125" fill="#27272A"/>

                        {/* Mid side spikes */}
                        <polygon points="44,122 118,125 95,168" fill="url(#spikeLeft)"/>
                        <polygon points="356,122 282,125 305,168" fill="url(#spikeRight)"/>

                        {/* Lower side spikes */}
                        <polygon points="68,175 122,165 108,202" fill="#71717A"/>
                        <polygon points="332,175 278,165 292,202" fill="#3F3F46"/>

                        {/* Main 3D Spherical Head */}
                        <ellipse cx="200" cy="158" rx="96" ry="92" fill="url(#head3D)"/>
                        {/* Inner shadow along bottom edge of head */}
                        <path d="M108,175 C120,235 280,235 292,175 C275,218 125,218 108,175 Z" fill="#18181B" opacity="0.65"/>

                        {/* Aggressive Left Eye */}
                        <path d="M135,132 L182,154 L166,176 L132,166 Z" fill="#09090B"/>
                        <path d="M135,132 L182,154" stroke="#FFFFFF" strokeWidth="2" opacity="0.7"/>
                        {/* White Pupil */}
                        <circle cx="156" cy="155" r="5.5" fill="#FFFFFF"/>

                        {/* Aggressive Right Eye */}
                        <path d="M265,132 L218,154 L234,176 L268,166 Z" fill="#09090B"/>
                        <path d="M265,132 L218,154" stroke="#D4D4D8" strokeWidth="2" opacity="0.6"/>
                        {/* White Pupil */}
                        <circle cx="244" cy="155" r="5.5" fill="#FFFFFF"/>

                        {/* Sinister Jagged Mouth */}
                        <path d="M140,188 L155,200 L168,191 L182,203 L200,192 L218,203 L232,191 L245,200 L260,188 
                                 C252,226 148,226 140,188 Z" fill="#09090B"/>
                        {/* Lower Teeth */}
                        <polygon points="164,215 172,207 180,217 190,208 200,218 210,208 220,217 228,207 236,215 225,222 175,222" fill="#D4D4D8"/>

                        {/* Left Claw gripping the wordmark */}
                        <g>
                            <path d="M72,248 C75,212 105,198 135,215 C152,225 162,242 158,258 L138,255 C138,242 128,234 118,238 L112,258 L94,256 C95,243 88,238 82,246 Z" fill="url(#clawGrad)" stroke="#09090B" strokeWidth="3"/>
                        </g>

                        {/* Right Claw gripping the wordmark */}
                        <g>
                            <path d="M328,248 C325,212 295,198 265,215 C248,225 238,242 242,258 L262,255 C262,242 272,234 282,238 L288,258 L306,256 C305,243 312,238 318,246 Z" fill="url(#clawGrad)" stroke="#09090B" strokeWidth="3"/>
                        </g>
                    </svg>
                </div>

                {/* FOREGROUND PHANTOMM WORDMARK OVERLAYING THE LOGO */}
                <div className="-mt-16 sm:-mt-20 md:-mt-24 relative z-20 px-2">
                    <h1 className="font-display font-bold text-5xl sm:text-7xl md:text-8xl tracking-[0.06em] uppercase metallic-text leading-none">
                        PHANTOMM
                    </h1>
                    {/* Clean geometric underline */}
                    <div className="h-1 w-40 sm:w-56 mx-auto mt-3 bg-gradient-to-r from-transparent via-white to-transparent rounded-full opacity-80"></div>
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

            {/* Centered Quick Stats Bar (2 Cards) */}
            <div className="mt-14 w-full max-w-xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="glass-card rounded-2xl p-5 text-center">
                    <div className="font-display font-bold text-3xl sm:text-4xl text-white">0</div>
                    <div className="mt-1 text-xs uppercase tracking-widest text-silver">Tournaments & Scrims Won</div>
                </div>
                <div className="glass-card rounded-2xl p-5 text-center">
                    <div id="active-players-count" className="font-display font-bold text-3xl sm:text-4xl text-white"><ActivePlayers /></div>
                    <div className="mt-1 text-xs uppercase tracking-widest text-silver">Active Players</div>
                </div>
            </div>
        </div>
    </section>
  );
}
