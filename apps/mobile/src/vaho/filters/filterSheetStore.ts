import type * as React from "react";

import { createLiveSheet } from "~/vaho/overlays/liveSheet";

/** Lo que la pantalla que filtra le da a su hoja: el contenido, con su estado, y lo que dice el botón. */
export interface FilterSheetEntry {
  title: string;
  count: number;
  resultCount?: number;
  /** El sustantivo para «Ver 12 clientes». */
  noun: string;
  nounPlural: string;
  onClear: () => void;
  render: () => React.ReactNode;
}

export const { useSheet: useFilterSheet, useEntry: useFilterSheetEntry } = createLiveSheet<FilterSheetEntry>("filters", "/filtros/[id]");
