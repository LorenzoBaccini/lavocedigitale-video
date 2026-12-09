import { useLayoutEffect } from "react";
import type { RefObject } from "react";
import { continueRender, delayRender } from "remotion";

import { caricaFaccia, FACCE } from "../../caratteri";

const FONT = FACCE.map(caricaFaccia);

/**
 * Dice dove arriva in basso il riquadro (cartello o nuvoletta) quando i caratteri sono caricati: con i font di ripiego il
 * testo e' piu' basso o piu' alto, e la camera non terrebbe la testa sotto il cartello vero.
 */
/** `sotto`: dove sta il bordo alto del riquadro, piu' quanto sporge sotto (ombra, coda). */
export function useFondo(riquadro: RefObject<HTMLElement>, sotto: number, onFondo?: (y: number) => void): void {
  useLayoutEffect(() => {
    if (!onFondo) return;
    const attesa = delayRender("fondo del riquadro");
    Promise.all(FONT.map((f) => document.fonts.load(f)))
      .then(() => document.fonts.ready)
      .then(() => {
        if (riquadro.current) onFondo(sotto + riquadro.current.offsetHeight);
      })
      // il fotogramma si disegna solo dopo che React ha rifatto il layout con il nuovo fondo
      .then(() => new Promise((r) => setTimeout(r, 30)))
      .finally(() => continueRender(attesa));
  });
}
