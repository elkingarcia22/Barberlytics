import { A11yChecklist, type A11yCheck } from "./contrastKit";

/** La lista de antes de entregar de la ficha Botón: lo que se revisa de un botón en su pantalla. */

/* ── Antes de entregar ─────────────────────────────────────────────────────────────────── */

const CHECKS: readonly A11yCheck[] = [
  { id: "tag", title: "Es un botón de verdad", detail: "Un <button>; si navega, <a> con asChild.", code: "<Button asChild><a href=…>" },
  { id: "icon", title: "Solo icono, con nombre", detail: "aria-label con la acción, no con el dibujo.", code: 'aria-label="Eliminar cita"' },
  { id: "focus", title: "El foco se ve", detail: "El anillo de foco nunca se quita.", code: "focus-visible:ring-2" },
  { id: "loading", title: "Cargando dice qué hace", detail: "Se deshabilita y cambia el texto.", code: "«Guardando…»" },
  { id: "disabled", title: "Deshabilitado con motivo", detail: "Di por qué al lado o en un tooltip.", code: "<Tooltip>…</Tooltip>" },
  { id: "contrast", title: "Contraste de 4,5:1 o más", detail: "Mídelo arriba con el tema del producto.", code: "AA · texto normal" },
];

export function ButtonChecklist() {
  return <A11yChecklist checks={CHECKS} readyNote="El botón se lee, se entiende y se usa sin ratón." />;
}
