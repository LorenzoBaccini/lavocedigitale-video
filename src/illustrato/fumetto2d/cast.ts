import type { NomeCast } from "./regia.ts";

// i personaggi del fumetto 2D: vestiti, colori del viso e dei capelli, pettinatura e segni particolari

export const BEA = {
  vestiti: { pelle: "#f6d3b8", maglia: "#e3a62f", jeans: "#5b9bc6", scarpe: "#f5f2ea", schermo: "#dfe7ee" },
  viso: { pelle: "#f6d3b8", iride: "#4f8e8a", peli: "#5a2410", labbra: "#b85a50" },
  capelli: "#a4471f",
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

export const CAST = { bea: BEA, teo: TEO, nonna: NONNA } satisfies Record<NomeCast, unknown>;
