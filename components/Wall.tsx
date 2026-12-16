'use client';

import { useEffect, useRef } from 'react';
import tall from './wall-tall.webp';
import wide from './wall.webp';

/**
 * Sfondo di tutta la pagina: un muro graffiato, fermo mentre la pagina scorre. Il cursore lo
 * illumina un poco dove passa, come una torcia: si accendono la vernice e i graffi, il nero no.
 */
export default function Wall() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const light = ref.current;
    if (!light) return;
    const now = { x: 0, y: 0 };
    const goal = { x: 0, y: 0 };
    let frame = 0;

    const step = () => {
      now.x += (goal.x - now.x) * 0.14;
      now.y += (goal.y - now.y) * 0.14;
      light.style.transform = `translate(${now.x.toFixed(1)}px, ${now.y.toFixed(1)}px)`;
      const left = Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y);
      frame = left > 0.3 ? requestAnimationFrame(step) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      goal.x = e.clientX;
      goal.y = e.clientY;
      // La prima volta si accende gia' sul posto, senza attraversare lo schermo
      if (light.style.opacity !== '1') {
        Object.assign(now, goal);
        light.style.opacity = '1';
      }
      frame ||= requestAnimationFrame(step);
    };
    const leave = () => {
      light.style.opacity = '0';
    };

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
