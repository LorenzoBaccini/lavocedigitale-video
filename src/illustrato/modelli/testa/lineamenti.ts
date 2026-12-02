import type { EspressioneUmana } from "../espressioni.ts";

/**
 * Un viso disegnato si regge su pochi tratti: le espressioni sono solo come si piegano.
 * Sopracciglio: `alto` lo sposta in su, `inclinazione` > 0 alza la testa vicino al naso (pena), < 0 la abbassa (rabbia).
 * Occhio: `apertura` 1 a riposo, `sotto` alza la palpebra inferiore (il sorriso), `sguardo` sposta le iridi.
 * Bocca: `angoli` > 0 sorride, `apertura` la schiude, `tonda` la stringe a "o", `larghezza` 1 a riposo.
 */
export type Lineamenti = {
  sopracciglio: { alto: number; inclinazione: number };
  occhio: { apertura: number; sotto: number; sguardo: [number, number] };
  bocca: { angoli: number; apertura: number; tonda: number; larghezza: number };
  rossore: number;
};

const NEUTRA: Lineamenti = {
  sopracciglio: { alto: 0, inclinazione: 0 },
  occhio: { apertura: 1, sotto: 0, sguardo: [0, 0] },
  bocca: { angoli: 0.08, apertura: 0, tonda: 0, larghezza: 1 },
  rossore: 0.35,
};

type Ritocco = { [K in keyof Lineamenti]?: Partial<Lineamenti[K]> };

const RITOCCHI: Record<EspressioneUmana, Ritocco> = {
  neutra: {},
  serena: { sopracciglio: { alto: 0.15 }, occhio: { apertura: 0.85, sotto: 0.35 }, bocca: { angoli: 0.7, apertura: 0.15, larghezza: 1.1 }, rossore: 0.55 },
  preoccupata: { sopracciglio: { alto: 0.25, inclinazione: 0.7 }, occhio: { apertura: 1.05, sguardo: [0, -0.3] }, bocca: { angoli: -0.35, larghezza: 0.9 } },
  sorpresa: { sopracciglio: { alto: 0.8 }, occhio: { apertura: 1.18 }, bocca: { apertura: 0.45, tonda: 0.8, larghezza: 0.75 } },
  arrabbiata: { sopracciglio: { alto: -0.35, inclinazione: -0.8 }, occhio: { apertura: 0.78, sotto: 0.15 }, bocca: { angoli: -0.3, larghezza: 0.92 } },
  concentrata: { sopracciglio: { alto: -0.15, inclinazione: -0.3 }, occhio: { apertura: 0.82, sguardo: [0, -0.45] }, bocca: { angoli: 0, larghezza: 0.88 } },
};

export function lineamenti(e: EspressioneUmana): Lineamenti {
  const r = RITOCCHI[e];
  return {
    sopracciglio: { ...NEUTRA.sopracciglio, ...r.sopracciglio },
    occhio: { ...NEUTRA.occhio, ...r.occhio },
    bocca: { ...NEUTRA.bocca, ...r.bocca },
    rossore: r.rossore ?? NEUTRA.rossore,
  };
}

const tra = (a: number, b: number, t: number) => a + (b - a) * t;

/** Due espressioni a meta' strada: il viso passa dall'una all'altra senza scatto (t 0 = la prima, 1 = la seconda). */
export function mescola(a: Lineamenti, b: Lineamenti, t: number): Lineamenti {
  return {
    sopracciglio: { alto: tra(a.sopracciglio.alto, b.sopracciglio.alto, t), inclinazione: tra(a.sopracciglio.inclinazione, b.sopracciglio.inclinazione, t) },
    occhio: {
      apertura: tra(a.occhio.apertura, b.occhio.apertura, t),
      sotto: tra(a.occhio.sotto, b.occhio.sotto, t),
      sguardo: [tra(a.occhio.sguardo[0], b.occhio.sguardo[0], t), tra(a.occhio.sguardo[1], b.occhio.sguardo[1], t)],
    },
    bocca: {
      angoli: tra(a.bocca.angoli, b.bocca.angoli, t),
      apertura: tra(a.bocca.apertura, b.bocca.apertura, t),
      tonda: tra(a.bocca.tonda, b.bocca.tonda, t),
      larghezza: tra(a.bocca.larghezza, b.bocca.larghezza, t),
    },
    rossore: tra(a.rossore, b.rossore, t),
  };
}
