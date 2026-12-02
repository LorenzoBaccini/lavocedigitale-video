import { ARCHIVO, ARCHIVO_BLACK } from "../../theme.ts";
import { conAlfa } from "./alfa.ts";
import type { Stile, TrattamentoSottotitolo } from "./tipi.ts";

/** L'inchiostro del fumetto: contorni, nastro, testo sopra il set chiaro. */
const INCHIOSTRO = "#151515";
const CARTA = "#fbf6e8";
/** Il giallo del nastro segnaletico, lo stesso dei cartelli del fumetto. */
const GIALLO = "#f3c03f";
const ROSSO = "#e8553e";

// il sottotitolo e' un riquadro d'inchiostro, come le didascalie dei fumetti: carta sopra il nero, la chiave in giallo
const SOTTOTITOLO: TrattamentoSottotitolo = { testo: CARTA, chiave: GIALLO, ombra: "none", carattere: ARCHIVO, pillola: { fondo: conAlfa(INCHIOSTRO, 0.92), raggio: 10, imbottitura: "4px 30px 5px" } };

/**
 * Il fumetto 2D (dal 2 dicembre 2026): il cast disegnato a inchiostro e retino recita la notizia nel set, i dati stanno
 * nei cartelli. Della Cronaca Digitale restano il nastro segnaletico e il sottotitolo a riquadro scuro.
 */
export const FUMETTO: Stile = {
  colori: {
    fondo: INCHIOSTRO,
    testo: INCHIOSTRO,
    tenue: "#4a4a4a",
    accento: GIALLO,
    accentoSuChiaro: ROSSO,
    superficie: CARTA,
    velo: CARTA,
    suChiaro: INCHIOSTRO,
    segnoSuChiaro: ROSSO,
    inchiostro: { testo: INCHIOSTRO, tenue: "#4a4a4a", penna: ROSSO, timbro: ROSSO, pennarello: GIALLO },
  },
  caratteri: { titolo: ARCHIVO_BLACK, testo: ARCHIVO },
  larghezza: 1.25,
  ombra: () => "none",
  bagliore: "none",
  sottotitolo: { sulSet: SOTTOTITOLO, sulleGrafiche: SOTTOTITOLO },
  allineamentoTitoli: "centro",
  // il fumetto e' piatto: niente grana ne' vignettatura sopra l'inchiostro
  grana: { sulSet: 0, sulleGrafiche: 0 },
  vignetta: { sulSet: "none", sulleGrafiche: "none" },
  transizione: "taglio",
  set: "fumetto",
  grafiche: "poster",
  maiuscole: true,
  nastro: "CRONACA DIGITALE",
};
