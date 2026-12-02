import type { Vestiti } from "./Corpo";
import { Pezzo } from "./Pezzo";
import { INCHIOSTRO, riga, TRATTO } from "./stile";

/**
 * Le scarpe da ginnastica bianche, basse e lunghe come nelle tavole: la caviglia col calzino, la tomaia con tre strisce
 * nere piene, il guscio a coste sulla punta, la suola bianca. Punta a sinistra; di profilo e' la stessa, specchiata.
 */
const TOMAIA = "M 42 -22 L 42 -62 Q 38 -78 24 -80 L -12 -80 Q -34 -64 -66 -54 Q -106 -46 -118 -22 Z";
const STRISCE = [0, 1, 2].map((i) => {
  const x = -6 + i * 18;
  return `M ${x} -78 L ${x + 11} -78 L ${x - 26} -24 L ${x - 37} -24 Z`;
});
export function Scarpa({ v }: { v: Vestiti }) {
  return (
    <g>
      <Pezzo d="M -20 -126 L 20 -126 L 20 -74 L -20 -74 Z" fill={v.pelle} ombra="M -20 -126 L 20 -126 L 20 -108 L -20 -108 Z M 6 -126 L 20 -126 L 20 -74 L 6 -74 Z" />
      <Pezzo d={TOMAIA} fill={v.scarpe} ombra="M 24 -90 L 50 -90 L 50 -20 L 24 -20 Z" />
      {STRISCE.map((d) => <path key={d} d={d} fill={INCHIOSTRO} />)}
      <path d="M -14 -80 Q 4 -70 24 -80" {...riga(TRATTO * 0.6)} />
      <Pezzo d="M -118 -22 Q -120 -50 -82 -56 Q -62 -44 -58 -22 Z" fill={v.scarpe} />
      <path d="M -108 -42 L -100 -28 M -98 -48 L -90 -30 M -86 -52 L -80 -32 M -74 -52 L -70 -32" {...riga(TRATTO * 0.4)} />
      <Pezzo d="M -122 -24 L 44 -24 Q 48 -24 48 -18 L 48 -4 Q 48 0 44 0 L -114 0 Q -124 0 -124 -10 Z" fill={v.scarpe} spessore={TRATTO * 0.9} />
      <path d="M -118 -10 L 44 -10" {...riga(TRATTO * 0.35)} />
    </g>
  );
}

export const ScarpaProfilo = ({ v }: { v: Vestiti }) => (
  <g transform="scale(-1 1)">
    <Scarpa v={v} />
  </g>
);
