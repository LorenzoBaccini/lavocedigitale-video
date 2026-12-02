// Le espressioni dei visi come pesi dei comandi ARKit (faceunits01 di MakeHuman). Un viso vero non e' mai simmetrico:
// i due lati hanno pesi un po' diversi, e lo sguardo partecipa (gli occhi guardano, non fissano il vuoto).

export type EspressioneUmana = "neutra" | "serena" | "preoccupata" | "sorpresa" | "arrabbiata" | "concentrata";

/** Lo stesso comando sui due lati, il sinistro un po' piu' forte del destro (`asimmetria` 0..1). */
const lati = (nome: string, v: number, asimmetria = 0.12): Record<string, number> => ({
  [`${nome}Left`]: Math.min(1, v * (1 + asimmetria)),
  [`${nome}Right`]: v * (1 - asimmetria),
});

/**
 * I comandi di MakeHuman sono timidi: tarati a occhio (26/11) servono circa 1.6 volte, e le sopracciglia, che nei
 * volti fanno meta' del lavoro, il doppio di quello (in giu' un po' meno: coprono le palpebre). Oltre, la bocca diventa una smorfia. Gli occhi socchiusi restano
 * come sono, e niente cheekSquint: sollevano la palpebra inferiore e ne scoprono l'interno rosso (limite del modello).
 */
const SPINTA = 1.6;
const SPINTA_SOPRACCIGLIA = 2.2;
const spingi = (e: Record<string, number>): Record<string, number> =>
  Object.fromEntries(Object.entries(e).map(([k, v]) => [k, v * (k.startsWith("browDown") ? SPINTA_SOPRACCIGLIA * 0.7 : k.startsWith("brow") ? SPINTA_SOPRACCIGLIA : /Squint/.test(k) ? 1 : SPINTA)]));

const BASE: Record<EspressioneUmana, Record<string, number>> = {
  neutra: { ...lati("mouthSmile", 0.08), ...lati("eyeSquint", 0.06) },
  serena: {
    ...lati("mouthSmile", 0.55, 0.05), ...lati("eyeSquint", 0.18), ...lati("mouthDimple", 0.2), jawOpen: 0.06, ...lati("mouthUpperUp", 0.08),
    browInnerUp: 0.12, ...lati("browOuterUp", 0.1),
  },
  preoccupata: {
    browInnerUp: 0.95, ...lati("browDown", 0.08), ...lati("eyeWide", 0.18), ...lati("mouthFrown", 0.28, 0.25),
    ...lati("mouthPress", 0.3), mouthRollLower: 0.18, ...lati("mouthStretch", 0.12), ...lati("eyeLookDown", 0.25),
  },
  sorpresa: {
    browInnerUp: 0.6, ...lati("browOuterUp", 0.6), ...lati("eyeWide", 0.32), jawOpen: 0.14, mouthFunnel: 0.4,
  },
  arrabbiata: {
    ...lati("browDown", 0.75), ...lati("eyeSquint", 0.15), ...lati("noseSneer", 0.22, 0.2), ...lati("mouthUpperUp", 0.08, 0.3),
    ...lati("mouthPress", 0.5), ...lati("mouthFrown", 0.3), jawForward: 0.1,
  },
  concentrata: {
    ...lati("browDown", 0.3), browInnerUp: 0.15, ...lati("eyeSquint", 0.12), ...lati("mouthPress", 0.2), mouthPucker: 0.12,
    ...lati("eyeLookDown", 0.5),
  },
};

export const ESPRESSIONI = Object.fromEntries(Object.entries(BASE).map(([k, e]) => [k, spingi(e)])) as Record<EspressioneUmana, Record<string, number>>;

/** Le espressioni che l'emozione del copione chiede al protagonista (src/storyboard/emozione.ts). */
export const ESPRESSIONE_DI: Record<"ansia" | "indignazione" | "stupore" | "utilità", EspressioneUmana> = {
  ansia: "preoccupata",
  indignazione: "arrabbiata",
  stupore: "sorpresa",
  utilità: "concentrata",
};
