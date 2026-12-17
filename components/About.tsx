import type { ReactNode } from 'react';
import InView from './InView';
import { turn } from './motion';
import Posters from './Posters';

// Come nella versione HTML, roster e footer stanno dentro questa sezione:
// sfondo e margini laterali dipendono da questo annidamento. Il taglio di lato serve ai manifesti:
// aspettano ingranditi, e sul telefono allargherebbero la pagina.
export default function About({ children }: { children: ReactNode }) {
  return (
    <section id="about" className="overflow-x-clip py-24 px-4 sm:px-6 lg:px-8 border-t border-white/10 bg-obsidian/[0.86]">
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

            <Posters />
        </div>
      {children}
    </section>
  );
}
