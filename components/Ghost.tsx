'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import ghost from './ghost.webp';

/** Occhi in coordinate dell'immagine (1040x760): il nero dentro cui si muove la pupilla, e il suo centro. */
const EYES = [
  {
    id: 'ghost-eye-left',
    shape:
      'M460 268L468 276L477 288L471 297L447 298L411 297L389 295L380 292L370 287L363 278L359 268L356 256L355 244L354 229L356 213L361 196L376 190L400 209L422 229L436 243L446 254L455 262z',
    x: 421.5,
    y: 268,
  },
  {
    id: 'ghost-eye-right',
    shape:
      'M668 268L664 278L655 286L644 291L626 294L599 295L569 296L556 295L550 287L558 275L570 262L578 253L589 242L604 226L626 206L651 185L666 193L671 211L673 227L674 242L672 255z',
    x: 603.5,
    y: 267.5,
  },
];

/** Quanto si spostano al massimo le pupille, nelle stesse coordinate. */
const REACH = { x: 17, y: 10 };

/** Il fantasmino: galleggia, sbatte gli occhi e segue il mouse con lo sguardo. */
export default function Ghost() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const now = { x: 0, y: 0 };
    const goal = { x: 0, y: 0 };
    let frame = 0;

    // Lo sguardo raggiunge il mouse con un piccolo ritardo, e quando arriva si ferma
    const step = () => {
      now.x += (goal.x - now.x) * 0.12;
      now.y += (goal.y - now.y) * 0.12;
      el.style.setProperty('--look-x', `${now.x.toFixed(2)}px`);
      el.style.setProperty('--look-y', `${now.y.toFixed(2)}px`);
      const left = Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y);
      frame = left > 0.05 ? requestAnimationFrame(step) : 0;
    };
    const lookAt = (x: number, y: number) => {
      goal.x = x * REACH.x;
      goal.y = y * REACH.y;
      frame ||= requestAnimationFrame(step);
    };
    const follow = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const box = el.getBoundingClientRect();
      if (box.bottom < 0) return;
      const dx = e.clientX - (box.left + box.width * 0.49);
      const dy = e.clientY - (box.top + box.height * 0.35);
      const reach = Math.max(Math.hypot(dx, dy), box.width * 0.6);
      lookAt(dx / reach, dy / reach);
    };
    const rest = () => lookAt(0, 0);

    window.addEventListener('pointermove', follow, { passive: true });
    document.documentElement.addEventListener('pointerleave', rest);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', follow);
      document.documentElement.removeEventListener('pointerleave', rest);
    };
  }, []);

  return (
    <div ref={root} className="pointer-events-none relative animate-float">
      <Image src={ghost} alt="" priority unoptimized draggable={false} className="ghost-body h-auto w-full" />
      <svg viewBox="0 0 1040 760" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {EYES.map(({ id, shape, x, y }) => (
          <g key={id} clipPath={`url(#${id})`}>
            <clipPath id={id}>
              <path d={shape} />
            </clipPath>
            <g className="ghost-look">
              <circle className="ghost-pupil" cx={x} cy={y} r="14" fill="#FEFEFE" />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}
