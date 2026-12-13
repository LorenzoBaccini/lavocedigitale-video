import { AbsoluteFill } from "remotion";

import { CAST } from "./cast";
import type { Posa2D } from "./Pupazzo";
import { Pupazzo } from "./Pupazzo";
import type { NomeCast } from "./regia";
import { Retini } from "./stile";
import type { Vista } from "./Viso";

const POSE: Posa2D[] = ["ferma", "accenna", "mostra", "spiega", "telefono"];
const NOMI = Object.keys(CAST) as NomeCast[];
const CELLA = 480;

/** Un personaggio inquadrato dal ginocchio in su (o il volto), dentro una cella ritagliata. */
function Cella({ x, y, w, h, nome, vista, posa, scala, cima }: { x: number; y: number; w: number; h: number; nome: NomeCast; vista: Vista; posa: Posa2D; scala: number; cima: number }) {
  const id = `cella${x}x${y}`;
  return (
    <g>
      <clipPath id={id}>
        <rect x={x} y={y} width={w} height={h} />
      </clipPath>
      <rect x={x} y={y} width={w} height={h} fill="#f3efe6" stroke="#cfc8b8" strokeWidth={2} />
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${x + w / 2} ${y - cima * scala}) scale(${scala})`}>
          <Pupazzo nome={nome} vista={[{ da: 0, v: vista }]} posa={[{ da: 0, v: posa }]} espressione={[{ da: 0, v: "serena" }]} {...CAST[nome]} />
        </g>
      </g>
    </g>
  );
}

/**
 * La tavola di controllo dei dettagli: chi spiega in tutte le pose di fronte e di tre quarti, chi ascolta col telefono, e i
 * volti grandi come nelle inquadrature strette. Non e' nel render dei video (`npx remotion still … tavola-pose`).
 */
export const TavolaPose: React.FC = () => (
  <AbsoluteFill style={{ background: "#ffffff" }}>
    <svg width={2400} height={3960} viewBox="0 0 2400 3960">
      <Retini />
      {POSE.map((posa, i) => (
        <Cella key={`f${posa}`} x={i * CELLA} y={0} w={CELLA} h={720} nome="teo" vista="fronte" posa={posa} scala={0.7} cima={-1560} />
      ))}
      {POSE.map((posa, i) => (
        <Cella key={`t${posa}`} x={i * CELLA} y={720} w={CELLA} h={720} nome="marco" vista="tre4" posa={posa} scala={0.7} cima={-1560} />
      ))}
      {(["bea", "nonna", "anna", "luca"] as NomeCast[]).map((nome, i) => (
        <Cella key={`tel${nome}`} x={i * 600} y={1440} w={600} h={720} nome={nome} vista={i % 2 ? "tre4" : "fronte"} posa="telefono" scala={1.05} cima={-1520} />
      ))}
      {NOMI.map((nome, i) => (
        <Cella key={`v${nome}`} x={(i % 3) * 800} y={2160 + Math.floor(i / 3) * 600} w={800} h={600} nome={nome} vista={i % 2 ? "tre4" : "fronte"} posa="ferma" scala={1.6} cima={-1575} />
      ))}
      {/* le mani da vicino, come nelle strette */}
      <Cella x={0} y={3360} w={800} h={600} nome="teo" vista="fronte" posa="ferma" scala={2.2} cima={-800} />
      <Cella x={800} y={3360} w={800} h={600} nome="marco" vista="tre4" posa="mostra" scala={1.6} cima={-1300} />
      <Cella x={1600} y={3360} w={800} h={600} nome="bea" vista="fronte" posa="telefono" scala={2.2} cima={-1150} />
    </svg>
  </AbsoluteFill>
);
