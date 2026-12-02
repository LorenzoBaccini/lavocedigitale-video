import type { ParolaTempo } from "../../timing.ts";

/** Una frase detta dal pupazzo: l'inviluppo della sua clip (per frame), le parole coi tempi, il frame in cui comincia. */
export type Detta = { da: number; inviluppo: number[]; parole?: ParolaTempo[] };

// sotto questo volume la bocca e' chiusa; da SOGLIA + PIENA in su e' aperta del tutto
const SOGLIA = 0.12;
const PIENA = 0.6;
const TONDE = "ouòóù";
const LABIALI = "mbp";

/**
 * La bocca al frame `f` dalla voce vera: quanto e' aperta (0..1) dal volume, mediato su due frame perche' non sfarfalli,
 * e se e' tonda dalla lettera che si sta dicendo, presa in proporzione dentro la parola. Sulle labiali si chiude.
 */
export function boccaDallaVoce(frasi: Detta[], f: number, fps = 30): { apri: number; tonda: number } {
  const frase = frasi.find((d) => f >= d.da && f < d.da + d.inviluppo.length);
  if (!frase) return { apri: 0, tonda: 0 };
  const i = f - frase.da;
  const volume = (frase.inviluppo[i] + (frase.inviluppo[i - 1] ?? frase.inviluppo[i])) / 2;
  const apri = Math.max(0, Math.min(1, (volume - SOGLIA) / PIENA));
  const t = i / fps;
  const parola = frase.parole?.find((p) => t >= p.da && t < p.a);
  if (!parola || apri === 0) return { apri, tonda: 0 };
  const lettere = parola.t.toLowerCase().replace(/[^a-zàèéìòóù]/g, "");
  const lettera = lettere[Math.min(lettere.length - 1, Math.floor(((t - parola.da) / (parola.a - parola.da)) * lettere.length))] ?? "";
  if (LABIALI.includes(lettera)) return { apri: apri * 0.2, tonda: 0 };
  return { apri, tonda: TONDE.includes(lettera) ? 1 : 0 };
}
