import type { P } from "./forme";
import { mossa, traccia } from "./forme";
import { Pezzo } from "./Pezzo";
import { falce, Riflesso } from "./Riflesso";
import { riga, TRATTO } from "./stile";
import type { Vista } from "./Viso";

// i capelli corti e ricci, un cespuglio sopra la testa: il bordo fuori fa tanti piccoli riccioli, sotto la frangia
// scende a punte sulla fronte. Stessa origine della testa (fra gli occhi), la cima a -150.
const arco = (cx: number, cy: number, rx: number, ry: number, da: number, a: number, n = 24): P[] =>
  Array.from({ length: n + 1 }, (_, i): P => {
    const t = ((da + ((a - da) * i) / n) * Math.PI) / 180;
    return [cx + rx * Math.cos(t), cy - ry * Math.sin(t)];
  });
const punte = (da: number, a: number, y: number, n: number): P[] =>
  Array.from({ length: n * 4 + 1 }, (_, i): P => [da + ((a - da) * i) / (n * 4), y + 12 * Math.abs(Math.sin((i / 4) * Math.PI))]);

const FRONTE = traccia([...mossa(arco(0, -58, 92, 108, -12, 192), 7, 34), ...punte(-74, 74, -60, 6)], true);
const PROFILO = traccia([...mossa(arco(-10, -58, 96, 108, 22, 236), 7, 34), [-64, 30], [-44, 10], [-34, -30], [-10, -56], ...punte(-6, 72, -66, 3)], true);
const RICCI: Record<Vista, string> = {
  fronte: "M -50 -118 q 10 -12 20 0 q -10 10 -20 0 M 30 -126 q 12 -10 20 2 M -10 -96 q 10 -10 20 0 M 46 -86 q 8 -10 18 0 M -60 -80 q 8 -10 18 0 M -24 -136 q 10 -10 20 0 M 8 -118 q 10 -10 20 0 M -36 -92 q 8 -10 18 0 M 22 -98 q 8 -10 18 0 M 62 -110 q 8 -10 18 0 M -76 -104 q 8 -10 18 0",
  tre4: "M -40 -118 q 10 -12 20 0 M 34 -122 q 12 -10 20 2 M 0 -96 q 10 -10 20 0 M 50 -86 q 8 -10 18 0 M -14 -134 q 10 -10 20 0 M 14 -112 q 10 -10 20 0 M -50 -94 q 8 -10 18 0 M 64 -108 q 8 -10 18 0",
  profilo: "M -60 -110 q 10 -12 20 0 M 0 -130 q 12 -10 20 2 M -30 -80 q 10 -10 20 0 M 30 -96 q 8 -10 18 0",
};

/** I capelli corti, tutti sopra il viso: niente strato dietro la nuca. */
export const CapelliCorti: React.FC<{ vista: Vista; colore: string }> = ({ vista, colore }) => {
  const d = vista === "profilo" ? PROFILO : FRONTE;
  return (
    <g transform={vista === "tre4" ? "translate(6 0) scale(1.03 1)" : undefined}>
      <Pezzo d={d} fill={colore} ombra="M -140 -40 L 140 -40 L 140 20 L -140 20 Z M 60 -200 L 140 -200 L 140 20 L 60 20 Z" fitta />
      <path d={RICCI[vista]} {...riga(TRATTO * 0.5)} />
      {/* sui ricci la luce si spezza: tante piccole falci in cima ai riccioli invece di una sola */}
      <Riflesso d={[[-46, -132], [-6, -142], [-62, -104], [-24, -112]].map(([x, y]) => falce(x, y + 14, 14, 12, 60, 150, 5)).join(" ")} colore={colore} />
    </g>
  );
};
