import { GrowthScene, LOGO_GROWTH_MS } from "@/components/atmosphere";
import { VahoMotionRow, type MotionBeat } from "../../vaho/VahoMotionKit";

/** «Crece» en la página de marca: la escena del sistema con su línea de tiempo a la vista. */

const BEATS: readonly MotionBeat[] = [
  { from: 0, title: "Suben las barras", time: "0 – 1,2 s", body: "Una tras otra, cada una más alta que la anterior." },
  { from: 0.16, title: "La línea remonta", time: "0,6 – 2,3 s", body: "La tendencia pasa sobre las barras contando el crecimiento." },
  { from: 0.5, title: "Se vuelve el logo", time: "2,2 – 4,4 s", body: "La gráfica se recoge en la flecha, que remonta con chispas, y entra el nombre." },
];

export function BrandMotionGrowth() {
  return (
    <VahoMotionRow
      label="Barberlytics, movimiento Crece"
      durationMs={LOGO_GROWTH_MS}
      beats={BEATS}
      scene={GrowthScene}
      note="Logo completo. Para el arranque de la app, la portada de una presentación o el inicio de un video."
    />
  );
}
