'use client';

import { useEffect, useRef } from 'react';
import tall from './wall-tall.webp';
import wide from './wall.webp';

/**
 * Sfondo di tutta la pagina: un muro graffiato, fermo mentre la pagina scorre. Nella parte
 * iniziale il cursore lo illumina un poco dove passa, come una torcia: si accendono la vernice e i
 * graffi, il nero no. Piu' sotto il muro e' quasi tutto coperto, e la torcia si spegne.
 */
export default function Wall() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const light = ref.current;
    const hero = document.getElementById('home');
    if (!light || !hero) return;
    const now = { x: 0, y: 0 };
    const goal = { x: 0, y: 0 };
    let lit = false;
    let frame = 0;

    const shine = (on: boolean) => {
      if (on === lit) return;
      lit = on;
      light.style.opacity = on ? '1' : '0';
    };
    const step = () => {
      now.x += (goal.x - now.x) * 0.14;
      now.y += (goal.y - now.y) * 0.14;
      light.style.transform = `translate(${now.x.toFixed(1)}px, ${now.y.toFixed(1)}px)`;
      const left = Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y);
      frame = lit && left > 0.5 ? requestAnimationFrame(step) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (window.scrollY + e.clientY > hero.offsetHeight) {
        shine(false);
        return;
      }
      goal.x = e.clientX;
      goal.y = e.clientY;
      // Si accende gia' sul posto, senza attraversare lo schermo
      if (!lit) Object.assign(now, goal);
      shine(true);
      frame ||= requestAnimationFrame(step);
    };
    const leave = () => shine(false);

    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <div aria-hidden="true" className="wall pointer-events-none fixed inset-0 -z-10 isolate overflow-hidden">
      <picture>
        <source media="(max-aspect-ratio: 4/5)" srcSet={tall.src} />
        <img src={wide.src} alt="" draggable={false} className="h-full w-full object-cover" />
      </picture>
      <div
        ref={ref}
        className="absolute -left-[22rem] -top-[22rem] h-[44rem] w-[44rem] opacity-0 mix-blend-color-dodge transition-opacity duration-500 bg-[radial-gradient(closest-side,rgb(110_110_116),rgb(64_64_68)_38%,black)]"
      />
    </div>
  );
}
