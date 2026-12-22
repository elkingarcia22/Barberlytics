import type { Widget } from "expo-widgets";

import type { AgendaWidgetProps } from "./agendaModel";

/** En el navegador no hay widgets. iOS y Android traen el suyo (`agendaWidget.ios|android.tsx`). */
const agendaWidget: Widget<AgendaWidgetProps> | null = null;
export default agendaWidget as Widget<AgendaWidgetProps> | null;
