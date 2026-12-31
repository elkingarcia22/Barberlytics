import { createLiveSheet } from "~/vaho/overlays/liveSheet";

import type { RailAction } from "./actionTypes";

/** Lo que la pantalla le da a la hoja de «Más acciones»: sus acciones, con su estado al día. */
export interface ActionsSheetEntry {
  title: string;
  actions: readonly RailAction[];
}

export const { useSheetAt: useActionsSheet, useEntry: useActionsSheetEntry } = createLiveSheet<ActionsSheetEntry>("actions", "/acciones/[id]");
