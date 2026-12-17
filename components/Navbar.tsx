'use client';

import { useEffect, useState } from 'react';
import spiritMini from './spirit-mini.webp';

const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'roster', label: 'Roster' },
];

/** Sezione che si sta guardando: l'ultima iniziata sopra la riga al 40% dello schermo. */
function useCurrentSection() {
  const [current, setCurrent] = useState('home');

  useEffect(() => {
    const started = new Set<string>();
    // Dalla riga in su conta tutto, anche quello gia' passato: avvisa il browser, senza misurare a ogni scatto
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) started.add(target.id);
          else started.delete(target.id);
        }
        setCurrent(SECTIONS.findLast(({ id }) => started.has(id))?.id ?? 'home');
      },
      { rootMargin: '1000000px 0px -60% 0px' },
    );
    for (const { id } of SECTIONS) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  return current;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const current = useCurrentSection();
  const close = () => setOpen(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-panel border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Da md in su: due lati uguali, cosi' i link restano al centro esatto */}
            <div className="flex md:grid md:grid-cols-[1fr_auto_1fr] items-center justify-between h-20">
                {/* Brand Logo + Mini Ghost */}
                <a href="#home" className="flex items-center gap-3 group md:justify-self-start">
                    <div className="w-10 h-10 rounded-xl bg-graphite border border-white/15 flex items-center justify-center p-1.5 group-hover:border-white/50 transition-colors">
                        <img src={spiritMini.src} width={spiritMini.width} height={spiritMini.height} alt="" className="w-full" />
                    </div>
                    <span className="font-display font-bold text-2xl tracking-wider text-white">PHANTOMM</span>
                </a>

                {/* Desktop Navigation Links */}
                <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-silver">
                    {SECTIONS.map(({ id, label }) => (
                        <a key={id} href={`#${id}`} aria-current={current === id ? 'location' : undefined} className="relative transition-colors duration-300 hover:text-white aria-[current]:text-white after:absolute after:inset-x-0 after:-bottom-1.5 after:h-px after:origin-left after:scale-x-0 after:bg-white after:transition-transform after:duration-300 after:ease-out hover:after:scale-x-100 aria-[current]:after:scale-x-100">{label}</a>
                    ))}
                </nav>

                {/* Discord CTA + Mobile Menu Button */}
                <div className="flex items-center gap-3 md:justify-self-end">
                    <a href="https://discord.gg/QpjPCpvqXv" target="_blank" rel="noopener noreferrer" className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-obsidian font-semibold text-sm hover:bg-platinum transition shadow-lg shadow-white/5 active:scale-95">
                        {/* Discord SVG Icon */}
                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                            <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028z"/>
                        </svg>
                        Join Discord
                    </a>

                    {/* Mobile Hamburger Button */}
                    <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="mobile-menu" className="md:hidden p-2.5 rounded-xl bg-graphite border border-white/10 text-white hover:border-white/30" aria-label="Menu">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"/>
                        </svg>
                    </button>
                </div>
            </div>
        </div>

        {/* Mobile Menu */}
        <div id="mobile-menu" inert={!open} className={`grid md:hidden bg-charcoal transition-[grid-template-rows] duration-300 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
            <div className="min-h-0 overflow-hidden">
                <div className="border-t border-white/10 px-4 pt-3 pb-5 space-y-2">
                    {SECTIONS.map(({ id, label }) => (
                        <a key={id} onClick={close} href={`#${id}`} className="block text-center px-4 py-2.5 rounded-xl text-silver hover:text-white hover:bg-graphite transition-colors">{label}</a>
                    ))}
                    <a onClick={close} href="https://discord.gg/QpjPCpvqXv" target="_blank" rel="noopener noreferrer" className="block text-center w-full mt-2 px-4 py-3 rounded-xl bg-white text-obsidian font-semibold text-sm">
                        Join Discord
                    </a>
                </div>
            </div>
        </div>
    </header>
  );
}
