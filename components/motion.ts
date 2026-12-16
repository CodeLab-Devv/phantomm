import type { CSSProperties } from 'react';

/** Momento in cui parte un'animazione "m-": posto nella fila (70 ms l'uno) piu' un'attesa in ms. */
export const turn = (i: number, wait = 0) => ({ '--i': i, '--wait': `${wait}ms` }) as CSSProperties;
