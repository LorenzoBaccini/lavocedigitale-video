import { useId } from "react";

import { INCHIOSTRO, TRATTO, useRetino } from "./stile";

/**
 * Una forma del fumetto: il colore piatto, l'ombra a retino tenuta dentro il bordo e il contorno nero sopra, cosi'
 * i puntini non mangiano la linea. `ombra` e' un path qualsiasi: fuori dalla forma non si vede.
 */
export const Pezzo: React.FC<{ d: string; fill: string; ombra?: string; fitta?: boolean; spessore?: number; transform?: string }> = ({ d, fill, ombra, fitta, spessore = TRATTO, transform }) => {
  const id = `pezzo${useId().replace(/:/g, "")}`;
  const retino = useRetino();
  return (
    <g transform={transform}>
      <path d={d} fill={fill} />
      {ombra && (
        <>
          <clipPath id={id}>
            <path d={d} />
          </clipPath>
          <path d={ombra} fill={retino(fitta)} clipPath={`url(#${id})`} />
        </>
      )}
      <path d={d} fill="none" stroke={INCHIOSTRO} strokeWidth={spessore} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
};
