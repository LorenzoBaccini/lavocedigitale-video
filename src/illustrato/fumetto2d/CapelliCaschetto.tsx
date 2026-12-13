import { Pezzo } from "./Pezzo";
import { falce, Riflesso } from "./Riflesso";
import { riga, TRATTO } from "./stile";
import type { Vista } from "./Viso";

// Il caschetto: la calotta tonda, la frangia dritta sopra le sopracciglia, i lati che scendono fino al mento e
// finiscono dritti. Copre i bordi del viso e le orecchie. Stessa origine della testa (fra gli occhi).
const FRONTE =
  "M -104 64 C -112 -40 -100 -150 0 -158 C 100 -150 112 -40 104 64 L 70 66 Q 72 20 74 -20 L 74 -50 L -74 -50 L -74 -20 Q -72 20 -70 66 Z";
const PROFILO = "M 72 -52 C 72 -130 20 -168 -40 -150 C -100 -130 -112 -40 -104 64 L -40 66 Q -30 10 -24 -20 Q 0 -40 14 -52 Z";
const RIGHE: Record<"fronte" | "profilo", string> = {
  fronte: "M -30 -50 Q -36 -110 -14 -148 M 30 -50 Q 36 -110 14 -148 M -88 40 Q -92 -40 -70 -110 M 88 40 Q 92 -40 70 -110 M -54 -50 Q -62 -110 -40 -140 M 54 -50 Q 62 -110 40 -140 M 0 -50 L 0 -150 M -96 60 Q -100 0 -88 -60 M 96 60 Q 100 0 88 -60",
  profilo: "M 50 -56 Q 30 -120 -30 -140 M -70 50 Q -80 -40 -50 -120 M -40 54 Q -50 0 -30 -60",
};

/** Il caschetto, tutto sopra il viso. */
export const CapelliCaschetto: React.FC<{ vista: Vista; colore: string }> = ({ vista, colore }) => {
  const k = vista === "profilo" ? "profilo" : "fronte";
  return (
    <g transform={vista === "tre4" ? "translate(4 0) scale(1.02 1)" : undefined}>
      <Pezzo d={k === "profilo" ? PROFILO : FRONTE} fill={colore} ombra="M -140 -50 L 140 -50 L 140 -34 L -140 -34 Z M 60 -200 L 140 -200 L 140 80 L 60 80 Z" fitta />
      <path d={RIGHE[k]} {...riga(TRATTO * 0.45)} />
      <Riflesso d={k === "profilo" ? `${falce(-20, -60, 74, 92, 80, 150, 14)} ${falce(-20, -60, 74, 92, 160, 200, 8)}` : `${falce(0, -60, 90, 92, 104, 156, 16)} ${falce(0, -60, 90, 92, 62, 84, 9)}`} colore={colore} />
    </g>
  );
};
