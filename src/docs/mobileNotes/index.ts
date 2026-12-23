import type { DocsRoute } from "../router";
import { FOUNDATION_NOTES } from "./foundations";
import { GUIDE_NOTES } from "./guides";
import type { PageMobileNotes } from "./types";

export type { MobileNote, PageMobileNotes } from "./types";
export { FOUNDATION_NOTES, GUIDE_NOTES };

/** La sección que suma cada página; el buscador y el mapa enlazan a ella. */
export const MOBILE_SECTION_ID = "en-movil";

/** Las páginas que hablan de móvil enteras: no llevan el grupo «En móvil». */
export const FULLY_MOBILE_PAGES: readonly string[] = ["mobile", "gestures", "paridad", "movil"];

export function mobileNotesFor(route: DocsRoute): PageMobileNotes | undefined {
  if (route.kind === "foundation") return FOUNDATION_NOTES[route.id];
  if (route.kind === "guide") return GUIDE_NOTES[route.id];
  return undefined;
}
