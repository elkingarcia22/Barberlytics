import type { LiveActivityFactory } from "expo-widgets";

import type { VisitActivityProps } from "./visitModel";

/** Solo iOS tiene actividades en vivo; Android usa un aviso fijo (`liveVisit.ts`). */
const visitActivity: LiveActivityFactory<VisitActivityProps> | null = null;
export default visitActivity as LiveActivityFactory<VisitActivityProps> | null;
