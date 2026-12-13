import { Pezzo } from "./Pezzo";
import { contorno, riga, TRATTO } from "./stile";

const ROSSO = "#e8553e";
// a sinistra di chi spiega (x = -250 in VideoFumetto), oltre il suo braccio: nel largo e nel primo piano resta sul bordo
const TOTEM_X = -505;

/**
 * Lo sportello di una banca o di un ufficio postale, senza marchi: il bancone col vetro e i numeri degli sportelli,
 * il totem dell'eliminacode, i manifesti generici, le colonnine della fila, la panca. Il pavimento e' a y = 0.
 */
export const Sportello: React.FC = () => (
  <g>
    <Pezzo d="M -1800 -2600 L 2400 -2600 L 2400 -60 L -1800 -60 Z" fill="#dfe8d4" ombra="M -1800 -2600 L 2400 -2600 L 2400 -2420 L -1800 -2420 Z" spessore={0} />
    <path d="M -1800 -1000 L 2400 -1000" {...riga(TRATTO * 0.8)} />
    <rect x={-1800} y={-1000} width={4200} height={940} fill="#c7d6be" />
    {/* i manifesti */}
    {[[-1350, "#f3c03f"], [-1000, "#6fb0c4"]].map(([x, c]) => (
      <g key={x as number} transform={`translate(${x} -1600) rotate(${(x as number) > -1200 ? 2 : -2})`}>
        <Pezzo d="M -140 -200 L 140 -200 L 140 200 L -140 200 Z" fill={c as string} ombra="M 100 -200 L 140 -200 L 140 200 L 100 200 Z" />
        <path d="M -90 -120 L 90 -120 M -90 -70 L 50 -70 M -90 80 L 90 80 M -90 120 L 20 120" {...riga(TRATTO * 1.4)} />
        <circle cx={0} cy={10} r={44} {...contorno("#fbf6e8", TRATTO * 0.7)} />
      </g>
    ))}
    {/* il bancone col vetro e i numeri degli sportelli */}
    <Pezzo d="M 500 -1700 L 2400 -1700 L 2400 -1100 L 500 -1100 Z" fill="#cfe6ea" ombra="M 500 -1700 L 2400 -1700 L 2400 -1640 L 500 -1640 Z" />
    {[1100, 1700].map((x) => (
      <path key={x} d={`M ${x} -1700 L ${x} -1100`} {...riga(TRATTO * 1.2)} />
    ))}
    {[800, 1400, 2000].map((x, i) => (
      <g key={x} transform={`translate(${x} -1820)`}>
        <circle r={70} {...contorno("#fbf6e8")} />
        <text x={-22} y={30} fontFamily="Archivo Black, Impact, sans-serif" fontSize={86} fill="#151515">{i + 1}</text>
      </g>
    ))}
    <Pezzo d="M 440 -1100 L 2400 -1100 L 2400 -1040 L 440 -1040 Z" fill="#f5efe2" ombra="M 440 -1060 L 2400 -1060 L 2400 -1040 L 440 -1040 Z" />
    <Pezzo d="M 480 -1040 L 2400 -1040 L 2400 -60 L 480 -60 Z" fill="#8a5a3c" ombra="M 480 -1040 L 2400 -1040 L 2400 -980 L 480 -980 Z" />
    {[800, 1400, 2000].map((x) => (
      <rect key={x} x={x - 160} y={-900} width={320} height={700} fill="none" {...riga(TRATTO * 0.6)} />
    ))}
    {/* le colonnine della fila col nastro */}
    {[-1400, -1000].map((x) => (
      <g key={x}>
        <path d={`M ${x} 0 L ${x} -560`} {...riga(TRATTO * 2.2)} />
        <ellipse cx={x} cy={-4} rx={60} ry={14} {...contorno("#3a3f48")} />
        <circle cx={x} cy={-570} r={22} {...contorno("#3a3f48")} />
      </g>
    ))}
    <path d="M -1400 -540 Q -1200 -470 -1000 -540" fill="none" stroke={ROSSO} strokeWidth={22} strokeLinecap="round" />
    <path d="M -1400 -540 Q -1200 -470 -1000 -540" {...riga(TRATTO * 0.5)} />
    {/*
      il totem dell'eliminacode, a terra alla fine della fila: il numero sta all'altezza delle spalle. Appeso in alto come
      prima finiva sempre sotto il nastro o sotto il cartello, che occupano la fascia sopra le teste in ogni inquadratura
    */}
    <g transform={`translate(${TOTEM_X} 0)`}>
      <Pezzo d="M -105 0 L 105 0 L 100 -1180 L -100 -1180 Z" fill="#3a3f48" ombra="M 65 0 L 105 0 L 100 -1180 L 62 -1180 Z" />
      <Pezzo d="M -88 -1150 L 88 -1150 L 88 -1020 L -88 -1020 Z" fill="#2b2e36" />
      <text x={0} y={-1066} textAnchor="middle" fontFamily="Archivo Black, Impact, sans-serif" fontSize={50} fill={ROSSO}>A 42</text>
      <Pezzo d="M -50 -880 L 50 -880 L 50 -840 L -50 -840 Z" fill="#fbf6e8" />
      <path d="M -36 -860 L 36 -860" {...riga(TRATTO * 0.6)} />
    </g>
    {/* pavimento a lastre */}
    <rect x={-1800} y={-60} width={4200} height={60} {...contorno("#f7f1e4")} />
    <Pezzo d="M -1800 0 L 2400 0 L 2400 900 L -1800 900 Z" fill="#d9d2c3" ombra="M -1800 0 L 2400 0 L 2400 40 L -1800 40 Z" spessore={0} />
    {[-1500, -900, -300, 300, 900, 1500, 2100].map((x) => (
      <path key={x} d={`M ${x} 0 L ${x - 80} 900`} {...riga(TRATTO * 0.5)} />
    ))}
    <path d="M -1800 220 L 2400 220" {...riga(TRATTO * 0.5)} />
  </g>
);
