import type { EspressioneUmana } from "../modelli/espressioni.ts";
import { semeDi } from "../modelli/movimento.ts";
import type { NomeAmbiente } from "../../editoriale/variante.ts";
import type { TipoEmozione } from "../../storyboard/emozione.ts";
import type { Scena, Storyboard, Tono } from "../../storyboard/tipi.ts";

/** Dove si svolge il video: lo sceglie la variante, perche' due video di fila non abbiano lo stesso set. */
export type Ambiente = NomeAmbiente;
/** I personaggi del cast. */
export type NomeCast = "bea" | "teo" | "nonna";
/** Da dove guarda la camera: tutti e due, chi spiega, chi ascolta, chi spiega rivolto a chi guarda il video. */
export type Inquadratura = "largo" | "spiega" | "ascolta" | "fronte";
export type PosaRecita = "ferma" | "telefono" | "spiega";

/** Come si recita una frase: l'inquadratura, posa ed espressione dei due, e se compare il cartello col dato. */
export interface Recita {
  inquadratura: Inquadratura;
  spiega: { posa: PosaRecita; espressione: EspressioneUmana };
  ascolta: { posa: PosaRecita; espressione: EspressioneUmana };
  cartello: boolean;
}

/** La regia del video: il set, chi spiega (ha la voce), chi ascolta (chi la truffa la riceve), la recita di ogni frase. */
export interface Regia {
  ambiente: Ambiente;
  spiega: NomeCast;
  ascolta: NomeCast;
  frasi: Recita[];
}

// chi spiega ha la voce del video: la voce ElevenLabs (`VOCE_ID` in pipeline/voce-elevenlabs.ts) e' maschile, quindi e'
// sempre Teo; cambiando voce va cambiato anche qui
const spiega: NomeCast = "teo";

// le parole che portano la storia in un posto o su una persona: dal testo delle frasi e dallo slug
const ANZIANI = /pension|anzian|nonn|\binps\b|poste|over ?(6|7)0|invalidit/;
const STRADA = /strad|negozi|parchegg|multa|autovelox|consegn|pacco|corrier|bancomat|sportell|\batm\b|treno|bus\b/;
const CASA = /casa|famigli|figli|bollett|\bluce\b|\bgas\b|\btv\b|televisor|router|wi-?fi|smart home/;
const SOLDI = /banca|conto|carta|pagament|bonific|iban|\bpin\b|prelie|addebit|rimbors/;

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

const scegli = <T>(lista: readonly T[], seme: number): T => lista[seme % lista.length];

/** Il set quando la variante non lo dice (prove, anteprime): dalla storia se ne parla, altrimenti dallo slug. */
function ambienteDi(testo: string, seme: number): Ambiente {
  if (STRADA.test(testo)) return "strada";
  if (CASA.test(testo)) return "soggiorno";
  if (SOLDI.test(testo)) return "cucina";
  return scegli(["cucina", "soggiorno", "strada"] as const, seme);
}

// il gancio ha sempre il suo cartello: il titolo scritto al fotogramma 0
const scenaHaDato = (scena: Scena): boolean => scena.tipo === "gancio" || !SENZA_DATO.has(scena.tipo);

/**
 * La regia di un video nel fumetto 2D, tutta dal copione: niente di nuovo da chiedere al copista. Spiega Teo, che ha
 * la voce; ascolta la nonna se la storia parla di anziani, altrimenti Bea. La prima frase e'
 * larga sui due, chi ascolta col telefono; le frasi in cui la notizia gli arriva addosso inquadrano lui; quelle col
 * dato inquadrano chi spiega, alternate col largo; la domanda finale e' chi spiega rivolto a chi guarda.
 */
export function regiaDi(storyboard: Storyboard, ambiente?: Ambiente): Regia {
  const testo = `${storyboard.slug.replace(/-/g, " ")} ${storyboard.frasi.map((f) => f.testo).join(" ")}`.toLowerCase();
  const seme = semeDi(storyboard.slug);
  const ascolta: NomeCast = ANZIANI.test(testo) ? "nonna" : "bea";
  const reazione = storyboard.emozione ? REAZIONE[storyboard.emozione.tipo] : "sorpresa";
  const ultima = storyboard.frasi.length - 1;
  const frasi: Recita[] = [];
  storyboard.frasi.forEach((frase, i) => {
    const tipo = frase.scena.tipo;
    const prima = frasi[i - 1]?.inquadratura;
    const faccia = facciaDelTono(frase.tono);
    const cartello = scenaHaDato(frase.scena);
    if (i === ultima || tipo === "chiusura") {
      frasi.push({ inquadratura: "fronte", spiega: { posa: "spiega", espressione: "serena" }, ascolta: { posa: "ferma", espressione: "serena" }, cartello: false });
    } else if (i === 0) {
      frasi.push({ inquadratura: "largo", spiega: { posa: "ferma", espressione: faccia }, ascolta: { posa: "telefono", espressione: reazione }, cartello });
    } else if (ADDOSSO.has(tipo)) {
      frasi.push({ inquadratura: prima === "ascolta" ? "largo" : "ascolta", spiega: { posa: "ferma", espressione: "concentrata" }, ascolta: { posa: "telefono", espressione: reazione }, cartello });
    } else {
      // chi ascolta, sentito il rimedio, si calma
      frasi.push({ inquadratura: prima === "spiega" ? "largo" : "spiega", spiega: { posa: "spiega", espressione: faccia }, ascolta: { posa: "ferma", espressione: i > ultima / 2 ? "neutra" : reazione }, cartello });
    }
  });
  return { ambiente: ambiente ?? ambienteDi(testo, seme), spiega, ascolta, frasi };
}
