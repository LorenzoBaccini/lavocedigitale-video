import { Pezzo } from "./Pezzo";
import { contorno, riga, TRATTO } from "./stile";

/**
 * Un soggiorno disegnato piatto, come lo sfondo di una tavola: parete con l'ombra a retino in alto, finestra con le
 * tende, quadro, mensola coi libri, lampada, divano coi cuscini, pianta, tappeto e parquet. Il pavimento e' a y = 0,
 * dove poggiano i piedi dei pupazzi.
 */
export const Stanza: React.FC = () => (
  <g>
    <Pezzo d="M -1800 -2600 L 1800 -2600 L 1800 -60 L -1800 -60 Z" fill="#cfe2e0" ombra="M -1800 -2600 L 1800 -2600 L 1800 -2380 L -1800 -2380 Z M -1800 -2600 L -1560 -2600 L -1560 -60 L -1800 -60 Z" spessore={0} />
    {/* la finestra con il cielo, una nuvola e le tende */}
    <g transform="translate(640 -1650)">
      <Pezzo d="M -250 -300 L 250 -300 L 250 300 L -250 300 Z" fill="#9fd0ef" ombra="M -250 -300 L 250 -300 L 250 -230 L -250 -230 Z" />
      <path d="M -150 -150 Q -120 -200 -70 -180 Q -40 -230 10 -190 Q 60 -200 70 -150 Z" {...contorno("#ffffff", TRATTO * 0.7)} />
      <path d="M 0 -300 L 0 300 M -250 0 L 250 0" {...riga(TRATTO * 1.6)} stroke="#f5efe2" />
      <rect x={-250} y={-300} width={500} height={600} fill="none" {...riga(TRATTO)} />
      <rect x={-284} y={300} width={568} height={40} rx={6} {...contorno("#f5efe2")} />
      {[-1, 1].map((s) => (
        <g key={s} transform={`scale(${s} 1)`}>
          <Pezzo d="M -340 -360 L -230 -360 Q -250 -100 -220 320 L -360 330 Q -330 0 -340 -360 Z" fill="#e8553e" ombra="M -300 -360 L -230 -360 L -220 330 L -290 330 Z" />
          <path d="M -300 -340 Q -296 0 -320 310 M -270 -340 Q -264 0 -270 310" {...riga(TRATTO * 0.45)} />
        </g>
      ))}
      <path d="M -380 -370 L 380 -370" {...riga(TRATTO * 1.4)} />
    </g>
    {/* il quadro */}
    <g transform="translate(-620 -1760) rotate(-2)">
      <Pezzo d="M -200 -150 L 200 -150 L 200 150 L -200 150 Z" fill="#c98a4b" ombra="M 170 -150 L 200 -150 L 200 150 L 170 150 Z" />
      <rect x={-168} y={-118} width={336} height={236} {...contorno("#f4d35e", TRATTO * 0.7)} />
      <circle cx={-40} cy={-20} r={56} {...contorno("#e8553e", TRATTO * 0.7)} />
      <Pezzo d="M -168 80 Q -60 20 40 70 Q 110 40 168 70 L 168 118 L -168 118 Z" fill="#5fa36b" ombra="M -168 100 L 168 100 L 168 118 L -168 118 Z" spessore={TRATTO * 0.7} />
    </g>
    {/* la mensola coi libri */}
    <g transform="translate(-40 -1980)">
      {[[-150, 60, 150, "#4c78ab"], [-86, 44, 120, "#f3c03f"], [-38, 52, 160, "#5fa36b"], [18, 40, 130, "#e46c52"]].map(([x, w, h, c]) => (
        <Pezzo key={x as number} d={`M ${x} 0 L ${(x as number) + (w as number)} 0 L ${(x as number) + (w as number)} ${-(h as number)} L ${x} ${-(h as number)} Z`} fill={c as string} ombra={`M ${(x as number) + (w as number) - 14} 0 L ${(x as number) + (w as number)} 0 L ${(x as number) + (w as number)} ${-(h as number)} L ${(x as number) + (w as number) - 14} ${-(h as number)} Z`} />
      ))}
      <Pezzo d="M 90 0 L 150 0 L 140 -60 L 100 -60 Z" fill="#f5efe2" ombra="M 126 0 L 150 0 L 140 -60 L 120 -60 Z" />
      <Pezzo d="M -200 0 L 200 0 L 200 26 L -200 26 Z" fill="#c98a4b" ombra="M -200 14 L 200 14 L 200 26 L -200 26 Z" />
    </g>
    {/* la lampada a sospensione */}
    <path d="M -300 -2600 L -300 -2180" {...riga(TRATTO * 0.8)} />
    <Pezzo d="M -420 -2060 Q -300 -2250 -180 -2060 Z" fill="#f3c03f" ombra="M -260 -2200 L -170 -2200 L -170 -2060 L -240 -2060 Z" />
    {/* il divano dietro, rosso, coi cuscini */}
    <g transform="translate(-520 -10)">
      <Pezzo d="M -520 -700 Q -520 -720 -480 -720 L 480 -720 Q 520 -720 520 -680 L 520 -340 L -520 -340 Z" fill="#d65a43" ombra="M -520 -420 L 520 -420 L 520 -340 L -520 -340 Z" />
      <Pezzo d="M -410 -400 L 410 -400 L 410 -150 L -410 -150 Z" fill="#e46c52" ombra="M -410 -210 L 410 -210 L 410 -150 L -410 -150 Z" />
      <path d="M 0 -400 L 0 -150" {...riga(TRATTO * 0.7)} />
      {[-1, 1].map((s) => (
        <Pezzo key={s} d={`M ${s * 400} -480 Q ${s * 480} -500 ${s * 560} -480 L ${s * 560} -60 L ${s * 400} -60 Z`} fill="#d65a43" ombra={`M ${s * 400} -140 L ${s * 560} -140 L ${s * 560} -60 L ${s * 400} -60 Z`} />
      ))}
      <path d="M -470 -60 L -480 0 M 470 -60 L 480 0" {...riga(TRATTO * 1.4)} />
      <Pezzo d="M 250 -640 Q 300 -600 280 -470 L 420 -470 Q 440 -580 400 -650 Z" fill="#6fb0c4" ombra="M 380 -650 L 440 -650 L 440 -470 L 380 -470 Z" />
      <Pezzo d="M -380 -620 Q -300 -660 -220 -620 L -200 -470 L -380 -470 Z" fill="#f3c03f" ombra="M -250 -640 L -190 -640 L -190 -470 L -250 -470 Z" />
      <path d="M -330 -580 L -270 -520 M -270 -580 L -330 -520" {...riga(TRATTO * 0.5)} />
    </g>
    {/* la pianta nel vaso */}
    <g transform="translate(860 0)">
      {[
        "M -40 -420 Q -170 -700 -70 -830 Q -20 -620 -10 -430 Z",
        "M 10 -430 Q 60 -760 210 -810 Q 110 -620 40 -420 Z",
        "M -20 -440 Q -40 -810 40 -910 Q 56 -700 20 -440 Z",
        "M -30 -430 Q -200 -520 -260 -640 Q -110 -600 -20 -460 Z",
      ].map((d, i) => (
        <g key={i}>
          <Pezzo d={d} fill={i % 2 ? "#5fae68" : "#4f9a5a"} ombra="M 0 -950 L 300 -950 L 300 -400 L 10 -400 Z" />
        </g>
      ))}
      <path d="M -60 -760 Q -40 -600 -20 -450 M 140 -760 Q 70 -600 26 -440 M 20 -860 Q 10 -650 6 -450" {...riga(TRATTO * 0.45)} />
      <Pezzo d="M -110 -440 L 110 -440 L 86 0 L -86 0 Z" fill="#e0835a" ombra="M 40 -440 L 110 -440 L 86 0 L 30 0 Z" />
      <path d="M -112 -400 L 112 -400" {...riga(TRATTO * 0.6)} />
    </g>
    {/* battiscopa, parquet e tappeto */}
    <rect x={-1800} y={-60} width={3600} height={60} {...contorno("#f7f1e4")} />
    <Pezzo d="M -1800 0 L 1800 0 L 1800 900 L -1800 900 Z" fill="#d99a5b" ombra="M -1800 0 L 1800 0 L 1800 40 L -1800 40 Z" spessore={0} />
    {[60, 170, 300, 460, 650].map((y) => (
      <path key={y} d={`M -1800 ${y} L 1800 ${y}`} {...riga(TRATTO * 0.6)} />
    ))}
    {[-1500, -900, -350, 250, 820, 1400].map((x, i) => (
      <path key={x} d={`M ${x + (i % 2) * 120} 60 L ${x + (i % 2) * 120} 170 M ${x + 300} 170 L ${x + 300} 300 M ${x - 100} 300 L ${x - 100} 460`} {...riga(TRATTO * 0.5)} />
    ))}
    <Pezzo d="M -560 70 L 560 70 L 640 330 L -640 330 Z" fill="#f2e2c4" ombra="M -560 70 L 560 70 L 572 110 L -572 110 Z" />
    <path d="M -480 140 L 480 140 M -530 260 L 530 260" {...riga(TRATTO * 0.5)} stroke="#e8553e" />
  </g>
);
