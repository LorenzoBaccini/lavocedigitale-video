/**
 * Il movimento dei personaggi, fotogramma per fotogramma: sempre funzioni del fotogramma (e di un seme per persona),
 * mai stato, perche' Remotion disegna i fotogrammi in qualsiasi ordine.
 */

/** Da quel fotogramma in poi vale `v`: una posa, un'espressione, un punto da guardare. */
export type Tappa<T> = { da: number; v: T };

// i passaggi durano un terzo di secondo: abbastanza per vederli, mai lenti
export const PASSAGGIO = 10;

const morbido = (t: number) => t * t * (3 - 2 * t);

/** La tappa in corso, quella prima e quanto si e' passati dall'una all'altra (0..1, gia' addolcito). */
export function tappa<T>(tappe: Tappa<T>[], f: number, durata = PASSAGGIO): { prima: T; ora: T; t: number } {
  const ordinate = [...tappe].sort((a, b) => a.da - b.da);
  let i = 0;
  while (i + 1 < ordinate.length && ordinate[i + 1].da <= f) i++;
  const ora = ordinate[i];
  const prima = ordinate[Math.max(0, i - 1)];
  const t = i === 0 ? 1 : Math.min(1, Math.max(0, (f - ora.da) / durata));
  return { prima: prima.v, ora: ora.v, t: morbido(t) };
}

/** Un numero pseudo-casuale stabile per persona e per indice. */
const caso = (seme: number, k: number) => {
  const x = Math.sin(seme * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Il seme di una persona dal nome: ognuno respira e sbatte le palpebre col suo tempo. */
export const semeDi = (nome: string) => [...nome].reduce((s, c) => s + c.charCodeAt(0), 0);

/** Il respiro e il peso che si sposta: piccoli angoli (radianti) per il busto e la testa che non sta mai ferma. */
export function respiro(f: number, seme: number): { petto: number; fianco: number; testaSi: number; testaNo: number } {
  const s = caso(seme, 1) * 100;
  return {
    petto: 0.018 * Math.sin((f + s) / 17),
    fianco: 0.012 * Math.sin((f + s) / 53),
    testaSi: 0.014 * Math.sin((f + s) / 29) + 0.008 * Math.sin((f + s) / 11),
    testaNo: 0.025 * Math.sin((f + s) / 41) + 0.01 * Math.sin((f + s) / 19),
  };
}

/** Quanto sono chiuse le palpebre (0 aperte, 1 chiuse): un battito ogni 2,5..5 secondi, chiuso per pochi fotogrammi. */
export function battito(f: number, seme: number, fps = 30): number {
  let inizio = Math.floor(caso(seme, 2) * fps * 2);
  for (let k = 0; inizio <= f; k++) {
    const d = f - inizio;
    if (d < 5) return [0.6, 1, 1, 0.55, 0.15][d];
    inizio += Math.floor(fps * (2.5 + caso(seme, k + 3) * 2.5));
  }
  return 0;
}

/** La bocca di chi parla: a scatti fra chiusa, socchiusa e aperta, come nell'animazione giapponese (0..1). */
export function labbra(f: number, seme: number): number {
  const sillaba = Math.floor(f / 3);
  const v = caso(seme, sillaba + 1000);
  // ogni tanto una pausa fra le parole
  if (caso(seme, Math.floor(f / 14) + 5000) < 0.18) return 0;
  return v < 0.3 ? 0.15 : v < 0.7 ? 0.45 : 0.8;
}

/** Se `f` cade in uno dei tratti [da, a) in cui la persona parla. */
export const parlaOra = (tratti: [number, number][] | undefined, f: number) => (tratti ?? []).some(([da, a]) => f >= da && f < a);
