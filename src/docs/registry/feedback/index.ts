import type { DocEntry } from "../types";
import { screenSkeletonsEntry } from "./screen-skeletons";
import { attentionCenterEntry } from "./attention-center";
import { attentionStripEntry } from "./attention-strip";
import { emptyStateEntry } from "./empty-state";
import { emptyStateActionButtonEntry } from "./empty-state-action-button";
import { spinnerEntry } from "./spinner";
import { themaToasterEntry } from "./thema-toaster";

/** Entradas del grupo "feedback". Cada componente vive en su propio archivo de esta carpeta. */
export const feedbackEntries: readonly DocEntry[] = [attentionCenterEntry, attentionStripEntry, emptyStateEntry, emptyStateActionButtonEntry, spinnerEntry, themaToasterEntry, screenSkeletonsEntry];
