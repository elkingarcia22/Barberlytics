import { Unmatched } from "expo-router";

import { EMBED } from "~/demos/embed";
import { EmbeddedPiece } from "~/demos/EmbeddedPiece";

/**
 * La doc abre la app compilada en `/movil/index.html?pieza=…`, y el router lee `index.html` como una
 * ruta que no existe: dentro de la doc se va a la pieza; fuera, la pantalla de siempre.
 */
export default function NotFound() {
  if (EMBED.pieza) return <EmbeddedPiece pieza={EMBED.pieza} seccion={EMBED.seccion} />;
  return <Unmatched />;
}
