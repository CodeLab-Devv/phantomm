import type { ReactNode } from 'react';
import InView from './InView';
import { turn } from './motion';

// Come nella versione HTML, roster e footer stanno dentro questa sezione:
// sfondo e margini laterali dipendono da questo annidamento.
export default function About({ children }: { children: ReactNode }) {
  return (
    <section id="about" className="py-24 px-4 sm:px-6 lg:px-8 border-t border-white/10 bg-obsidian/[0.86]">
        <div className="max-w-7xl mx-auto">
            <InView className="max-w-3xl">
                <span className="m-rise inline-block text-xs font-bold uppercase tracking-[0.2em] text-silver">01 // IDENTITY & PLAYSTYLE</span>
                <h2 className="m-title mt-2 font-display font-bold text-3xl sm:text-5xl text-white uppercase tracking-tight">
                    <span style={turn(1)}>Built to compete on FiveM</span>
                </h2>
                <p style={turn(3)} className="m-rise mt-4 text-silver text-base sm:text-lg leading-relaxed">
                    <strong className="text-white">PHANTOMM</strong> was forged from a passion for the FiveM PvP and competitive scene. Every rotation, peek, and push is executed with discipline and ice-cold composure.
                </p>
            </InView>

            {/* 4 Team Pillars */}
            <InView className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Card 1 */}
                <div style={turn(0)} className="m-rise glass-card rounded-2xl p-6 flex flex-col justify-between">
                    <div>
                        <div className="w-12 h-12 rounded-xl bg-graphite border border-white/15 flex items-center justify-center mb-5 text-white">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path className="m-draw" style={turn(0, 350)} pathLength="1" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"/>
                            </svg>
                        </div>
                        <h3 className="font-display font-bold text-xl text-white uppercase">Tactics & Callouts</h3>
                        <p className="mt-2.5 text-sm text-silver leading-relaxed">
                            Clean radio comms, zero panic in clutch situations, and total control of strategic angles across competitive maps.
                        </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-white/5 text-xs font-mono text-silver/70">COMMS // ZERO NOISE</div>
                </div>

                {/* Card 2 */}
                <div style={turn(1)} className="m-rise glass-card rounded-2xl p-6 flex flex-col justify-between">
                    <div>
                        <div className="w-12 h-12 rounded-xl bg-graphite border border-white/15 flex items-center justify-center mb-5 text-white">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <circle className="m-draw" style={turn(1, 350)} pathLength="1" cx="12" cy="12" r="9" strokeWidth="1.8"/>
                                <line className="m-draw" style={turn(1, 350)} pathLength="1" x1="12" y1="3" x2="12" y2="7" strokeWidth="1.8"/>
                                <line className="m-draw" style={turn(1, 350)} pathLength="1" x1="12" y1="17" x2="12" y2="21" strokeWidth="1.8"/>
                                <line className="m-draw" style={turn(1, 350)} pathLength="1" x1="3" y1="12" x2="7" y2="12" strokeWidth="1.8"/>
                                <line className="m-draw" style={turn(1, 350)} pathLength="1" x1="17" y1="12" x2="21" y2="12" strokeWidth="1.8"/>
                            </svg>
                        </div>
                        <h3 className="font-display font-bold text-xl text-white uppercase">Aim & Reflexes</h3>
                        <p className="mt-2.5 text-sm text-silver leading-relaxed">
                            Consistent grinding on PvP arena servers, smooth tracking, recoil control, and mastery of movement mechanics.
                        </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-white/5 text-xs font-mono text-silver/70">PRECISION // FOCUS</div>
                </div>

                {/* Card 3 */}
                <div style={turn(2)} className="m-rise glass-card rounded-2xl p-6 flex flex-col justify-between">
                    <div>
                        <div className="w-12 h-12 rounded-xl bg-graphite border border-white/15 flex items-center justify-center mb-5 text-white">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path className="m-draw" style={turn(2, 350)} pathLength="1" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"/>
                            </svg>
                        </div>
                        <h3 className="font-display font-bold text-xl text-white uppercase">Team Synergy</h3>
                        <p className="mt-2.5 text-sm text-silver leading-relaxed">
                            Coordinated executes, disciplined holds, and high-intensity competitive matches built on complete trust between teammates.
                        </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-white/5 text-xs font-mono text-silver/70">SQUAD // LOCKED</div>
                </div>

                {/* Card 4 */}
                <div style={turn(3)} className="m-rise glass-card rounded-2xl p-6 flex flex-col justify-between">
                    <div>
                        <div className="w-12 h-12 rounded-xl bg-graphite border border-white/15 flex items-center justify-center mb-5 text-white">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path className="m-draw" style={turn(3, 350)} pathLength="1" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                            </svg>
                        </div>
                        <h3 className="font-display font-bold text-xl text-white uppercase">Fair Play & Integrity</h3>
                        <p className="mt-2.5 text-sm text-silver leading-relaxed">
                            Zero tolerance for cheats, exploits, or toxicity. Every PHANTOMM player represents the tag with integrity and respect.
                        </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-white/5 text-xs font-mono text-silver/70">INTEGRITY // VERIFIED</div>
                </div>
            </InView>
        </div>
      {children}
    </section>
  );
}
