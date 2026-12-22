import { Redirect } from "expo-router";

/** Dentro de la doc: a la pieza que pide la ficha (`?pieza=&seccion=`). */
export function EmbeddedPiece({ pieza, seccion }: { pieza: string; seccion?: string }) {
  return <Redirect href={{ pathname: "/piezas/[id]", params: { id: pieza, ...(seccion ? { seccion } : {}) } }} />;
}
