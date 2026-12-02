import { Pezzo } from "./Pezzo";
import { contorno, riga, TRATTO } from "./stile";

// le facciate: dove comincia ognuna, quanto e' larga e alta, il colore
const PALAZZI: [number, number, number, string][] = [
  [-1800, 900, 2500, "#e9b44c"],
  [-900, 1000, 2200, "#d9735b"],
  [100, 800, 2600, "#9cc3b0"],
  [900, 900, 2350, "#e7d3a8"],
];

function Finestra({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <Pezzo d="M -90 -150 L 90 -150 L 90 150 L -90 150 Z" fill="#9fd0ef" ombra="M -90 -150 L 90 -150 L 90 -100 L -90 -100 Z" />
      <path d="M 0 -150 L 0 150" {...riga(TRATTO * 0.8)} />
      {[-1, 1].map((s) => (
        <Pezzo key={s} d={`M ${s * 96} -160 L ${s * 150} -160 L ${s * 150} 160 L ${s * 96} 160 Z`} fill="#4f9a5a" ombra={`M ${s * 96} 100 L ${s * 150} 100 L ${s * 150} 160 L ${s * 96} 160 Z`} />
      ))}
      <rect x={-110} y={150} width={220} height={26} rx={4} {...contorno("#f5efe2")} />
    </g>
  );
}

/**
 * Una strada di citta' disegnata piatta: il cielo con le nuvole, le facciate colorate con le finestre e le persiane,
 * un negozio con la tenda a righe, il lampione, il marciapiede e l'asfalto. Il marciapiede e' a y = 0.
 */
export const Strada: React.FC = () => (
  <g>
    <rect x={-1800} y={-3200} width={3600} height={3200} fill="#bfe1f2" />
    <path d="M -1500 -2900 Q -1460 -2980 -1380 -2950 Q -1340 -3020 -1260 -2970 Q -1190 -2990 -1180 -2900 Z M 700 -3000 Q 740 -3080 820 -3050 Q 860 -3110 940 -3060 Q 1010 -3080 1020 -3000 Z" {...contorno("#ffffff", TRATTO * 0.8)} />
    {PALAZZI.map(([x, w, h, c]) => (
      <g key={x}>
        <Pezzo d={`M ${x} 0 L ${x} ${-h} L ${x + w} ${-h} L ${x + w} 0 Z`} fill={c} ombra={`M ${x} ${-h} L ${x + w} ${-h} L ${x + w} ${-h + 80} L ${x} ${-h + 80} Z M ${x + w - 60} ${-h} L ${x + w} ${-h} L ${x + w} 0 L ${x + w - 60} 0 Z`} />
        <rect x={x - 20} y={-h - 40} width={w + 40} height={44} {...contorno("#f5efe2")} />
        {[-h + 400, -h + 900].filter((y) => y < -1300).map((y) => [x + w * 0.3, x + w * 0.72].map((fx) => <Finestra key={`${fx}${y}`} x={fx} y={y} />))}
      </g>
    ))}
    {/* il negozio con la vetrina e la tenda a righe */}
    <g transform="translate(-400 0)">
      <Pezzo d="M -380 0 L -380 -820 L 380 -820 L 380 0 Z" fill="#9fd0ef" ombra="M -380 -820 L 380 -820 L 380 -740 L -380 -740 Z" />
      <path d="M 120 0 L 120 -820" {...riga(TRATTO)} />
      <rect x={-300} y={-560} width={300} height={70} rx={8} {...contorno("#f5efe2", TRATTO * 0.7)} />
      <Pezzo d="M -440 -1060 L 440 -1060 L 500 -820 L -500 -820 Z" fill="#f5efe2" />
      {[-375, -250, -125, 0, 125, 250, 375].map((x, i) =>
        i % 2 ? null : <path key={x} d={`M ${x - 40} -1060 L ${x + 40} -1060 L ${x * 1.14 + 46} -820 L ${x * 1.14 - 46} -820 Z`} fill="#e8553e" />,
      )}
      <path d="M -500 -820 Q -450 -780 -400 -820 Q -350 -780 -300 -820 Q -250 -780 -200 -820 Q -150 -780 -100 -820 Q -50 -780 0 -820 Q 50 -780 100 -820 Q 150 -780 200 -820 Q 250 -780 300 -820 Q 350 -780 400 -820 Q 450 -780 500 -820" {...riga(TRATTO)} />
      <path d="M -440 -1060 L 440 -1060 L 500 -820 L -500 -820 Z" fill="none" {...riga(TRATTO)} />
    </g>
    {/* il lampione */}
    <g transform="translate(1250 0)">
      <path d="M 0 0 L 0 -1900 Q 0 -2000 -100 -2000 L -180 -2000" {...riga(TRATTO * 2.4)} />
      <Pezzo d="M -260 -2000 L -100 -2000 L -130 -1920 L -230 -1920 Z" fill="#3a3f48" />
      <Pezzo d="M -220 -1920 L -140 -1920 Q -140 -1880 -180 -1880 Q -220 -1880 -220 -1920 Z" fill="#f3c03f" />
    </g>
    {/* marciapiede, cordolo e asfalto */}
    <Pezzo d="M -1800 0 L 1800 0 L 1800 420 L -1800 420 Z" fill="#cfc8bb" ombra="M -1800 0 L 1800 0 L 1800 40 L -1800 40 Z" spessore={0} />
    {[-1500, -1000, -500, 0, 500, 1000, 1500].map((x) => (
      <path key={x} d={`M ${x} 0 L ${x - 60} 420`} {...riga(TRATTO * 0.5)} />
    ))}
    <rect x={-1800} y={420} width={3600} height={50} {...contorno("#e9e4da")} />
    <rect x={-1800} y={470} width={3600} height={600} fill="#4b4f57" />
    {[-1400, -700, 0, 700, 1400].map((x) => (
      <rect key={x} x={x - 160} y={720} width={320} height={34} fill="#f5efe2" />
    ))}
  </g>
);
