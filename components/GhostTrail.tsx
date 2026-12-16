'use client';

import { useEffect, useRef } from 'react';

/** Dalla punta della freccia, che e' il punto che clicca, al suo centro: il fumo esce da li'. */
const FROM = { x: 5, y: 9 };
/** Quanto dura il fumo, in millisecondi. */
const LIFE = 1500;
/** Il fumo e' un velo: tanti fili affiancati (STRANDS), ognuno con un punto per ogni fila (ROWS). */
const STRANDS = 36;
const ROWS = 240;
/** Distanza minima tra una fila e l'altra, in pixel. Nei movimenti veloci si allunga da sola. */
const GAP = 5;
/**
 * I primi fili non si vedono come linee ma come aloni: SHADE scuri, l'ombra che stacca il fumo da
 * quello che ha sotto, e poi quelli chiari, che danno corpo al velo.
 */
const SHADE = 4;
const SOFT = 9;

/**
 * Aria che gira: onde incrociate di grandezza diversa (in pixel) e forza diversa (pixel al
 * secondo). Spostano senza comprimere, come l'aria vera, e cosi' il velo si piega da solo.
 */
const AIR = [
  { size: 270, force: 40, angle: 0.4, speed: 0.5 },
  { size: 165, force: 50, angle: 2.3, speed: -0.8 },
  { size: 110, force: 42, angle: 1.3, speed: 1.1 },
  { size: 72, force: 22, angle: 2.9, speed: -1.5 },
].map(({ size, force, angle, speed }) => {
  const k = (Math.PI * 2) / size;
  return { kx: Math.cos(angle) * k, ky: Math.sin(angle) * k, vx: -Math.sin(angle) * force, vy: Math.cos(angle) * force, speed };
});

/** Con "dots" a zero si disegnano linee sfumate ai lati, altrimenti aloni (dots = pixel veri per pixel). */
const VERTEX = `
attribute vec4 a;
uniform vec2 size;
uniform mediump float dots;
varying vec2 v;
void main() {
  v = a.zw;
  gl_PointSize = 2.0 * a.z * dots;
  gl_Position = vec4(a.x / size.x * 2.0 - 1.0, 1.0 - a.y / size.y * 2.0, 0.0, 1.0);
}`;

const FRAGMENT = `
precision mediump float;
uniform mediump float dots;
varying vec2 v;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float soft = max(0.0, 1.0 - (dots > 0.0 ? dot(p, p) : v.x * v.x));
  float a = abs(v.y) * soft * soft;
  gl_FragColor = vec4(v.y < 0.0 ? vec3(0.0) : vec3(0.93, 0.935, 0.96) * a, a);
}`;

interface Point {
  x: number;
  y: number;
  time: number;
}

interface Row {
  /** Per ogni filo: x, y e velocita'. */
  data: Float32Array;
  born: number;
  travel: number;
  /** Quanto fumo c'e' in questo punto: andando veloci si stende e si assottiglia. */
  thickness: number;
  /** Prima fila dopo una pausa: non si collega a quella prima. */
  start: boolean;
}

/**
 * Scia di fumo dietro al cursore. Si disegna solo mentre il mouse si muove e fino a quando il fumo
 * e' svanito; con il dito non compare.
 */
export default function GhostTrail() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const mesh = new Float32Array(ROWS * STRANDS * 8);
    let paint: ((rows: number, detail: number) => void) | null | undefined;
    /** Nitidezza: se il computer fatica si dimezza, invece di far andare a scatti la pagina. */
    let detail = 1;
    let slow = 0;
    let rows: Row[] = [];
    let last: Point | null = null;
    /** Direzione con cui il cursore e' arrivato all'ultimo punto. */
    let heading = { x: 0, y: 0 };
    let travel = 0;
    let pending = 0;
    /** La prossima fila comincia una scia nuova: dopo una pausa, o rientrando nella pagina. */
    let cut = true;
    let speed = 0;
    let before = 0;
    let frame = 0;

    const draw = (now: number) => {
      const dt = Math.min(0.034, Math.max(0, now - before) / 1000);
      slow = now - before > 30 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 12) {
        detail = Math.max(0.25, detail / 2);
        slow = 0;
      }
      before = now;
      while (rows[0] && now - rows[0].born >= LIFE) rows.shift();
      for (const row of rows) drift(row, now, dt);
      weave(rows, mesh, now, travel);
      paint?.(rows.length, detail);
      frame = rows.length > 0 ? requestAnimationFrame(draw) : 0;
    };

    const extend = (to: Point) => {
      if (!last) {
        last = to;
        return;
      }
      const from = last;
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const length = Math.hypot(dx, dy);
      if (length === 0) return;
      const paused = to.time - from.time > 90;
      const since = paused ? to.time - 16 : from.time;
      speed += (length / Math.max(1, to.time - since) - speed) * (paused ? 1 : 0.35);
      if (paused) cut = true;
      if (cut) heading = { x: dx / length, y: dy / length };

      // Curva che parte nella direzione di prima: i movimenti veloci non fanno spigoli
      const gap = Math.max(GAP, (speed * LIFE) / (ROWS * 0.85));
      const ax = heading.x * length;
      const ay = heading.y * length;
      for (let at = gap - pending; at <= length; at += gap) {
        const t = at / length;
        const a = t * (1 - t) * (1 - t);
        const b = t * t * (3 - 2 * t) + t * t * (t - 1);
        const tx = (1 - t) * (1 - 3 * t) * ax + t * (4 - 3 * t) * dx;
        const ty = (1 - t) * (1 - 3 * t) * ay + t * (4 - 3 * t) * dy;
        const size = Math.hypot(tx, ty) || 1;
        rows.push(
          makeRow({
            x: from.x + a * ax + b * dx,
            y: from.y + a * ay + b * dy,
            dirX: tx / size,
            dirY: ty / size,
            speed,
            born: since + (to.time - since) * t,
            travel: travel + at,
            start: cut,
          }),
        );
        cut = false;
      }
      pending = (pending + length) % gap;
      travel += length;
      heading = { x: dx / length, y: dy / length };
      if (rows.length > ROWS) rows = rows.slice(-ROWS);
      last = to;
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (paint === undefined) paint = makePainter(canvas, mesh);
      if (!paint) return;
      const steps = e.getCoalescedEvents?.() ?? [];
      for (const { clientX, clientY, timeStamp } of steps.length > 0 ? steps : [e]) {
        extend({ x: clientX + FROM.x, y: clientY + FROM.y, time: timeStamp });
      }
      if (!frame && rows.length > 0) {
        before = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };

    // Uscendo dalla pagina e rientrando altrove non si tira una riga in mezzo
    const leave = () => {
      last = null;
      cut = true;
    };
    const lost = (e: Event) => {
      e.preventDefault();
      paint = null;
    };
    const restored = () => {
      paint = undefined;
    };

    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] h-full w-full" />;
}

/** Posto di un filo nel velo, da -1 (un bordo) a 1 (l'altro). */
const PLACE = Array.from({ length: STRANDS }, (_, s) => {
  if (s < SHADE) return ((s + 0.5) / SHADE) * 1.4 - 0.7;
  if (s < SOFT) return ((s - SHADE + 0.5) / (SOFT - SHADE)) * 1.6 - 0.8;
  return ((s - SOFT) / (STRANDS - SOFT - 1)) * 2 - 1;
});

interface Birth extends Pick<Row, 'born' | 'travel' | 'start'> {
  x: number;
  y: number;
  dirX: number;
  dirY: number;
  /** Pixel al millisecondo. */
  speed: number;
}

/** Una fila nuova: i fili nascono stretti e si portano dietro un po' della corsa del cursore. */
function makeRow({ x, y, dirX, dirY, speed, born, travel, start }: Birth): Row {
  const data = new Float32Array(STRANDS * 4);
  const push = Math.min(1, speed / 1.4);
  // Dietro a qualcosa che corre l'aria ondeggia a destra e a sinistra
  const sway = Math.sin(travel * 0.021) * 34 + Math.sin(travel * 0.0087 + 1.7) * 34;
  for (let s = 0; s < STRANDS; s++) {
    const p = PLACE[s]!;
    const along = 150 * push * (1 - p * p) + 24 * push * Math.sin(p * 7 + travel * 0.013);
    const across = p * (34 + 30 * push) + sway * push + 34 * Math.sin(p * 4.2 + travel * 0.017);
    data[s * 4] = x - dirY * p * 2.6;
    data[s * 4 + 1] = y + dirX * p * 2.6;
    data[s * 4 + 2] = dirX * along - dirY * across;
    data[s * 4 + 3] = dirY * along + dirX * across;
  }
  return { data, born, travel, start, thickness: 1 / (1 + speed * 0.16) };
}

/** Sposta una fila: la spinta iniziale si smorza, poi la porta l'aria, e il fumo sale. */
function drift({ data, born }: Row, now: number, dt: number) {
  const age = Math.max(0, now - born) / LIFE;
  const keep = Math.exp(-dt * 3.4);
  const air = Math.min(1, 0.15 + age * 2);
  const clock = now / 1000;
  for (let i = 0; i < data.length; i += 4) {
    const x = data[i]!;
    const y = data[i + 1]!;
    let vx = 0;
    let vy = -26 * age;
    for (let w = 0; w < AIR.length; w++) {
      const wave = AIR[w]!;
      const c = Math.cos(x * wave.kx + y * wave.ky + clock * wave.speed) * air;
      vx += wave.vx * c;
      vy += wave.vy * c;
    }
    data[i] = x + (data[i + 2]! + vx) * dt;
    data[i + 1] = y + (data[i + 3]! + vy) * dt;
    data[i + 2]! *= keep;
    data[i + 3]! *= keep;
  }
}

/**
 * Prepara cosa disegnare: per ogni punto due vertici con x, y, lato e intensita' (sotto zero e'
 * ombra). Gli aloni usano solo il primo, con il raggio al posto del lato.
 */
function weave(rows: Row[], mesh: Float32Array, now: number, travel: number) {
  let o = 0;
  rows.forEach((row, r) => {
    const next = rows[r + 1];
    const a = row.start ? row : (rows[r - 1] ?? row);
    const b = next && !next.start ? next : row;
    const age = Math.min(1, Math.max(0, (now - row.born) / LIFE));
    // Invisibile sul cursore e alle due estremita', cosi' non si vede dove comincia
    const open = row.start || next?.start ? 0 : Math.min(1, (travel - row.travel) / 16 + age * 5);
    const left = (1 - age) ** 1.4 * open * row.thickness;
    for (let s = 0; s < STRANDS; s++) {
      const i = s * 4;
      const p = PLACE[s]!;
      const tx = b.data[i]! - a.data[i]!;
      const ty = b.data[i + 1]! - a.data[i + 1]!;
      const size = Math.sqrt(tx * tx + ty * ty) || 1;
      const there = left * (1 - 0.5 * p * p);
      if (s < SOFT) {
        // Aloni in fila: piu' sono fitti piu' ognuno e' tenue, cosi' non si contano
        const radius = 9 + 30 * age;
        const alpha = there * Math.min(1, size / radius) * (s < SHADE ? -0.16 : 0.07);
        mesh[o] = row.data[i]!;
        mesh[o + 1] = row.data[i + 1]!;
        mesh[o + 2] = radius;
        mesh[o + 3] = alpha;
        o += 8;
        continue;
      }
      // Il fumo non e' mai uguale: lungo la scia certi fili si infittiscono e altri spariscono
      const grain = 0.55 + 0.45 * Math.sin(row.travel * 0.019 + s * 2.4) * Math.sin(row.travel * 0.0071 - s * 1.3);
      const alpha = (there * 0.46 * grain) / (0.75 + 1.7 * age);
      const half = 1.2 + 5 * age;
      const nx = (-ty / size) * half;
      const ny = (tx / size) * half;
      mesh[o++] = row.data[i]! + nx;
      mesh[o++] = row.data[i + 1]! + ny;
      mesh[o++] = 1;
      mesh[o++] = alpha;
      mesh[o++] = row.data[i]! - nx;
      mesh[o++] = row.data[i + 1]! - ny;
      mesh[o++] = -1;
      mesh[o++] = alpha;
    }
  });
}

/**
 * Prepara il disegno. Va bene anche con l'accelerazione grafica del browser spenta: allora disegna
 * il processore. Null solo se il browser non conosce proprio WebGL.
 */
function makePainter(canvas: HTMLCanvasElement, mesh: Float32Array) {
  const gl = canvas.getContext('webgl', { antialias: false, depth: false });
  const program = gl?.createProgram();
  if (!gl || !program) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // Prima tutta l'ombra, poi gli aloni, poi i fili: due triangoli tra un punto e il successivo
  const order: number[] = [];
  const layer = (from: number, to: number, lines: boolean) => {
    const first = order.length * Uint16Array.BYTES_PER_ELEMENT;
    for (let r = 0; r < (lines ? ROWS - 1 : ROWS); r++) {
      for (let s = from; s < to; s++) {
        const a = (r * STRANDS + s) * 2;
        const b = a + STRANDS * 2;
        order.push(...(lines ? [a, a + 1, b, b, a + 1, b + 1] : [a]));
      }
    }
    return { first, lines, perRow: (to - from) * (lines ? 6 : 1) };
  };
  const layers = [layer(0, SHADE, false), layer(SHADE, SOFT, false), layer(SOFT, STRANDS, true)];
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, mesh.byteLength, gl.DYNAMIC_DRAW);
  const slot = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(slot);
  gl.vertexAttribPointer(slot, 4, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const size = gl.getUniformLocation(program, 'size');
  const dots = gl.getUniformLocation(program, 'dots');

  return (rows: number, detail: number) => {
    const ratio = Math.min(window.devicePixelRatio, 2) * detail;
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (rows < 2) return;
    gl.uniform2f(size, canvas.clientWidth, canvas.clientHeight);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, mesh.subarray(0, rows * STRANDS * 8));
    for (const { first, lines, perRow } of layers) {
      gl.uniform1f(dots, lines ? 0 : ratio);
      gl.drawElements(lines ? gl.TRIANGLES : gl.POINTS, (lines ? rows - 1 : rows) * perRow, gl.UNSIGNED_SHORT, first);
    }
  };
}
