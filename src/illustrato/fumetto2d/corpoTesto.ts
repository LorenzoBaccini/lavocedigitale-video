import { createContext, useContext } from "react";

/** Larghezza media di un carattere in maiuscolo, in em: Archivo Black (cartelli grandi) e Archivo 800 (righe), con un po' di margine. */
export const GLIFO_NERO = 0.82;
export const GLIFO_TONDO = 0.7;
/** Sotto questo corpo un testo non e' piu' leggibile: se la parola non entra nemmeno qui, il controllo d'impaginazione la segnala. */
export const CORPO_MINIMO = 26;

/** Le parole di un testo, separate dagli spazi: sono le unita' che un cartello non deve mai spezzare. */
export const paroleDi = (testo: string): string[] => testo.split(/\s+/).filter(Boolean);

/**
 * Il corpo piu' grande, non oltre `massimo`, a cui la parola piu' lunga del testo sta nella `larghezza` (px) senza andare a capo
 * dentro di se'. Le altre parole vanno a capo fra loro come sempre.
 */
export function corpoPerLarghezza(testo: string, larghezza: number, massimo: number, glifo: number = GLIFO_NERO, minimo: number = CORPO_MINIMO): number {
  const lunga = Math.max(1, ...paroleDi(testo).map((p) => p.length));
  return Math.max(minimo, Math.min(massimo, Math.floor(larghezza / (lunga * glifo))));
}

/** Quanta larghezza ha il testo nel riquadro in cui sta, e di quanto rimpicciolire tutti i corpi (1 = pieno, meno se il controllo ha chiesto di stringere). */
export const LarghezzaTesto = createContext(778);
export const ScalaTesto = createContext(1);

/** Il corpo di un testo nel riquadro corrente: il massimo voluto, ridotto dalla scala e dalla parola piu' lunga. `meno` toglie larghezza (segni, margini). */
export function useCorpo(testo: string, massimo: number, glifo: number = GLIFO_NERO, meno = 0): number {
  const larghezza = useContext(LarghezzaTesto) - meno;
  const scala = useContext(ScalaTesto);
  return corpoPerLarghezza(testo, larghezza, Math.round(massimo * scala), glifo, Math.round(CORPO_MINIMO * scala));
}
