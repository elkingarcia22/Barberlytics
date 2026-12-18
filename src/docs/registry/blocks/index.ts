import type { DocEntry } from "../types";
import { dataListBlockEntry } from "./data-list-block";
import { detailDrawerEntry } from "./detail-drawer";

/** Entradas del grupo "blocks": composiciones completas, no piezas sueltas. */
export const blocksEntries: readonly DocEntry[] = [dataListBlockEntry, detailDrawerEntry];
