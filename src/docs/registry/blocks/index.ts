import type { DocEntry } from "../types";
import { actionFooterEntry } from "./action-footer";
import { dashboardPartsEntry } from "./dashboard-parts";
import { dashboardSectionEntry } from "./dashboard-section";
import { dataListBlockEntry } from "./data-list-block";
import { detailDrawerEntry } from "./detail-drawer";
import { filterTilesEntry } from "./filter-tiles";
import { formDrawerEntry } from "./form-drawer";
import { metricRowEntry } from "./metric-row";
import { metricSummaryEntry } from "./metric-summary";
import { moduleShellEntry } from "./module-shell";
import { pickerFieldEntry } from "./picker-field";
import { settingsDrawerEntry } from "./settings-drawer";
import { taskPanelEntry } from "./task-panel";

/** Entradas del grupo "blocks": composiciones completas, no piezas sueltas. Del marco de la pantalla a lo que se abre en ella. */
export const blocksEntries: readonly DocEntry[] = [
  moduleShellEntry,
  metricRowEntry,
  metricSummaryEntry,
  dashboardSectionEntry,
  dashboardPartsEntry,
  filterTilesEntry,
  dataListBlockEntry,
  detailDrawerEntry,
  formDrawerEntry,
  settingsDrawerEntry,
  taskPanelEntry,
  pickerFieldEntry,
  actionFooterEntry,
];
