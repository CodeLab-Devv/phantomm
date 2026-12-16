'use client';

import { useEffect, useRef, useState } from 'react';
import { useLiveRoster } from './LiveRoster';

/** Quante persone del roster sono online adesso. */
export function ActivePlayers() {
  return <RollingNumber value={useLiveRoster().online} />;
}

/** Pistole vinte meno quelle perse, dalla stanza esiti di Discord. */
export function Pistols() {
  const { pistols } = useLiveRoster();
  const last = useRef(pistols);
  const [change, setChange] = useState({ id: 0, amount: 0 });

  useEffect(() => {
    const before = last.current;
    last.current = pistols;
    if (before === null || pistols === null || before === pistols) return;
    setChange(({ id }) => ({ id: id + 1, amount: pistols - before }));
  }, [pistols]);

  if (pistols === null) return '—';
  return (
    <span className="relative inline-block">
      <RollingNumber value={pistols} />
      {change.id > 0 && (
        <span
          key={change.id}
          aria-hidden="true"
          className={`m-change absolute left-full top-1/2 ml-3 text-base leading-none ${
            change.amount > 0 ? 'text-[#5EE39A]' : 'text-[#FF8286]'
          }`}
        >
          {signed(change.amount)}
        </span>
      )}
    </span>
  );
}

const signed = (n: number) => `${n > 0 ? '+' : ''}${n.toLocaleString('en-US')}`;

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** Numero con le cifre che girano fino al valore nuovo, come un contatore. */
function RollingNumber({ value }: { value: number }) {
  const text = value.toLocaleString('en-US');
  return (
    <span data-value={value}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {[...text].map((char, i) => {
          // Contate da destra, cosi' le unita' restano le stesse quando il numero si allunga
          const key = text.length - i;
          if (!/\d/.test(char)) return <span key={key}>{char}</span>;
          return (
            <span key={key} className="relative inline-block overflow-hidden align-bottom">
              <span className="invisible">{char}</span>
              <span
                style={{ transform: `translateY(-${Number(char) * 10}%)` }}
                className="absolute inset-x-0 top-0 flex flex-col items-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              >
                {DIGITS.map((digit) => (
                  <span key={digit}>{digit}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
