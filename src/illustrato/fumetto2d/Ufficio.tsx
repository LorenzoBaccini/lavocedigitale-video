import { Pezzo } from "./Pezzo";
import { contorno, riga, TRATTO } from "./stile";

const LEGNO = "#c98a4b";

/**
 * Un ufficio: la finestra con le veneziane, la lavagna bianca, lo scaffale coi raccoglitori, la scrivania col monitor,
 * la tastiera e la tazza, la sedia girevole a sinistra della scrivania (ci si siede chi ascolta), la pianta.
 * Il pavimento e' a y = 0; la sedia e' a x = 770 come in cucina.
 */
export const Ufficio: React.FC = () => (
  <g>
    <Pezzo d="M -1800 -2600 L 2400 -2600 L 2400 -60 L -1800 -60 Z" fill="#d6dde6" ombra="M -1800 -2600 L 2400 -2600 L 2400 -2420 L -1800 -2420 Z" spessore={0} />
    {/* la finestra con le veneziane */}
    <g transform="translate(-900 -1700)">
      <Pezzo d="M -360 -380 L 360 -380 L 360 380 L -360 380 Z" fill="#9fd0ef" />
      {Array.from({ length: 12 }, (_, i) => i).map((i) => (
        <Pezzo key={i} d={`M -360 ${-380 + i * 64} L 360 ${-380 + i * 64} L 360 ${-350 + i * 64} L -360 ${-350 + i * 64} Z`} fill="#f5efe2" spessore={TRATTO * 0.5} />
      ))}
      <rect x={-360} y={-380} width={720} height={760} fill="none" {...riga(TRATTO * 1.2)} />
    </g>
    {/* la lavagna bianca */}
    <g transform="translate(250 -1800)">
      <Pezzo d="M -380 -240 L 380 -240 L 380 240 L -380 240 Z" fill="#fbfbf7" ombra="M 330 -240 L 380 -240 L 380 240 L 330 240 Z" />
      <path d="M -300 120 L -150 0 L 0 60 L 180 -140" fill="none" stroke="#e8553e" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M -300 -160 L -60 -160 M -300 -110 L -120 -110" stroke="#5d7fb8" strokeWidth={12} strokeLinecap="round" />
    </g>
    {/* lo scaffale coi raccoglitori */}
    <g transform="translate(1700 -60)">
      <Pezzo d="M -320 -1500 L 320 -1500 L 320 0 L -320 0 Z" fill={LEGNO} ombra="M 260 -1500 L 320 -1500 L 320 0 L 260 0 Z" />
      {[-1100, -700, -300].map((y) => (
        <g key={y}>
          <path d={`M -320 ${y} L 320 ${y}`} {...riga(TRATTO)} />
          {[-260, -170, -80, 10, 100, 190].map((x, i) => (
            <Pezzo key={x} d={`M ${x} ${y} L ${x + 80} ${y} L ${x + 80} ${y - 330} L ${x} ${y - 330} Z`} fill={["#e8553e", "#5d7fb8", "#f3c03f", "#4f9a5a"][(i + Math.abs(y) / 100) % 4]} spessore={TRATTO * 0.7} />
          ))}
        </g>
      ))}
    </g>
    {/* la scrivania col monitor */}
    <g transform="translate(1100 0)">
      <path d="M -280 -560 L -280 0 M 280 -560 L 280 0" {...riga(TRATTO * 1.8)} />
      <Pezzo d="M -340 -600 L 340 -600 L 340 -556 L -340 -556 Z" fill={LEGNO} ombra="M -340 -574 L 340 -574 L 340 -556 L -340 -556 Z" />
      <Pezzo d="M -200 -1000 L 200 -1000 L 200 -720 L -200 -720 Z" fill="#2b2e36" />
      <rect x={-170} y={-972} width={340} height={224} {...contorno("#cfe6ea", TRATTO * 0.6)} />
      <path d="M -130 -930 L 60 -930 M -130 -880 L 120 -880 M -130 -830 L 20 -830" stroke="#5d7fb8" strokeWidth={12} strokeLinecap="round" />
      <path d="M 0 -720 L 0 -640 M -70 -620 L 70 -620" {...riga(TRATTO * 1.8)} />
      <Pezzo d="M -190 -620 L 40 -620 L 60 -600 L -210 -600 Z" fill="#c9ccd2" />
      <Pezzo d="M 140 -660 L 220 -660 L 214 -600 L 146 -600 Z" fill="#e8553e" />
    </g>
    {/* la sedia girevole: lo schienale dalla parte lontana dalla scrivania */}
    <g transform="translate(770 0)">
      <path d="M -80 0 L 0 -60 L 80 0 M 0 -60 L 0 -400" {...riga(TRATTO * 1.6)} />
      <Pezzo d="M -100 -440 L 100 -440 L 100 -400 L -100 -400 Z" fill="#3a3f48" />
      <Pezzo d="M -130 -760 L -70 -760 L -70 -440 L -130 -440 Z" fill="#3a3f48" />
    </g>
    {/* la pianta */}
    <g transform="translate(-1500 0)">
      {["M -40 -420 Q -170 -700 -70 -830 Q -20 -620 -10 -430 Z", "M 10 -430 Q 60 -760 210 -810 Q 110 -620 40 -420 Z"].map((d, i) => (
        <Pezzo key={i} d={d} fill={i ? "#5fae68" : "#4f9a5a"} />
      ))}
      <Pezzo d="M -110 -440 L 110 -440 L 86 0 L -86 0 Z" fill="#f5efe2" ombra="M 40 -440 L 110 -440 L 86 0 L 30 0 Z" />
    </g>
    {/* moquette */}
    <rect x={-1800} y={-60} width={4200} height={60} {...contorno("#f7f1e4")} />
    <Pezzo d="M -1800 0 L 2400 0 L 2400 900 L -1800 900 Z" fill="#8b93a3" ombra="M -1800 0 L 2400 0 L 2400 900 L -1800 900 Z" spessore={0} fitta />
  </g>
);
