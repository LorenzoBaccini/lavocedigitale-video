import type { Vestiti } from "./Corpo";
import type { P } from "./forme";
import { capsula, liscia } from "./forme";
import { Pezzo } from "./Pezzo";
import { Scarpa, ScarpaProfilo } from "./Scarpe";
import { ConScala, contorno, riga, TRATTO } from "./stile";
import type { Vista } from "./Viso";

// chi e' seduto scende di tanto (il sedile e' a mezza gamba): il pavimento, per il corpo, e' a -SEDUTO
export const SEDUTO = 366;
const PIEDI = -SEDUTO;

// di profilo la coscia va avanti dritta fino al ginocchio, la tibia scende al piede; guarda a destra
const GAMBA: P[] = [[44, -812], [200, -842], [300, -836], [334, -800], [330, -700], [322, -580], [318, -484], [262, -484], [266, -580], [272, -700], [262, -760], [200, -764], [-20, -764], [-52, -780], [-48, -830]];
const GAMBA_D = liscia(GAMBA, true);

function Profilo({ v }: { v: Vestiti }) {
  return (
    <g>
      {[18, 0].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <Pezzo d={GAMBA_D} fill={v.jeans} ombra={x ? GAMBA_D : "M -60 -790 L 340 -790 L 340 -760 L -60 -760 Z M 262 -760 L 286 -760 L 286 -480 L 262 -480 Z"} fitta={x > 0} />
          <rect x={256} y={-506} width={68} height={32} rx={6} {...contorno(v.jeans)} />
          <g transform={`translate(290 ${PIEDI})`}>
            <ScarpaProfilo v={v} />
          </g>
          {!x && <path d="M 300 -780 Q 316 -770 312 -750 M 120 -800 Q 160 -792 200 -800" {...riga(TRATTO * 0.45)} />}
        </g>
      ))}
    </g>
  );
}

/** Di fronte le cosce vengono verso chi guarda: se ne vedono solo le ginocchia sopra le tibie, poi le scarpe in fuori. */
// la sedia di legno vista di fronte: lo schienale spunta ai lati del busto, il sedile e le gambe ai lati delle tibie
const LEGNO = "#c98a4b";
function Sedia() {
  return (
    <g>
      <Pezzo d="M -132 -1080 L 132 -1080 L 132 -1030 L -132 -1030 Z" fill={LEGNO} ombra="M -132 -1046 L 132 -1046 L 132 -1030 L -132 -1030 Z" />
      <path d="M -120 -1030 L -120 -780 M 120 -1030 L 120 -780 M -112 -760 L -112 -366 M 112 -760 L 112 -366" {...riga(TRATTO * 2)} />
      <path d="M -112 -560 L 112 -560" {...riga(TRATTO * 1.2)} />
      <Pezzo d="M -152 -786 L 152 -786 L 152 -748 L -152 -748 Z" fill={LEGNO} ombra="M -152 -762 L 152 -762 L 152 -748 L -152 -748 Z" />
    </g>
  );
}

// di fronte le cosce vengono verso chi guarda e se ne vede solo il sopra: due tubi corti affiancati, dalla cintura
// (la pancia resta scoperta) alle ginocchia, che finiscono con un bordo appena curvo. Niente cucitura nel mezzo e ginocchia separate da
// un filo d'ombra: due rigonfiamenti tondi accostati si leggerebbero come un sedere. `s` -1 sinistra, 1 destra.
const coscia = (s: number) => {
  const x = (n: number) => s * n;
  return `M ${x(4)} -812 L ${x(102)} -812 L ${x(106)} -768 Q ${x(56)} -750 ${x(8)} -764 Z`;
};
const ginocchio = (s: number) => s * 54;

function Fronte({ v, tre4, sedia }: { v: Vestiti; tre4: boolean; sedia: boolean }) {
  return (
    <g>
      {sedia && <Sedia />}
      {[-1, 1].map((s) => {
        const x = ginocchio(s);
        return (
          <g key={s}>
            <Pezzo d={capsula(250, 62, 52)} transform={`translate(${x} -752)`} fill={v.jeans} ombra={`M ${s * 8} -20 L ${s * 40} -20 L ${s * 40} 260 L ${s * 8} 260 Z M -40 -20 L 40 -20 L 40 36 L -40 36 Z`} />
            <rect x={x - 34} y={-506} width={68} height={32} rx={6} {...contorno(v.jeans)} />
            <g transform={`translate(${x + s * 2} ${PIEDI}) scale(${-s * (tre4 && s > 0 ? 0.62 : 1)} 1)`}>
              <ConScala scala={tre4 && s > 0 ? "S" : ""}>
                <Scarpa v={v} />
              </ConScala>
            </g>
          </g>
        );
      })}
    </g>
  );
}

/**
 * Le cosce di chi e' seduto, viste di fronte: vanno sopra il busto (coprono l'orlo della maglietta) e sotto le mani,
 * che ci si posano. Il retino sotto il ginocchio e lungo il fianco dice che vengono avanti.
 */
export const Cosce: React.FC<{ v: Vestiti; tre4: boolean }> = ({ v, tre4 }) => (
  <g transform={tre4 ? "translate(-4 0) scale(0.92 1)" : undefined}>
    {/* fra le cosce, l'ombra che scende dall'inguine */}
    <path d="M -12 -812 L 12 -812 L 10 -764 L -10 -764 Z" fill="#2a2f3a" />
    {[-1, 1].map((s) => (
      <g key={s}>
        <Pezzo d={coscia(s)} fill={v.jeans} ombra={`M ${s * 70} -870 L ${s * 130} -870 L ${s * 130} -740 L ${s * 70} -740 Z M -130 -816 L 130 -816 L 130 -800 L -130 -800 Z`} />
        {/* l'apertura della tasca davanti, all'angolo fuori: dice che e' il davanti dei jeans */}
        <path d={`M ${s * 70} -812 Q ${s * 78} -796 ${s * 104} -792`} {...riga(TRATTO * 0.45)} />
      </g>
    ))}
  </g>
);

/** Le gambe di chi e' seduto, al posto di quelle in piedi (`sedia`: di fronte ci mette sotto la sedia di legno): il resto del corpo resta dov'e' e il pupazzo scende di SEDUTO. */
export const GambeSedute: React.FC<{ v: Vestiti; vista: Vista; sedia?: boolean }> = ({ v, vista, sedia = false }) =>
  vista === "profilo" ? <Profilo v={v} /> : <Fronte v={v} tre4={vista === "tre4"} sedia={sedia} />;
