import type { EspressioneUmana } from "../modelli/espressioni.ts";
import type { NomeAmbiente, NomeAscolta, NomeMontaggio, NomeSpiega } from "../../editoriale/variante.ts";
import type { TipoEmozione } from "../../storyboard/emozione.ts";
import type { Scena, Storyboard, Tono } from "../../storyboard/tipi.ts";

/** Dove si svolge il video: lo sceglie la variante, dal contesto e senza ripetere i video recenti. */
export type Ambiente = NomeAmbiente;
/** I personaggi del cast: chi spiega ha la voce del video, che e' maschile (`VOCE_ID` in pipeline/voce-elevenlabs.ts). */
export type NomeCast = NomeSpiega | NomeAscolta;
/** Da dove guarda la camera: tutti e due, chi spiega, chi ascolta, chi spiega rivolto a chi guarda il video. */
export type Inquadratura = "largo" | "spiega" | "ascolta" | "fronte";
/** `spiega`: il braccio si allunga verso chi ascolta (solo nel largo); `accenna` e `mostra`: la mano resta vicino al busto, per le inquadrature strette. */
export type PosaRecita = "ferma" | "telefono" | "spiega" | "accenna" | "mostra";

/** Come si recita una frase: l'inquadratura, posa ed espressione dei due, e se compare il cartello col dato. */
export interface Recita {
  inquadratura: Inquadratura;
  spiega: { posa: PosaRecita; espressione: EspressioneUmana };
  ascolta: { posa: PosaRecita; espressione: EspressioneUmana };
  cartello: boolean;
}

/** La regia del video: il set, chi spiega (ha la voce), chi ascolta (chi la truffa la riceve), la recita di ogni frase. */
export interface Regia extends Scelte {
  frasi: Recita[];
}

// le scene in cui la notizia arriva addosso a chi ascolta: si inquadra lui, col telefono in mano
const ADDOSSO: ReadonlySet<Scena["tipo"]> = new Set(["allarme", "rischio", "reperto"]);
// le scene senza un dato da mettere nel cartello (la domanda finale va nella nuvoletta)
const SENZA_DATO: ReadonlySet<Scena["tipo"]> = new Set(["teaser", "chiusura"]);

/** Che faccia fa chi riceve la notizia, dall'emozione del video. */
const REAZIONE: Record<TipoEmozione, EspressioneUmana> = { ansia: "preoccupata", indignazione: "arrabbiata", stupore: "sorpresa", utilità: "concentrata" };

/** Che faccia fa chi spiega, dal tono della frase: la voce e la faccia dicono la stessa cosa. */
function facciaDelTono(tono: Tono | undefined): EspressioneUmana {
  if (tono === "sorpreso" || tono === "entusiasta" || tono === "curioso") return "sorpresa";
  if (tono === "serio" || tono === "drammatico" || tono === "deciso") return "concentrata";
  if (tono === "ironico" || tono === "malizioso" || tono === "ridendo") return "serena";
  if (tono === "sospirando" || tono === "sussurrato") return "preoccupata";
  return "neutra";
}

// il gancio ha sempre il suo cartello: il titolo scritto al fotogramma 0
const scenaHaDato = (scena: Scena): boolean => scena.tipo === "gancio" || !SENZA_DATO.has(scena.tipo);

/** Le scelte della variante che la regia usa: il set, le due persone, lo schema delle inquadrature. */
export type Scelte = { ambiente: Ambiente; spiega: NomeCast; ascolta: NomeCast; montaggio: NomeMontaggio };

// dove va la camera alla prima frase e su una frase col dato, per ogni schema: il resto (addosso, domanda finale) e'
// uguale per tutti. Due inquadrature strette uguali di fila diventano un largo.
const SCHEMI: Record<NomeMontaggio, { apertura: Inquadratura; dato: (k: number) => Inquadratura }> = {
  // largo sui due, poi chi spiega e il largo alternati
  classico: { apertura: "largo", dato: () => "spiega" },
  // si apre sulla faccia di chi riceve la notizia, poi chi spiega e chi ascolta che reagisce
  reazione: { apertura: "ascolta", dato: (k) => (k % 2 ? "ascolta" : "spiega") },
  // campo e controcampo: chi spiega, chi ascolta, chi spiega
  dialogo: { apertura: "largo", dato: (k) => (k % 2 ? "ascolta" : "spiega") },
  // chi spiega dice il gancio guardando chi guarda il video, poi il racconto
  diretto: { apertura: "fronte", dato: (k) => (k % 3 === 2 ? "largo" : "spiega") },
};

/**
 * La regia di un video nel fumetto 2D, tutta dal copione: niente di nuovo da chiedere al copista. Set, persone e
 * schema arrivano dalla variante (scelti dal contesto e dallo storico, `adattaAllaStoria`). Le frasi in cui la notizia
 * arriva addosso a chi ascolta inquadrano lui col telefono; quelle col dato seguono lo schema; la domanda finale e'
 * chi spiega rivolto a chi guarda.
 */
export function regiaDi(storyboard: Storyboard, scelte: Scelte): Regia {
  const reazione = storyboard.emozione ? REAZIONE[storyboard.emozione.tipo] : "sorpresa";
  const schema = SCHEMI[scelte.montaggio];
  const ultima = storyboard.frasi.length - 1;
  const frasi: Recita[] = [];
  let dati = 0;
  storyboard.frasi.forEach((frase, i) => {
    const tipo = frase.scena.tipo;
    const prima = frasi[i - 1]?.inquadratura;
    const faccia = facciaDelTono(frase.tono);
    const cartello = scenaHaDato(frase.scena);
    // due strette uguali di fila diventano un largo
    const stacca = (q: Inquadratura): Inquadratura => (q !== "largo" && q === prima ? "largo" : q);
    if (i === ultima || tipo === "chiusura") {
      frasi.push({ inquadratura: "fronte", spiega: { posa: "spiega", espressione: "serena" }, ascolta: { posa: "ferma", espressione: "serena" }, cartello: false });
    } else if (i === 0) {
      frasi.push({ inquadratura: schema.apertura, spiega: { posa: schema.apertura === "fronte" ? "spiega" : "ferma", espressione: faccia }, ascolta: { posa: "telefono", espressione: reazione }, cartello });
    } else if (ADDOSSO.has(tipo)) {
      frasi.push({ inquadratura: stacca("ascolta"), spiega: { posa: "ferma", espressione: "concentrata" }, ascolta: { posa: "telefono", espressione: reazione }, cartello });
    } else {
      // chi ascolta, sentito il rimedio, si calma
      frasi.push({ inquadratura: stacca(schema.dato(dati++)), spiega: { posa: "spiega", espressione: faccia }, ascolta: { posa: "ferma", espressione: i > ultima / 2 ? "concentrata" : reazione }, cartello });
    }
  });
  return { ...scelte, frasi: frasi.map(ritagliaGesto) };
}

/**
 * Il gesto di chi spiega dipende da cosa vede la camera: nel largo il braccio si allunga verso chi ascolta; stretto su di lui
 * la mano resta vicino al busto (e alterna due gesti, `accenna` e `mostra`); stretto su chi ascolta lui sta fuori campo con le
 * braccia giu', cosi' il suo braccio non entra nel quadro come una mano staccata.
 */
function ritagliaGesto(recita: Recita, i: number): Recita {
  if (recita.spiega.posa !== "spiega" || recita.inquadratura === "largo") return recita;
  const posa: PosaRecita = recita.inquadratura === "ascolta" ? "ferma" : i % 2 ? "mostra" : "accenna";
  return { ...recita, spiega: { ...recita.spiega, posa } };
}
