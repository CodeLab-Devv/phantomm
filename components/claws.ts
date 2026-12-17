/**
 * Apertura: lo schermo e' nero, si aprono gli occhi del fantasmino, e tre artigliate strappano il
 * buio. Il nero lo mette subito lo script in layout.tsx (data-intro="dark"), prima che la pagina
 * si veda; qui lo si strappa. Ogni volta che si apre o si ricarica il sito.
 *
 * ATTENZIONE: ClawIntro.tsx scrive questa funzione cosi' com'e' dentro la pagina, per farla
 * partire subito senza aspettare React. Quindi non deve usare niente che stia fuori da lei.
 */
export function claws() {
  /** Quando colpiscono gli artigli e quanto dura ogni cosa, in millisecondi. */
  const EYES_AT = 80;
  const STRIKE_AT = 560;
  const STRIKE = 150;
  const STAGGER = 45;
  const OPEN_AFTER = 260;
  const OPEN = 600;
  /** Dietro agli strappi si devono vedere muro e fantasmino: si aspettano, ma non piu' di cosi'. */
  const PATIENCE = 1500;

  const INK = '#09090b';
  const FIBRE = '#c6c6cd';
  const STEPS = 90;

  const root = document.documentElement;
  const canvas = document.querySelector<HTMLCanvasElement>('.claw-intro');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) {
    root.dataset.intro = 'done';
    return;
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  const size = Math.hypot(width, height);
  const tall = height > width;
  const ratio = Math.min(window.devicePixelRatio, 1.5);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.scale(ratio, ratio);
  // Da qui in poi ci pensa la tela: in una scheda aperta dietro alle altre il nero aspetta di essere visto
  canvas.style.animation = 'none';

  /** Da 0 a 1 rallentando alla fine. */
  const ease = (time: number, from: number, length: number) =>
    1 - (1 - Math.min(1, Math.max(0, (time - from) / length))) ** 3;

  /** Bordo strappato: onde larghe piu' denti piccoli, da -1 a 1. */
  const makeRough = () => {
    const a = Math.random() * 9;
    const b = Math.random() * 9;
    return Array.from(
      { length: STEPS + 1 },
      (_, i) => Math.sin(i * 0.31 + a) * 0.35 + Math.sin(i * 0.83 + b) * 0.25 + (Math.random() - 0.5) * 0.8,
    );
  };

  /** Un graffio dall'alto a destra verso il basso a sinistra, un po' curvo come il colpo di una mano. */
  const makeClaw = (side: number, reach: number, thick: number) => {
    const from = { x: width * (tall ? 0.86 : 0.74), y: height * (tall ? 0.16 : -0.02) };
    const to = { x: width * (tall ? 0.14 : 0.26), y: height * (tall ? 0.84 : 1.02) };
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const dirX = (to.x - from.x) / length;
    const dirY = (to.y - from.y) / length;
    const shift = side * Math.min(size * 0.62, width * 1.15);
    /** Punti al centro del graffio. */
    const spine = Array.from({ length: STEPS + 1 }, (_, i) => {
      const t = i / STEPS;
      const along = ((t - 0.5) * reach + 0.5) * length;
      const bow = Math.sin(t * Math.PI) * size * 0.05 + shift * (1 + 0.16 * (t - 0.5));
      return { x: from.x + dirX * along - dirY * bow, y: from.y + dirY * along + dirX * bow };
    });
    // Irregolarita' dei due bordi dello strappo e di quelli della carta sotto
    return { spine, dirX, dirY, thick, edge: [makeRough(), makeRough()], rim: [makeRough(), makeRough()] };
  };
  // Spostamento di lato rispetto a quello in mezzo, lunghezza e larghezza
  const marks = [makeClaw(-0.23, 0.82, 0.8), makeClaw(0, 1, 1), makeClaw(0.24, 0.86, 0.72)];

  /**
   * Riempie uno strappo. Con "fibre" e' un po' piu' largo: e' la carta chiara che resta scoperta
   * lungo il bordo.
   */
  const tear = ({ spine, dirX, dirY, thick, edge, rim }: (typeof marks)[number], sweep: number, open: number, fibre: boolean) => {
    const last = Math.max(2, Math.round(sweep * STEPS));
    const half = thick * size * (0.014 + 0.41 * open);
    // Aprendosi si allunga, e le punte finiscono fuori dallo schermo
    const reach = open ** 0.6 * size * 1.9;
    const line = (i: number, side: 0 | 1) => {
      const { x, y } = spine[i]!;
      const t = i / last;
      // Appuntito alle estremita', sempre meno mentre si apre
      const shape = Math.sin(Math.PI * t ** 0.8) ** (0.7 - 0.35 * open);
      const teeth = edge[side]![i]! * (3.5 + 16 * open) * Math.min(1, shape * 2);
      const paper = fibre ? (4 + rim[side]![i]! * 3 + 16 * open) * Math.min(1, shape * 1.6) : 0;
      const off = (side ? -1 : 1) * (half * shape + teeth + paper);
      const stretch = (t - 0.5) * reach;
      ctx.lineTo(x - dirY * off + dirX * stretch, y + dirX * off + dirY * stretch);
    };
    ctx.beginPath();
    for (let i = 0; i <= last; i++) line(i, 0);
    for (let i = last; i >= 0; i--) line(i, 1);
    ctx.closePath();
    ctx.fill();
  };

  const eyes = document.querySelectorAll('.ghost-pupil');
  let ready = false;
  let strikeAt = Infinity;
  let time = 0;
  let before = 0;

  const draw = (now: number) => {
    // Se il computer si inceppa l'animazione aspetta, invece di saltare avanti
    time += Math.min(40, now - (before || now));
    before = now;
    if (ready) strikeAt = Math.min(strikeAt, Math.max(time, STRIKE_AT));

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = INK;
    ctx.fillRect(0, 0, width, height);
    // Il nero adesso lo disegna la tela, che si puo' bucare
    canvas.style.background = 'none';

    // Gli occhi: due fessure nel nero, da cui si vedono le pupille vere
    const lid = ease(time, EYES_AT, 260);
    ctx.globalCompositeOperation = 'destination-out';
    for (const eye of eyes) {
      // Ogni volta da capo, perche' il fantasmino galleggia. Conta solo la larghezza: all'inizio
      // le pupille sono chiuse, alte zero
      const box = eye.getBoundingClientRect();
      const radius = box.width * 0.56;
      ctx.beginPath();
      ctx.ellipse(box.x + box.width / 2, box.y + box.height / 2, radius, radius * lid, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const open = Math.min(1, Math.max(0, (time - strikeAt - OPEN_AFTER) / OPEN)) ** 2.4;
    // Prima tutta la carta chiara e poi tutti i buchi, cosi' il bordo di uno non copre un altro
    for (const fibre of [true, false]) {
      ctx.globalCompositeOperation = fibre ? 'source-over' : 'destination-out';
      ctx.fillStyle = FIBRE;
      marks.forEach((mark, i) => {
        const sweep = Math.min(1, Math.max(0, (time - strikeAt - i * STAGGER) / STRIKE));
        if (sweep > 0) tear(mark, sweep, open, fibre);
      });
    }

    // Da qui in poi dietro gli strappi la pagina si muove
    if (time > strikeAt && root.dataset.intro === 'dark') root.dataset.intro = 'torn';
    if (open < 1) {
      requestAnimationFrame(draw);
      return;
    }
    root.dataset.intro = 'done';
    // Non serve piu': libera la memoria
    canvas.width = canvas.height = 0;
  };
  requestAnimationFrame(draw);

  const behind = [...document.querySelectorAll<HTMLImageElement>('.wall img, #home img')];
  void Promise.race([
    Promise.allSettled(behind.map((img) => img.decode())),
    new Promise((resolve) => setTimeout(resolve, PATIENCE)),
  ]).then(() => {
    ready = true;
  });
}
