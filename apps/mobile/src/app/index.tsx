import { Redirect } from "expo-router";

import { EMBED } from "~/demos/embed";
import { EmbeddedPiece } from "~/demos/EmbeddedPiece";
import { useSession } from "~/session/SessionProvider";

/**
 * La entrada lleva a la pestaña de aterrizaje del rol (la primera de las suyas). Dentro de la doc
 * (`?pieza=`), a la pieza que muestra la ficha.
 */
export default function Index() {
  const { tabs } = useSession();
  if (EMBED.pieza) return <EmbeddedPiece pieza={EMBED.pieza} seccion={EMBED.seccion} />;
  return <Redirect href={`/${tabs[0]?.id ?? "mas"}` as never} />;
}
