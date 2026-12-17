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
const THREADS = STRANDS - SOFT;
/** Distanza tra un alone e il successivo: con le file fitte ne basta uno ogni tanto, un po' piu' forte. */
const PUFF_GAP = 12;
/** La tela segue il fumo ed e' grande quanto lui, a passi di tanti pixel. */
const TILE = 128;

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

/** Sotto questa intensita' sullo schermo non cambia niente: non si disegna. */
const FAINT = 0.003;
/** Nomi dei driver che disegnano con il processore, quando l'accelerazione grafica e' spenta. */
const SOFTWARE = /basic render|swiftshader|llvmpipe|software/i;

/** Con "dots" a zero si disegnano linee sfumate ai lati, altrimenti aloni (dots = pixel veri per pixel). */
const VERTEX = `
attribute vec4 a;
uniform vec2 origin;
uniform vec2 size;
uniform mediump float dots;
varying vec2 v;
void main() {
  v = a.zw;
  gl_PointSize = 2.0 * a.z * dots;
  vec2 p = (a.xy - origin) / size * 2.0 - 1.0;
  gl_Position = vec4(p.x, -p.y, 0.0, 1.0);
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
  /** Per ogni filo quanto si vede: si decide alla nascita e poi svanisce (sotto zero e' ombra). */
  ink: Float32Array;
  born: number;
  travel: number;
  /** Numero della fila, e ogni quante file ogni filo mette un alone. */
  n: number;
  every: number;
  /** Prima fila dopo una pausa: non si collega a quella prima. */
  start: boolean;
}

/** Quello che c'e' da disegnare: x, y, lato o raggio, intensita'. Con quanti numeri sono pieni. */
interface Smoke {
  shade: Float32Array;
  glow: Float32Array;
  threads: Float32Array;
  shadeSize: number;
  glowSize: number;
  rows: number;
  /** Rettangolo che contiene tutto il fumo. */
  left: number;
  top: number;
  right: number;
  bottom: number;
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

    const smoke: Smoke = {
      shade: new Float32Array(ROWS * SHADE * 4),
      glow: new Float32Array(ROWS * (SOFT - SHADE) * 4),
      threads: new Float32Array(ROWS * THREADS * 8),
      shadeSize: 0,
      glowSize: 0,
      rows: 0,
      left: 0,
      top: 0,
      right: 0,
      bottom: 0,
    };
    let paint: ((smoke: Smoke, detail: number) => void) | null | undefined;
    /** Nitidezza: se il computer fatica si dimezza, invece di far andare a scatti la pagina. */
    let detail = 1;
    let slow = 0;
    let rows: Row[] = [];
    let last: Point | null = null;
    /** Direzione con cui il cursore e' arrivato all'ultimo punto. */
    let heading = { x: 0, y: 0 };
    let travel = 0;
    let count = 0;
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
      weave(rows, smoke, now, travel);
      paint?.(smoke, detail);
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
            n: count++,
            every: Math.max(1, Math.round(PUFF_GAP / gap)),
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
      if (paint === undefined) paint = makePainter(canvas);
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

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none invisible fixed left-0 top-0 z-[60]" />;
}

/** Posto di un filo nel velo, da -1 (un bordo) a 1 (l'altro). */
const PLACE = Array.from({ length: STRANDS }, (_, s) => {
  if (s < SHADE) return ((s + 0.5) / SHADE) * 1.4 - 0.7;
  if (s < SOFT) return ((s - SHADE + 0.5) / (SOFT - SHADE)) * 1.6 - 0.8;
  return ((s - SOFT) / (STRANDS - SOFT - 1)) * 2 - 1;
});

interface Birth extends Pick<Row, 'born' | 'travel' | 'n' | 'every' | 'start'> {
  x: number;
  y: number;
  dirX: number;
  dirY: number;
  /** Pixel al millisecondo. */
  speed: number;
}

/** Una fila nuova: i fili nascono stretti e si portano dietro un po' della corsa del cursore. */
function makeRow({ x, y, dirX, dirY, speed, born, travel, n, every, start }: Birth): Row {
  const data = new Float32Array(STRANDS * 4);
  const ink = new Float32Array(STRANDS);
  // Andando veloci il fumo si stende e si assottiglia
  const thickness = 1 / (1 + speed * 0.16);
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
    // Il fumo non e' mai uguale: lungo la scia certi fili si infittiscono e altri spariscono
    const grain = 0.55 + 0.45 * Math.sin(travel * 0.019 + s * 2.4) * Math.sin(travel * 0.0071 - s * 1.3);
    const kind = s < SHADE ? -0.16 * every : s < SOFT ? 0.07 * every : 0.46 * grain;
    ink[s] = thickness * (1 - 0.5 * p * p) * kind;
  }
  return { data, ink, born, travel, n, every, start };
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

/** Prepara cosa disegnare: gli aloni (un punto col suo raggio) e i fili (due vertici, uno per lato). */
function weave(rows: Row[], smoke: Smoke, now: number, travel: number) {
  const { shade, glow, threads } = smoke;
  let shadeSize = 0;
  let glowSize = 0;
  let o = 0;
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r]!;
    const next = rows[r + 1];
    const a = (row.start ? row : (rows[r - 1] ?? row)).data;
    const b = (next && !next.start ? next : row).data;
    const { data, ink } = row;
    const age = Math.min(1, Math.max(0, (now - row.born) / LIFE));
    // Invisibile sul cursore e alle due estremita', cosi' non si vede dove comincia
    const open = row.start || next?.start ? 0 : Math.min(1, (travel - row.travel) / 16 + age * 5);
    const fade = (1 - age) ** 1.4 * open;
    const radius = 9 + 30 * age;
    const half = 1.2 + 5 * age;
    const thin = fade / (0.75 + 1.7 * age);
    // Invecchiando gli aloni si allargano e ne basta la meta': uno si' e uno no svaniscono piano,
    // e gli altri prendono il loro posto
    const merge = Math.min(1, Math.max(0, (age - 0.18) / 0.22));
    for (let s = 0; s < STRANDS; s++) {
      const i = s * 4;
      const x = data[i]!;
      const y = data[i + 1]!;
      if (x - radius < left) left = x - radius;
      if (x + radius > right) right = x + radius;
      if (y - radius < top) top = y - radius;
      if (y + radius > bottom) bottom = y + radius;
      if (s < SOFT && (fade === 0 || (row.n + s) % row.every !== 0)) continue;
      const tx = b[i]! - a[i]!;
      const ty = b[i + 1]! - a[i + 1]!;
      const size = Math.sqrt(tx * tx + ty * ty) || 1;
      if (s < SOFT) {
        // Aloni in fila: piu' sono fitti piu' ognuno e' tenue, cosi' non si contano
        const odd = ((row.n + s) / row.every) % 2 === 1;
        const alpha = fade * ink[s]! * Math.min(1, size / radius) * (odd ? 1 - merge : 1 + merge);
        if (Math.abs(alpha) < FAINT) continue;
        const into = s < SHADE ? shade : glow;
        const at = s < SHADE ? shadeSize : glowSize;
        into[at] = x;
        into[at + 1] = y;
        into[at + 2] = radius;
        into[at + 3] = alpha;
        if (s < SHADE) shadeSize += 4;
        else glowSize += 4;
        continue;
      }
      const alpha = thin * ink[s]!;
      const nx = (-ty / size) * half;
      const ny = (tx / size) * half;
      threads[o++] = x + nx;
      threads[o++] = y + ny;
      threads[o++] = 1;
      threads[o++] = alpha;
      threads[o++] = x - nx;
      threads[o++] = y - ny;
      threads[o++] = -1;
      threads[o++] = alpha;
    }
  }
  Object.assign(smoke, { shadeSize, glowSize, rows: rows.length, left, top, right, bottom });
}

/**
 * Prepara il disegno. Va bene anche con l'accelerazione grafica del browser spenta: allora disegna
 * il processore. Null solo se il browser non conosce proprio WebGL.
 */
function makePainter(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: false, depth: false, powerPreference: 'low-power' });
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

  // I fili: due triangoli tra un punto e il successivo
  const order = new Uint16Array((ROWS - 1) * THREADS * 6);
  let o = 0;
  for (let r = 0; r < ROWS - 1; r++) {
    for (let s = 0; s < THREADS; s++) {
      const a = (r * THREADS + s) * 2;
      const b = a + THREADS * 2;
      for (const vertex of [a, a + 1, b, b, a + 1, b + 1]) order[o++] = vertex;
    }
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, order, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  const slot = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(slot);
  gl.vertexAttribPointer(slot, 4, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const origin = gl.getUniformLocation(program, 'origin');
  const size = gl.getUniformLocation(program, 'size');
  const dots = gl.getUniformLocation(program, 'dots');

  // Se disegna il processore gli si chiede meno nitidezza: e' fumo, non si nota
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const sharpness = info && SOFTWARE.test(String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))) ? 0.7 : 1;

  /** Misure della tela in pixel della pagina. */
  let width = 0;
  let height = 0;

  return (smoke: Smoke, detail: number) => {
    const left = Math.max(0, Math.floor(smoke.left));
    const top = Math.max(0, Math.floor(smoke.top));
    const wide = Math.min(window.innerWidth, Math.ceil(smoke.right)) - left;
    const high = Math.min(window.innerHeight, Math.ceil(smoke.bottom)) - top;
    if (smoke.rows < 2 || wide <= 0 || high <= 0) {
      canvas.style.visibility = 'hidden';
      return;
    }

    // La tela cresce col fumo, e si rimpicciolisce solo quando e' diventata davvero troppo grande
    const w = Math.ceil(wide / TILE) * TILE;
    const h = Math.ceil(high / TILE) * TILE;
    if (w * h < width * height * 0.35) width = height = 0;
    width = Math.max(width, w);
    height = Math.max(height, h);
    const ratio = Math.min(window.devicePixelRatio, 1.5) * sharpness * detail;
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    canvas.style.transform = `translate(${left}px, ${top}px)`;
    canvas.style.visibility = 'visible';

    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(origin, left, top);
    gl.uniform2f(size, width, height);
    gl.uniform1f(dots, ratio);
    for (const [points, used] of [[smoke.shade, smoke.shadeSize], [smoke.glow, smoke.glowSize]] as const) {
      gl.bufferData(gl.ARRAY_BUFFER, points.subarray(0, used), gl.STREAM_DRAW);
      gl.drawArrays(gl.POINTS, 0, used / 4);
    }
    gl.uniform1f(dots, 0);
    gl.bufferData(gl.ARRAY_BUFFER, smoke.threads.subarray(0, smoke.rows * THREADS * 8), gl.STREAM_DRAW);
    gl.drawElements(gl.TRIANGLES, (smoke.rows - 1) * THREADS * 6, gl.UNSIGNED_SHORT, 0);
  };
}
