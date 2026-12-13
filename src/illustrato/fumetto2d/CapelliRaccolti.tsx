import { Pezzo } from "./Pezzo";
import { falce, Riflesso } from "./Riflesso";
import { riga, TRATTO } from "./stile";
import type { Vista } from "./Viso";

// i capelli raccolti nello chignon: tirati indietro dalla fronte scoperta, la crocchia in cima (di profilo dietro).
// Stessa origine della testa (fra gli occhi).
const CALOTTA = {
  fronte: "M -80 -24 C -88 -112 -46 -158 0 -158 C 46 -158 88 -112 80 -24 Q 70 -66 44 -84 Q 0 -102 -44 -84 Q -70 -66 -80 -24 Z",
  profilo: "M 60 -82 C 52 -150 -40 -172 -78 -112 C -94 -82 -90 -40 -72 -8 Q -44 -26 -34 -58 Q 10 -98 60 -82 Z",
};
const CROCCHIA = { fronte: [0, -170, 40], profilo: [-84, -128, 38] };
const RIGHE = {
  fronte: "M -40 -88 Q -40 -130 -12 -150 M -64 -60 Q -66 -120 -30 -150 M 40 -88 Q 40 -130 12 -150 M 64 -60 Q 66 -120 30 -150",
  profilo: "M 40 -90 Q -10 -120 -58 -126 M 20 -76 Q -20 -96 -64 -98 M -30 -60 Q -50 -80 -66 -70",
};

export const CapelliRaccolti: React.FC<{ vista: Vista; colore: string }> = ({ vista, colore }) => {
  const k = vista === "profilo" ? "profilo" : "fronte";
  const [cx, cy, r] = CROCCHIA[k];
  return (
    <g transform={vista === "tre4" ? "translate(2 0) scale(0.97 1)" : undefined}>
      <Pezzo d={`M ${cx - r} ${cy} a ${r} ${r * 0.9} 0 1 0 ${2 * r} 0 a ${r} ${r * 0.9} 0 1 0 ${-2 * r} 0 Z`} fill={colore} ombra={`M ${cx - r} ${cy + 6} L ${cx + r} ${cy + 6} L ${cx + r} ${cy + r} L ${cx - r} ${cy + r} Z`} fitta />
      <path d={`M ${cx - r * 0.5} ${cy - r * 0.3} Q ${cx} ${cy - r * 0.7} ${cx + r * 0.5} ${cy - r * 0.2}`} {...riga(TRATTO * 0.45)} />
      <Pezzo d={CALOTTA[k]} fill={colore} ombra="M -140 -60 L 140 -60 L 140 20 L -140 20 Z" fitta />
      <path d={RIGHE[k]} {...riga(TRATTO * 0.45)} />
      <Riflesso d={`${k === "profilo" ? falce(-10, -78, 62, 70, 80, 150, 12) : falce(0, -76, 70, 76, 100, 158, 13)} ${falce(cx, cy, r * 0.8, r * 0.72, 110, 170, 8)}`} colore={colore} />
    </g>
  );
};
