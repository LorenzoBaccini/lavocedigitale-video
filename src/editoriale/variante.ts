import { NOMI_TEMI } from "../../suoni/sottofondo.ts";
import type { NomeTema } from "../../suoni/sottofondo.ts";
import { improntaMescolata } from "./impronta.ts";
import { NOMI_STILI } from "./stili/tipi.ts";
import type { NomeStile } from "./stili/tipi.ts";

export const LUCI = ["calda", "chiara", "mattino", "sera"] as const;
export const APERTURE = ["classica", "radente", "alta"] as const;
export const GANCI = ["scena", "parola", "dettaglio", "diviso"] as const;
export const CHIUSURE = ["cartolina", "integrata"] as const;
/** La famiglia del gancio scritto: il prompt la chiede a Claude (agent-video.md). */
export const GANCI_TESTO = ["errore", "segreto", "posta", "smentita", "situazione"] as const;
export const DURATE = ["corta", "media", "lunga"] as const;
/** Il set del fumetto 2D: dove il cast recita la notizia. */
export const AMBIENTI = ["cucina", "soggiorno", "strada"] as const;

export type NomeLuce = (typeof LUCI)[number];
export type NomeApertura = (typeof APERTURE)[number];
export type NomeGancio = (typeof GANCI)[number];
export type NomeChiusura = (typeof CHIUSURE)[number];
export type NomeGancioTesto = (typeof GANCI_TESTO)[number];
export type NomeDurata = (typeof DURATE)[number];
export type NomeAmbiente = (typeof AMBIENTI)[number];

/** L'aspetto di un video: tutto cio' che la pipeline sceglie dallo slug, indipendente dal copione. */
export interface Variante {
  musica: NomeTema;
  luce: NomeLuce;
  apertura: NomeApertura;
  stile: NomeStile;
  gancio: NomeGancio;
  chiusura: NomeChiusura;
  gancioTesto: NomeGancioTesto;
  durata: NomeDurata;
  ambiente: NomeAmbiente;
}

export type Dimensione = keyof Variante;
export type Valori = { [K in Dimensione]: readonly Variante[K][] };

/** L'aspetto del video approvato (windows10): e' quello di chi non dichiara una variante. */
export const VARIANTE_BASE: Variante = { musica: "caldo", luce: "calda", apertura: "classica", stile: "scrivania", gancio: "scena", chiusura: "cartolina", gancioTesto: "posta", durata: "media", ambiente: "cucina" };

/** Tutti i valori validi: le props e le opzioni del controllo d'impaginazione possono forzarne uno qualsiasi. */
export const DIMENSIONI: Valori = { musica: NOMI_TEMI, luce: LUCI, apertura: APERTURE, stile: NOMI_STILI, gancio: GANCI, chiusura: CHIUSURE, gancioTesto: GANCI_TESTO, durata: DURATE, ambiente: AMBIENTI };

// Solo i valori gia' costruiti, elencati a mano: un valore aggiunto a DIMENSIONI non va in produzione da solo.
export const ATTIVI: Valori = {
  musica: NOMI_TEMI,
  luce: LUCI,
  apertura: APERTURE,
  // dal 24 novembre i video sono solo di cronaca tech: lo stile e' la firma della rubrica, sempre lo stesso; dal 2
  // dicembre e' il fumetto 2D (il cast che recita), al posto della notte viola
  stile: ["fumetto"],
  // dettaglio parte sul primo piano e scrive il gancio dopo: il fotogramma 0 deve gia' dirlo
  gancio: ["scena", "parola", "diviso"],
  // la fascia integrata scrive la domanda piccola in basso: il finale la vuole in grande
  chiusura: ["cartolina"],
  gancioTesto: GANCI_TESTO,
  durata: ["corta", "media", "lunga"],
  ambiente: AMBIENTI,
};

/** Quanti video recenti escludono i loro valori; musica, luce e apertura n-1: in n video di fila passano tutte. */
export const PROFONDITA: { [K in Dimensione]: number } = {
  musica: NOMI_TEMI.length - 1,
  luce: LUCI.length - 1,
  apertura: APERTURE.length - 1,
  stile: 2,
  gancio: 2,
  chiusura: 1,
  gancioTesto: 3,
  durata: 1,
  // due video di fila non sono mai nello stesso set: in tre video passano tutti
  ambiente: AMBIENTI.length - 1,
};

// I video pubblicati prima degli stili erano tutti scrivania: una voce senza stile lo esclude.
const valoreStorico = <K extends Dimensione>(v: Partial<Variante>, dim: K): Variante[K] | undefined =>
  dim === "stile" ? ((v.stile ?? "scrivania") as Variante[K]) : v[dim];

function scegli<K extends Dimensione>(dim: K, slug: string, recenti: Partial<Variante>[], attivi: Valori): Variante[K] {
  const opzioni = attivi[dim];
  // con meno valori attivi che video da escludere si accorcia la memoria, un video alla volta: l'ultimo resta escluso finche' si puo'
  for (let profondita = PROFONDITA[dim]; profondita > 0; profondita--) {
    const usate = new Set(recenti.slice(0, profondita).map((v) => valoreStorico(v, dim)));
    const libere = opzioni.filter((o) => !usate.has(o));
    if (libere.length > 0) return libere[improntaMescolata(`${slug}:${dim}`) % libere.length];
  }
  return opzioni[improntaMescolata(`${slug}:${dim}`) % opzioni.length];
}

const NOMI_DIMENSIONI = Object.keys(DIMENSIONI) as Dimensione[];

const perDimensione = (valore: <K extends Dimensione>(k: K) => Variante[K]): Variante =>
  Object.fromEntries(NOMI_DIMENSIONI.map((k) => [k, valore(k)])) as unknown as Variante;

/**
 * La variante del video: deterministica dallo slug, diversa dalle ultime usate.
 * `recenti` va dal piu' recente; campi assenti o sconosciuti non escludono niente, tranne `stile` assente (vale scrivania).
 * `attivi` e' per i test: la pipeline sceglie sempre fra `ATTIVI`.
 */
export function scegliVariante(slug: string, recenti: Partial<Variante>[], attivi: Valori = ATTIVI): Variante {
  return perDimensione((k) => scegli(k, slug, recenti, attivi));
}

/** La variante delle props, con l'aspetto del video approvato per ogni campo assente o sconosciuto. */
export function varianteDi(v: Partial<Variante> | undefined): Variante {
  return perDimensione((k) => (v?.[k] !== undefined && DIMENSIONI[k].includes(v[k] as never) ? (v[k] as Variante[typeof k]) : VARIANTE_BASE[k]));
}
