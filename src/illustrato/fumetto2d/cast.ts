import type { NomeCast } from "./regia.ts";

// i personaggi del fumetto 2D: vestiti, colori del viso e dei capelli, pettinatura e segni particolari

export const BEA = {
  vestiti: { pelle: "#f6d3b8", maglia: "#e3a62f", jeans: "#5b9bc6", scarpe: "#f5f2ea", schermo: "#dfe7ee" },
  viso: { pelle: "#f6d3b8", iride: "#4f8e8a", peli: "#5a2410", labbra: "#b85a50" },
  capelli: "#a4471f",
  ciglia: true,
};

export const TEO = {
  vestiti: { pelle: "#c98e68", maglia: "#4f9a6a", jeans: "#3d5f8a", scarpe: "#f5f2ea", schermo: "#dfe7ee", lunga: true },
  viso: { pelle: "#c98e68", iride: "#5a3a22", peli: "#231812", labbra: "#9a5a4a" },
  capelli: "#2a1d17",
  pettinatura: "corti" as const,
  barba: true,
};

export const NONNA = {
  vestiti: { pelle: "#f1cdb4", maglia: "#9b7bb8", jeans: "#6b6f7a", scarpe: "#f5f2ea", schermo: "#dfe7ee", lunga: true, bottoni: true },
  viso: { pelle: "#f1cdb4", iride: "#6a7f99", peli: "#9a9aa0", labbra: "#b0605a" },
  capelli: "#d9d9de",
  pettinatura: "raccolti" as const,
  occhiali: true,
  rughe: true,
};

export const MARCO = {
  vestiti: { pelle: "#e9b994", maglia: "#5d7fb8", jeans: "#3b3f4a", scarpe: "#f5f2ea", schermo: "#dfe7ee", lunga: true, bottoni: true },
  viso: { pelle: "#e9b994", iride: "#4d6b4a", peli: "#3a2c22", labbra: "#a8634f" },
  capelli: "#6b5a4c",
  pettinatura: "stempiati" as const,
  barba: true,
  rughe: true,
};

export const LUCA = {
  vestiti: { pelle: "#f0c9a8", maglia: "#e8553e", jeans: "#2f4f7a", scarpe: "#f5f2ea", schermo: "#dfe7ee", lunga: true },
  viso: { pelle: "#f0c9a8", iride: "#4f7fa0", peli: "#9a6a2a", labbra: "#b0605a" },
  capelli: "#c9963e",
  pettinatura: "lisci" as const,
};

export const ANNA = {
  vestiti: { pelle: "#8d5b3e", maglia: "#5fae68", jeans: "#2b2f3a", scarpe: "#f5f2ea", schermo: "#dfe7ee" },
  viso: { pelle: "#8d5b3e", iride: "#3a2616", peli: "#1a1210", labbra: "#7a3f34" },
  capelli: "#1a1210",
  pettinatura: "caschetto" as const,
  ciglia: true,
};

export const CAST = { bea: BEA, teo: TEO, nonna: NONNA, marco: MARCO, luca: LUCA, anna: ANNA } satisfies Record<NomeCast, unknown>;

// i vestiti cambiano da un video all'altro (la dimensione `vestiti` della variante): stessa persona, altri colori
const MAGLIE = ["#e3a62f", "#4f9a6a", "#5d7fb8", "#e8553e", "#9b7bb8", "#f2e2c4", "#3a3f48", "#6fb0c4"];
const JEANS = ["#5b9bc6", "#3d5f8a", "#3b3f4a", "#6b6f7a", "#8a5a3c", "#2f4f7a"];

/** Il personaggio con i vestiti del giro `giro` (0 = i suoi di sempre): la maglia e i pantaloni scorrono nelle tavolozze. */
export function vestitoDi(nome: NomeCast, giro: number) {
  const p = CAST[nome];
  if (giro === 0) return p;
  const i = MAGLIE.indexOf(p.vestiti.maglia);
  const j = JEANS.indexOf(p.vestiti.jeans);
  return { ...p, vestiti: { ...p.vestiti, maglia: MAGLIE[(Math.max(0, i) + giro * 3) % MAGLIE.length], jeans: JEANS[(Math.max(0, j) + giro) % JEANS.length] } };
}
