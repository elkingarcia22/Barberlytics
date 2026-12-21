/** El evento con el que una pieza de la página pide ir a una sección, aunque viva en otro grupo. */
export const DOC_SECTION_EVENT = "dos:section";

/** Lleva a la sección `id` de la página `DosDocLayout` abierta: cambia de grupo si hace falta. */
export function goToDocSection(id: string): void {
  window.dispatchEvent(new CustomEvent<string>(DOC_SECTION_EVENT, { detail: id }));
}
