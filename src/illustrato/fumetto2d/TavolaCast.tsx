import { AbsoluteFill } from "remotion";

import { CAST } from "./cast";
import { Pupazzo } from "./Pupazzo";
import type { NomeCast } from "./regia";
import { Retini } from "./stile";

const NOMI = Object.keys(CAST) as NomeCast[];

/**
 * La tavola di controllo del cast: ogni personaggio di fronte, di tre quarti e di profilo, e sotto i volti. Non e' nel
 * render dei video: serve a controllare a colpo d'occhio un personaggio nuovo o un ritocco (`npx remotion still … tavola-cast`).
 */
export const TavolaCast: React.FC = () => (
  <AbsoluteFill style={{ background: "#ffffff" }}>
    <svg width={2400} height={2000} viewBox="0 0 2400 2000">
      <Retini />
      {NOMI.map((nome, i) => (
        <g key={nome}>
          <g transform={`translate(${200 + i * 400} 920) scale(0.55)`}>
            <Pupazzo nome={nome} vista={[{ da: 0, v: "fronte" }]} posa={[{ da: 0, v: "ferma" }]} espressione={[{ da: 0, v: "neutra" }]} {...CAST[nome]} />
          </g>
          <g transform={`translate(${130 + i * 400} 2420) scale(0.8)`}>
            <Pupazzo nome={nome} vista={[{ da: 0, v: "tre4" }]} posa={[{ da: 0, v: "ferma" }]} espressione={[{ da: 0, v: "serena" }]} {...CAST[nome]} />
          </g>
          <g transform={`translate(${290 + i * 400} 2440) scale(0.6)`}>
            <Pupazzo nome={nome} vista={[{ da: 0, v: "profilo" }]} posa={[{ da: 0, v: "ferma" }]} espressione={[{ da: 0, v: "neutra" }]} {...CAST[nome]} />
          </g>
        </g>
      ))}
    </svg>
  </AbsoluteFill>
);
