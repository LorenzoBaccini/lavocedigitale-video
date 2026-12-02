import { Pezzo } from "./Pezzo";
import { contorno, riga, TRATTO } from "./stile";

const PIASTRELLE = Array.from({ length: 9 }, (_, i) => -1260 + i * 140);

/**
 * Una cucina disegnata piatta come il soggiorno: piastrelle sopra il piano, pensili, frigo, finestra, orologio, il
 * tavolo con le sedie davanti e il pavimento a scacchi. Il pavimento e' a y = 0.
 */
export const Cucina: React.FC = () => (
  <g>
    <Pezzo d="M -1800 -2600 L 1800 -2600 L 1800 -60 L -1800 -60 Z" fill="#f3e3b8" ombra="M -1800 -2600 L 1800 -2600 L 1800 -2400 L -1800 -2400 Z M 1580 -2600 L 1800 -2600 L 1800 -60 L 1580 -60 Z" spessore={0} />
    {/* le piastrelle dietro il piano */}
    <Pezzo d="M -1500 -1500 L 60 -1500 L 60 -900 L -1500 -900 Z" fill="#cfe6ea" ombra="M -1500 -1500 L 60 -1500 L 60 -1440 L -1500 -1440 Z" />
    {[-1360, -1220, -1080].map((y) => (
      <path key={y} d={`M -1500 ${y} L 60 ${y}`} {...riga(TRATTO * 0.4)} />
    ))}
    {PIASTRELLE.map((x) => (
      <path key={x} d={`M ${x} -1500 L ${x} -900`} {...riga(TRATTO * 0.4)} />
    ))}
    {/* i pensili */}
    {[-1500, -1110, -720, -330].map((x) => (
      <g key={x}>
        <Pezzo d={`M ${x} -2200 L ${x + 390} -2200 L ${x + 390} -1640 L ${x} -1640 Z`} fill="#e8553e" ombra={`M ${x + 330} -2200 L ${x + 390} -2200 L ${x + 390} -1640 L ${x + 330} -1640 Z`} />
        <rect x={x + 300} y={-1760} width={16} height={80} rx={8} {...contorno("#f5efe2", TRATTO * 0.5)} />
      </g>
    ))}
    {/* il piano coi mobili sotto, il lavello e una pentola */}
    {[-1500, -1110, -720, -330].map((x) => (
      <g key={x}>
        <Pezzo d={`M ${x} -860 L ${x + 390} -860 L ${x + 390} -60 L ${x} -60 Z`} fill="#e8553e" ombra={`M ${x} -860 L ${x + 390} -860 L ${x + 390} -800 L ${x} -800 Z`} />
        <rect x={x + 160} y={-780} width={70} height={16} rx={8} {...contorno("#f5efe2", TRATTO * 0.5)} />
      </g>
    ))}
    <Pezzo d="M -1530 -900 L 90 -900 L 90 -850 L -1530 -850 Z" fill="#f5efe2" ombra="M -1530 -872 L 90 -872 L 90 -850 L -1530 -850 Z" />
    <path d="M -900 -900 L -900 -1060 Q -900 -1110 -850 -1110 L -790 -1110 L -790 -1080" {...riga(TRATTO * 1.4)} />
    <Pezzo d="M -360 -900 L -360 -1040 L -140 -1040 L -140 -900 Z" fill="#4c78ab" ombra="M -190 -1040 L -140 -1040 L -140 -900 L -190 -900 Z" />
    <path d="M -380 -1040 L -120 -1040 M -270 -1060 L -230 -1060" {...riga(TRATTO * 1.2)} />
    {/* il frigo */}
    <Pezzo d="M 200 -1900 Q 200 -1940 240 -1940 L 640 -1940 Q 680 -1940 680 -1900 L 680 -60 L 200 -60 Z" fill="#f7f4ec" ombra="M 600 -1940 L 680 -1940 L 680 -60 L 600 -60 Z" />
    <path d="M 200 -1300 L 680 -1300" {...riga(TRATTO)} />
    <path d="M 630 -1560 L 630 -1400 M 630 -1200 L 630 -1000" {...riga(TRATTO * 1.6)} />
    <rect x={420} y={-1760} width={110} height={80} {...contorno("#f3c03f", TRATTO * 0.6)} transform="rotate(4 475 -1720)" />
    {/* la finestra e l'orologio */}
    <g transform="translate(1180 -1650)">
      <Pezzo d="M -260 -320 L 260 -320 L 260 320 L -260 320 Z" fill="#9fd0ef" ombra="M -260 -320 L 260 -320 L 260 -250 L -260 -250 Z" />
      <path d="M -160 -170 Q -130 -220 -80 -200 Q -50 -250 0 -210 Q 50 -220 60 -170 Z" {...contorno("#ffffff", TRATTO * 0.7)} />
      <path d="M 0 -320 L 0 320 M -260 0 L 260 0" {...riga(TRATTO * 1.6)} stroke="#f5efe2" />
      <rect x={-260} y={-320} width={520} height={640} fill="none" {...riga(TRATTO)} />
      <rect x={-294} y={320} width={588} height={40} rx={6} {...contorno("#f5efe2")} />
    </g>
    <g transform="translate(1180 -2250)">
      <circle r={110} {...contorno("#f5efe2")} />
      <path d="M 0 0 L 0 -70 M 0 0 L 50 20" {...riga(TRATTO * 1.1)} />
      <circle r={10} fill="#151515" />
    </g>
    {/* il pavimento a scacchi */}
    <rect x={-1800} y={-60} width={3600} height={60} {...contorno("#f7f1e4")} />
    <Pezzo d="M -1800 0 L 1800 0 L 1800 900 L -1800 900 Z" fill="#f1ead8" ombra="M -1800 0 L 1800 0 L 1800 40 L -1800 40 Z" spessore={0} />
    {Array.from({ length: 24 }, (_, i) => i).map((i) => {
      const x = -1800 + (i % 12) * 300;
      const y = Math.floor(i / 12) * 200;
      const pari = (i + Math.floor(i / 12)) % 2 === 0;
      return pari ? <rect key={i} x={x} y={y} width={300} height={200} fill="#5d6f86" opacity={0.85} /> : null;
    })}
    <path d="M -1800 200 L 1800 200 M -1800 400 L 1800 400" {...riga(TRATTO * 0.5)} />
    {/* il tavolo con due sedie, davanti a destra */}
    <g transform="translate(1100 0)">
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 330} 0)`}>
          {/* lo schienale sta dalla parte lontana dal tavolo */}
          <path d={`M ${s * 60} -640 L ${s * 60} 0 M ${-s * 60} -420 L ${-s * 60} 0`} {...riga(TRATTO * 1.4)} />
          <Pezzo d="M -90 -440 L 90 -440 L 90 -400 L -90 -400 Z" fill="#c98a4b" ombra="M -90 -416 L 90 -416 L 90 -400 L -90 -400 Z" />
          <Pezzo d={`M ${s * 90} -700 L ${s * 30} -700 L ${s * 30} -440 L ${s * 90} -440 Z`} fill="#c98a4b" />
        </g>
      ))}
      <path d="M -220 -560 L -220 0 M 220 -560 L 220 0" {...riga(TRATTO * 1.8)} />
      <Pezzo d="M -300 -600 L 300 -600 L 300 -556 L -300 -556 Z" fill="#c98a4b" ombra="M -300 -574 L 300 -574 L 300 -556 L -300 -556 Z" />
      <Pezzo d="M -120 -600 Q -120 -660 -80 -660 L -40 -660 Q 0 -660 0 -600 Z" fill="#f5efe2" ombra="M -30 -660 L 0 -660 L 0 -600 L -30 -600 Z" />
      <path d="M 0 -640 Q 30 -640 30 -620 Q 30 -604 0 -604" {...riga(TRATTO * 0.8)} />
    </g>
  </g>
);
