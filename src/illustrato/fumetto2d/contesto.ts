import { improntaMescolata } from "../../editoriale/impronta.ts";
import type { NomeAmbiente, NomeAscolta, Variante } from "../../editoriale/variante.ts";
import { AMBIENTI, ASCOLTANO } from "../../editoriale/variante.ts";
import type { Storyboard } from "../../storyboard/tipi.ts";

// le parole dell'articolo che portano la storia in un posto: una notizia di bonifici va allo sportello, una mail di
// phishing in ufficio, un pacco in strada, il router in salotto, una chat al bar; la cucina e' la casa di tutti i giorni
const PAROLE_AMBIENTE: Record<NomeAmbiente, RegExp> = {
  sportello: /banca|bancari|conto corrente|\bconto\b|bonific|\biban\b|\bposte\b|postal|sportell|\bpin\b|prelie|bancomat|carta di credito|carte di/g,
  ufficio: /lavoro|aziend|e-?mail|\bmail\b|\bpec\b|\bpc\b|windows|computer|portatile|office|dipendent|stipend|fattur|ufficio|disco|aggiornament|software/g,
  strada: /pacco|consegn|corrier|multa|autovelox|parchegg|strada|\btreno|\bbus\b|negozi|spesa|monopattin|\bauto\b/g,
  soggiorno: /\bcasa\b|\btv\b|televis|router|wi-?fi|smart home|famigli|figli|bollett|\bluce\b|\bgas\b|netflix|streaming|abbonament|chromebook|tablet|ripristin|accende|spento/g,
  bar: /\bapp\b|social|whatsapp|instagram|tiktok|telegram|amici|chat|messagg|facebook|gruppo/g,
  cucina: /\bsms\b|telefonat|chiamat|smartphone|cellulare|truffa/g,
};

// chi riceve la notizia: la nonna per pensioni e anziani, Luca per studenti e social, Anna per casa, famiglia e lavoro
const PAROLE_ASCOLTA: Record<NomeAscolta, RegExp> = {
  nonna: /pension|anzian|\binps\b|nonn|over ?(6|7)0|invalidit|\bposte\b/g,
  luca: /student|scuol|giovan|ragazz|gaming|videogioc|tiktok|instagram|universit|minorenn/g,
  anna: /famigli|figli|bollett|mutuo|stipend|lavoro|acquist|spesa|\bcasa\b/g,
  bea: /social|shopping|online|app\b|abbonament|streaming|chat/g,
};

const conta = (re: RegExp, testo: string) => testo.match(re)?.length ?? 0;
const SOLO_SE_SE_NE_PARLA: ReadonlySet<NomeAmbiente> = new Set(["sportello"]);

/** I valori in ordine di quanto il testo ne parla; a pari punteggio decide lo slug, sempre allo stesso modo. */
function classifica<T extends string>(valori: readonly T[], parole: Record<T, RegExp>, testo: string, slug: string): { valore: T; punti: number }[] {
  return valori
    .map((valore) => ({ valore, punti: conta(parole[valore], testo), caso: improntaMescolata(`${slug}:${valore}`) }))
    .sort((a, b) => b.punti - a.punti || a.caso - b.caso)
    .map(({ valore, punti }) => ({ valore, punti }));
}

/**
 * Il set e chi ascolta, scelti dall'articolo dopo che il copione c'e': il posto e la persona di cui la storia parla
 * di piu', fra quelli che non sono negli ultimi video (il set negli ultimi 2, chi ascolta nell'ultimo). La nonna fa
 * eccezione: se la notizia e' sui pensionati, ascolta lei anche se c'era nel video prima. Il resto della variante
 * (chi spiega, vestiti, montaggio, lato, cartelli) resta quello scelto dallo slug.
 */
export function adattaAllaStoria(v: Variante, storyboard: Storyboard, recenti: Partial<Variante>[]): Variante {
  const testo = `${storyboard.slug.replace(/-/g, " ")} ${storyboard.frasi.map((f) => f.testo).join(" ")}`.toLowerCase();
  const usati = new Set(recenti.slice(0, 2).map((r) => r.ambiente));
  const posti = classifica(AMBIENTI, PAROLE_AMBIENTE, testo, storyboard.slug);
  // senza indizi si va in un posto qualunque, ma non allo sportello: quello e' solo per le storie di banche e poste
  const generico = (p: { valore: NomeAmbiente; punti: number }) => p.punti > 0 || !SOLO_SE_SE_NE_PARLA.has(p.valore);
  const ambiente = (posti.find((p) => p.punti > 0 && !usati.has(p.valore)) ?? posti.find((p) => generico(p) && !usati.has(p.valore)) ?? posti.find(generico)!).valore;
  const persone = classifica(ASCOLTANO, PAROLE_ASCOLTA, testo, storyboard.slug);
  const prima = recenti[0]?.ascolta;
  // la nonna e' per le storie di pensionati e anziani: li' ascolta lei, altrove non compare
  const nonna = persone.find((p) => p.valore === "nonna")!;
  const altri = persone.filter((p) => p.valore !== "nonna");
  const ascolta = nonna.punti > 0 ? "nonna" : (altri.find((p) => p.valore !== prima) ?? altri[0]).valore;
  return { ...v, ambiente, ascolta };
}
