import { useSearchParams } from "react-router";

/**
 * El Recorrido tiene dos versiones: el «Explorador» (historial con filtros, barberos con detalle y cada visita abierta)
 * y la «Línea de tiempo» de antes, que se conserva. Va en la URL (`?recorrido=linea`) para poder compartirla; sin el
 * parámetro, el Explorador.
 */
export const JOURNEY_VERSIONS = ["explorar", "linea"] as const;
export type JourneyVersion = (typeof JOURNEY_VERSIONS)[number];
const PARAM = "recorrido";

export function useJourneyVersion(): [JourneyVersion, (next: JourneyVersion) => void] {
  const [searchParams, setSearchParams] = useSearchParams();
  const version: JourneyVersion = searchParams.get(PARAM) === "linea" ? "linea" : "explorar";
  const setVersion = (next: JourneyVersion) =>
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        if (next === "explorar") params.delete(PARAM);
        else params.set(PARAM, next);
        return params;
      },
      { replace: true }
    );
  return [version, setVersion];
}
