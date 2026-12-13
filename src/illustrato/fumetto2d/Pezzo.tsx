import { createContext, useContext, useId } from "react";

import { INCHIOSTRO, tonoLuce, tonoOmbra, TRATTO, useRetino } from "./stile";

/** Il verso della luce: 1 = da sinistra in alto; un pupazzo specchiato lo mette a -1, cosi' la luce resta da sinistra. */
// 0 fuori dai pupazzi: i set restano piatti (il volume sulle grandi superfici del set costava troppo render)
const Luce = createContext(0);
/** Dentro la sagoma (vedi `Pupazzo`) ogni forma e' un tracciato solo, senza volume ne' ritagli: lo colora il CSS. */
const Sagoma = createContext(false);
export const ConSagoma: React.FC<{ children: React.ReactNode }> = ({ children }) => <Sagoma.Provider value>{children}</Sagoma.Provider>;
export const useSagoma = () => useContext(Sagoma);

/** Il verso della luce qui: 1 = da sinistra, -1 dentro un disegno specchiato. */
export const useLuce = () => useContext(Luce);
export const ConLuce: React.FC<{ verso: number; children: React.ReactNode }> = ({ verso, children }) => <Luce.Provider value={verso}>{children}</Luce.Provider>;

/** Di quanto la forma in luce si sposta verso la luce: la falce d'ombra in basso a destra e' larga cosi'. */
export const VOLUME = 22;

/**
 * Una forma del fumetto: il colore piatto, il volume (cel shading) e il contorno nero sopra. Il volume e' automatico: la
 * forma ridisegnata spostata verso la luce lascia scoperta una falce in ombra sul lato lontano (tono scuro del colore) e,
 * spostata dall'altra parte, una lama di luce sul bordo vicino. `ombra` aggiunge le zone d'ombra disegnate a mano (sotto
 * i capelli, fra le gambe) e `grana` un retino senza tono (la barba): fuori dalla forma non si vedono.
 */
export const Pezzo: React.FC<{
  d: string;
  fill: string;
  ombra?: string;
  fitta?: boolean;
  spessore?: number;
  transform?: string;
  /** `evenodd`: l'ombra e' una forma bucata */
  regola?: "evenodd";
  grana?: string;
  /** la larghezza della falce d'ombra; 0 = forma piatta */
  volume?: number;
}> = ({ d, fill, ombra, fitta, spessore = TRATTO, transform, regola, grana, volume }) => {
  // un trattino prima di ogni suffisso: `useId` genera anche id che finiscono in lettere, e `r1` + "l" sarebbe `r1l`
  const id = `pezzo-${useId().replace(/:/g, "")}`;
  const sagoma = useContext(Sagoma);
  const retino = useRetino();
  const verso = useContext(Luce);
  const scuro = tonoOmbra(fill, fitta ? 0.38 : 0.32);
  const chiaro = tonoLuce(fill, 0.3);
  // il volume automatico solo dentro un pupazzo (che dichiara la luce); fuori, piatto come il set
  const k = verso === 0 ? 0 : volume ?? VOLUME;
  if (sagoma) return <path d={d} transform={transform} data-s={1} />;
  return (
    <g transform={transform}>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <g>
        {scuro && k > 0 ? (
          <>
            {/* la falce d'ombra: la forma scura, coperta dal colore spostato verso la luce tranne sul lato lontano */}
            <path d={d} fill={scuro} />
            <g clipPath={`url(#${id})`}>
              <path d={d} fill={fill} transform={`translate(${-verso * k} ${-k * 0.8})`} />
            </g>
            {/* la lama di luce: la forma chiara fuori dalla forma spostata in basso a destra, cioe' sul bordo vicino alla luce */}
            {chiaro && (
              <>
                <clipPath id={`${id}-luce`}>
                  <path d={`M -9000 -9000 L 9000 -9000 L 9000 9000 L -9000 9000 Z ${d}`} clipRule="evenodd" transform={`translate(${verso * k * 0.36} ${k * 0.36})`} />
                </clipPath>
                <path d={d} fill={chiaro} clipPath={`url(#${id}-luce)`} />
              </>
            )}
          </>
        ) : (
          <path d={d} fill={fill} />
        )}
        {/* nei pupazzi l'ombra disegnata e' tono scuro velato di retino; nel set resta il retino pieno di prima */}
        {ombra && scuro && verso !== 0 && <path d={ombra} fill={scuro} fillOpacity={0.5} fillRule={regola} clipPath={`url(#${id})`} />}
        {ombra && <path d={ombra} fill={retino(fitta)} fillOpacity={scuro && verso !== 0 ? 0.22 : 1} fillRule={regola} clipPath={`url(#${id})`} />}
        {grana && <path d={grana} fill={retino(true)} fillOpacity={0.75} clipPath={`url(#${id})`} />}
      </g>
      <path d={d} fill="none" stroke={INCHIOSTRO} strokeWidth={spessore} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
};
