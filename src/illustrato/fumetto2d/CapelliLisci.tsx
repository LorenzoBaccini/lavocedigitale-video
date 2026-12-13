import { Pezzo } from "./Pezzo";
import { falce, Riflesso } from "./Riflesso";
import { riga, TRATTO } from "./stile";
import type { Vista } from "./Viso";

// I capelli lisci e corti di un uomo, con la riga di lato: la calotta liscia, l'attaccatura che sale dalla riga
// verso la tempia. `stempiato` alza l'attaccatura ai lati. Stessa origine della testa (fra gli occhi).
const fronte = (stempiato: boolean) => {
  const t = stempiato ? 16 : 0;
  return `M -82 -24 C -92 -118 -48 -160 0 -160 C 50 -160 92 -118 82 -24 Q 80 ${-62 - t} 66 ${-76 - t} Q 30 -96 -6 -84 Q -40 -74 -60 ${-72 - t} Q -76 ${-60 - t} -82 -24 Z`;
};
const profilo = (stempiato: boolean) =>
  `M 62 ${stempiato ? -96 : -84} C 54 -150 -36 -174 -78 -116 C -96 -86 -92 -36 -74 -4 Q -50 -18 -40 -44 Q -30 -60 -18 -66 Q 20 ${stempiato ? -96 : -88} 62 ${stempiato ? -96 : -84} Z`;
const RIGHE: Record<"fronte" | "profilo", string> = {
  fronte: "M -6 -84 Q -20 -120 -30 -150 M 20 -92 Q 40 -120 52 -138 M -40 -78 Q -56 -104 -60 -126",
  profilo: "M 30 -92 Q -10 -120 -52 -122 M 0 -76 Q -30 -96 -64 -90",
};

const FINI: Record<"fronte" | "profilo", string> = {
  fronte: "M 6 -88 Q -2 -124 -12 -154 M 34 -96 Q 54 -118 66 -128 M -24 -80 Q -38 -112 -44 -144 M -54 -74 Q -70 -98 -74 -114 M 50 -100 Q 66 -112 74 -110",
  profilo: "M 46 -88 Q 6 -112 -36 -124 M 14 -80 Q -16 -104 -60 -106 M -14 -70 Q -40 -82 -70 -70",
};

/** I capelli lisci corti, tutti sopra il viso: niente strato dietro la nuca. */
export const CapelliLisci: React.FC<{ vista: Vista; colore: string; stempiato?: boolean }> = ({ vista, colore, stempiato = false }) => {
  const k = vista === "profilo" ? "profilo" : "fronte";
  return (
    <g transform={vista === "tre4" ? "translate(-2 0) scale(0.96 1)" : undefined}>
      <Pezzo d={k === "profilo" ? profilo(stempiato) : fronte(stempiato)} fill={colore} ombra="M -140 -50 L 140 -50 L 140 20 L -140 20 Z" fitta />
      <path d={RIGHE[k]} {...riga(TRATTO * 0.45)} />
      {/* le ciocche fini fra le righe grosse: la calotta e' fatta di capelli, non di plastica */}
      <path d={FINI[k]} {...riga(TRATTO * 0.22)} />
      <Riflesso d={k === "profilo" ? `${falce(-10, -80, 64, 70, 70, 150, 13)} ${falce(-10, -80, 50, 56, 160, 190, 7)}` : `${falce(0, -78, 72, 76, 100, 160, 14)} ${falce(0, -78, 72, 76, 66, 88, 8)}`} colore={colore} />
    </g>
  );
};
