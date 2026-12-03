import { Pezzo } from "./Pezzo";
import { contorno, riga, TRATTO } from "./stile";

/**
 * Un bar, senza marchi: la parete di mattoni chiari, la lavagna del listino, la mensola con le bottiglie, il bancone
 * con la macchina del caffe' e le tazzine, le lampade a sospensione, gli sgabelli. Il pavimento e' a y = 0.
 */
export const Bar: React.FC = () => (
  <g>
    <Pezzo d="M -1800 -2600 L 2400 -2600 L 2400 -60 L -1800 -60 Z" fill="#e7b48f" ombra="M -1800 -2600 L 2400 -2600 L 2400 -2400 L -1800 -2400 Z" spessore={0} />
    {/* i mattoni */}
    {Array.from({ length: 14 }, (_, r) => r).map((r) => (
      <path key={r} d={`M -1800 ${-2400 + r * 120} L 2400 ${-2400 + r * 120}`} stroke="#c98a6b" strokeWidth={5} />
    ))}
    {Array.from({ length: 14 * 14 }, (_, k) => k).map((k) => {
      const r = Math.floor(k / 14);
      const x = -1800 + (k % 14) * 300 + (r % 2) * 150;
      return <path key={k} d={`M ${x} ${-2400 + r * 120} L ${x} ${-2280 + r * 120}`} stroke="#c98a6b" strokeWidth={5} />;
    })}
    {/* la lavagna del listino */}
    <g transform="translate(-900 -1800) rotate(-2)">
      <Pezzo d="M -320 -260 L 320 -260 L 320 260 L -320 260 Z" fill="#2f3a33" />
      <rect x={-340} y={-280} width={680} height={560} fill="none" stroke="#8a5a3c" strokeWidth={26} />
      <path d="M -240 -170 L 60 -170 M 150 -170 L 240 -170 M -240 -60 L 20 -60 M 150 -60 L 240 -60 M -240 50 L 80 50 M 150 50 L 240 50 M -240 160 L 0 160 M 150 160 L 240 160" stroke="#f5efe2" strokeWidth={14} strokeLinecap="round" />
    </g>
    {/* la mensola con le bottiglie */}
    <g transform="translate(900 -1900)">
      <Pezzo d="M -700 0 L 700 0 L 700 30 L -700 30 Z" fill="#8a5a3c" />
      {[-600, -460, -320, -180, -40, 100, 240, 380, 520].map((x, i) => (
        <Pezzo key={x} d={`M ${x - 30} 0 L ${x - 30} -150 Q ${x - 30} -190 ${x - 12} -200 L ${x - 12} -260 L ${x + 12} -260 L ${x + 12} -200 Q ${x + 30} -190 ${x + 30} -150 L ${x + 30} 0 Z`} fill={["#4f9a5a", "#e8553e", "#f3c03f", "#6fb0c4", "#8a5a3c"][i % 5]} ombra={`M ${x + 14} -260 L ${x + 40} -260 L ${x + 40} 0 L ${x + 14} 0 Z`} />
      ))}
    </g>
    {/* le lampade */}
    {[-300, 500, 1300].map((x) => (
      <g key={x}>
        <path d={`M ${x} -2600 L ${x} -2200`} {...riga(TRATTO * 0.8)} />
        <Pezzo d={`M ${x - 110} -2080 Q ${x} -2260 ${x + 110} -2080 Z`} fill="#3a3f48" />
        <ellipse cx={x} cy={-2070} rx={40} ry={16} fill="#f3c03f" />
      </g>
    ))}
    {/* il bancone con la macchina del caffe' */}
    <g transform="translate(900 0)">
      <Pezzo d="M -800 -1000 L 1500 -1000 L 1500 -60 L -800 -60 Z" fill="#3a6f6a" ombra="M -800 -1000 L 1500 -1000 L 1500 -930 L -800 -930 Z" />
      {[-500, -100, 300, 700, 1100].map((x) => (
        <path key={x} d={`M ${x} -930 L ${x} -60`} {...riga(TRATTO * 0.5)} />
      ))}
      <Pezzo d="M -840 -1060 L 1540 -1060 L 1540 -1000 L -840 -1000 Z" fill="#f5efe2" ombra="M -840 -1020 L 1540 -1020 L 1540 -1000 L -840 -1000 Z" />
      <Pezzo d="M 200 -1060 L 200 -1420 Q 200 -1460 240 -1460 L 760 -1460 Q 800 -1460 800 -1420 L 800 -1060 Z" fill="#c9ccd2" ombra="M 700 -1460 L 800 -1460 L 800 -1060 L 700 -1060 Z" />
      {[340, 500, 660].map((x) => (
        <g key={x}>
          <path d={`M ${x} -1240 L ${x} -1180`} {...riga(TRATTO * 1.6)} />
          <Pezzo d={`M ${x - 30} -1100 L ${x + 30} -1100 L ${x + 24} -1062 L ${x - 24} -1062 Z`} fill="#fbf6e8" />
        </g>
      ))}
      <circle cx={500} cy={-1360} r={40} {...contorno("#fbf6e8")} />
    </g>
    {/* gli sgabelli */}
    {[-1200, -700].map((x) => (
      <g key={x}>
        <path d={`M ${x - 70} 0 L ${x} -560 L ${x + 70} 0 M ${x - 50} -200 L ${x + 50} -200`} {...riga(TRATTO * 1.4)} />
        <Pezzo d={`M ${x - 100} -600 L ${x + 100} -600 L ${x + 100} -560 L ${x - 100} -560 Z`} fill="#e8553e" />
      </g>
    ))}
    {/* pavimento a scacchi bianchi e neri */}
    <rect x={-1800} y={-60} width={4200} height={60} {...contorno("#f7f1e4")} />
    <Pezzo d="M -1800 0 L 2400 0 L 2400 900 L -1800 900 Z" fill="#f1ead8" ombra="M -1800 0 L 2400 0 L 2400 40 L -1800 40 Z" spessore={0} />
    {Array.from({ length: 28 }, (_, i) => i).map((i) => {
      const x = -1800 + (i % 14) * 300;
      const y = Math.floor(i / 14) * 200;
      return (i + Math.floor(i / 14)) % 2 === 0 ? <rect key={i} x={x} y={y} width={300} height={200} fill="#2b2e36" /> : null;
    })}
  </g>
);
