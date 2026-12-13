// Le forme ricorrenti dei pupazzi, come stringhe di path SVG (y verso il basso).

export type P = [number, number];

const f = (n: number) => Math.round(n * 10) / 10;

/** Un segmento che scende da (0,0) per `lungo`, largo `w0` in alto e `w1` in basso, con le punte tonde: braccia, gambe. */
export const capsula = (lungo: number, w0: number, w1: number) =>
  `M ${f(-w0 / 2)} 0 L ${f(-w1 / 2)} ${f(lungo)} Q 0 ${f(lungo + w1 * 0.55)} ${f(w1 / 2)} ${f(lungo)} L ${f(w0 / 2)} 0 Q 0 ${f(-w0 * 0.55)} ${f(-w0 / 2)} 0 Z`;

/**
 * Un arto vero (braccio, avambraccio): scende da (0,0) per `lungo`, largo `w0` in cima, si gonfia fino a `wMax` a `dove`
 * (0..1) della lunghezza, come un muscolo, e si stringe a `w1` in fondo; le punte tonde. Il lato `asimmetria` (-1..1)
 * gonfia di piu' il lato esterno, come il bicipite o il muscolo dell'avambraccio.
 */
export function arto(lungo: number, w0: number, wMax: number, dove: number, w1: number, asimmetria = 0.3): string {
  const y = lungo * dove;
  const fuori = (wMax / 2) * (1 + asimmetria * 0.35);
  const dentro = (wMax / 2) * (1 - asimmetria * 0.35);
  return [
    `M ${f(-w0 / 2)} 0`,
    `C ${f(-w0 / 2 - 2)} ${f(y * 0.5)} ${f(-dentro)} ${f(y * 0.6)} ${f(-dentro)} ${f(y)}`,
    `C ${f(-dentro)} ${f(y + (lungo - y) * 0.45)} ${f(-w1 / 2)} ${f(lungo - (lungo - y) * 0.25)} ${f(-w1 / 2)} ${f(lungo)}`,
    `Q 0 ${f(lungo + w1 * 0.55)} ${f(w1 / 2)} ${f(lungo)}`,
    `C ${f(w1 / 2)} ${f(lungo - (lungo - y) * 0.25)} ${f(fuori)} ${f(y + (lungo - y) * 0.45)} ${f(fuori)} ${f(y)}`,
    `C ${f(fuori)} ${f(y * 0.6)} ${f(w0 / 2 + 2)} ${f(y * 0.5)} ${f(w0 / 2)} 0`,
    `Q 0 ${f(-w0 * 0.55)} ${f(-w0 / 2)} 0 Z`,
  ].join(" ");
}

/**
 * Un contorno ondulato per i capelli: passa per i punti dati e fra uno e l'altro si gonfia in fuori (a sinistra del
 * verso di percorrenza) di `gonfio`, come una ciocca. `chiuso` riunisce l'ultimo punto al primo.
 */
export function onda(punti: P[], gonfio: number, chiuso = true): string {
  const n = punti.length;
  let d = `M ${f(punti[0][0])} ${f(punti[0][1])}`;
  for (let i = 0; i < (chiuso ? n : n - 1); i++) {
    const a = punti[i];
    const b = punti[(i + 1) % n];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    const g = gonfio * (0.75 + 0.5 * (((i * 7) % 5) / 4));
    d += ` Q ${f((a[0] + b[0]) / 2 + (dy / l) * g)} ${f((a[1] + b[1]) / 2 - (dx / l) * g)} ${f(b[0])} ${f(b[1])}`;
  }
  return chiuso ? `${d} Z` : d;
}

/** Una curva liscia (quadratiche fra i punti medi) per i punti dati: palpebre, bocca, profili. */
export function liscia(punti: P[], chiuso = false): string {
  let d = `M ${f(punti[0][0])} ${f(punti[0][1])}`;
  for (let i = 1; i < punti.length - 1; i++) {
    const [x, y] = punti[i];
    const [nx, ny] = punti[i + 1];
    d += ` Q ${f(x)} ${f(y)} ${f((x + nx) / 2)} ${f((y + ny) / 2)}`;
  }
  const u = punti[punti.length - 1];
  d += ` L ${f(u[0])} ${f(u[1])}`;
  return chiuso ? `${d} Z` : d;
}

/**
 * Una linea che ondeggia: segue la spezzata dei punti e se ne scosta di lato come una ciocca mossa, `ampiezza`
 * massima e un'onda ogni `passo`. L'onda cresce dal primo punto (attaccatura) fino a piena dopo un passo.
 * Restituisce i punti fitti, da unire con `traccia` o accodare ad altri.
 */
export function mossa(punti: P[], ampiezza: number, passo: number, fase = 0): P[] {
  const fuori: P[] = [];
  let s = 0;
  for (let i = 0; i < punti.length - 1; i++) {
    const [ax, ay] = punti[i];
    const [bx, by] = punti[i + 1];
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / l;
    const ny = (bx - ax) / l;
    const n = Math.max(1, Math.ceil(l / 5));
    for (let k = i === 0 ? 0 : 1; k <= n; k++) {
      const t = k / n;
      const q = s + l * t;
      const o = ampiezza * Math.min(1, q / passo) * Math.sin((q / passo) * Math.PI * 2 + fase);
      fuori.push([ax + (bx - ax) * t + nx * o, ay + (by - ay) * t + ny * o]);
    }
    s += l;
  }
  return fuori;
}

/** I punti uniti da segmenti dritti (fitti come quelli di `mossa` sembrano curvi). */
export const traccia = (punti: P[], chiuso = false) => `M ${punti.map(([x, y]) => `${f(x)} ${f(y)}`).join(" L ")}${chiuso ? " Z" : ""}`;
