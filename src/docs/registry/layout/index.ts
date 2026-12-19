import type { DocEntry } from "../types";
import { infoCardEntry } from "./info-card";
import { pageShellEntry } from "./page-shell";
import { headerEntry } from "./header";
import { adminShellEntry } from "./admin-shell";
import { appSidebarEntry } from "./app-sidebar";
import { appHeaderEntry } from "./app-header";
import { companyMenuEntry } from "./company-menu";
import { accountMenuEntry } from "./account-menu";
import { workspaceMenuEntry } from "./workspace-menu";
import { sidebarIconRailEntry } from "./sidebar-icon-rail";
import { agentViewEntry } from "./agent-view";
import { processCenterEntry } from "./process-center";
import { resizableEntry } from "./resizable";
import { coverHeroEntry } from "./cover-hero";

import { panelBoxEntry } from "./panel-box";
import { panelCardEntry } from "./panel-card";
import { panelQuestionEntry } from "./panel-question";
import { navRowEntry } from "./nav-row";
import { panelSubpageEntry } from "./panel-subpage";
/** Entradas del grupo "layout". Cada componente vive en su propio archivo de esta carpeta. */
export const layoutEntries: readonly DocEntry[] = [
  pageShellEntry,
  headerEntry,
  adminShellEntry,
  appSidebarEntry,
  appHeaderEntry,
  processCenterEntry,
  accountMenuEntry,
  companyMenuEntry,
  workspaceMenuEntry,
  sidebarIconRailEntry,
  agentViewEntry,
  resizableEntry,
  coverHeroEntry,
  panelCardEntry,
  panelBoxEntry,
  panelQuestionEntry,
  navRowEntry,
  panelSubpageEntry,
  infoCardEntry,
];
