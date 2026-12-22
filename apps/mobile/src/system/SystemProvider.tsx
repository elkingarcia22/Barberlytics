import { usePathname } from "expo-router";
import * as React from "react";

import { MOBILE_TABS } from "@/features/access/mobileTabs";
import { tr } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { useProcessNotices } from "~/vaho/app-shell";
import { createOfflineQueue, useNotificationLinks, useQuickActions } from "~/vaho/device";
import { FeedbackProvider, type FeedbackValues } from "~/vaho/feedback-loop";

const SEND_MS = 500;

/** Hasta que haya API (fase 5) el envío es de demo. La cola sí es de verdad. */
const feedbackQueue = createOfflineQueue<{ values: FeedbackValues; context?: string }>("comentarios", () => new Promise((resolve) => setTimeout(resolve, SEND_MS)));

/**
 * Lo que la app engancha al teléfono una sola vez, dentro de la sesión: los avisos, los atajos del icono, el
 * final de los procesos y las puertas para contar algo.
 */
export function SystemProvider({ children }: { children: React.ReactNode }) {
  const { access, tabs } = useSession();
  const pathname = usePathname();
  useNotificationLinks();
  useQuickActions(access.role);
  useProcessNotices();
  React.useEffect(() => feedbackQueue.start(), []);

  const sections = React.useMemo(() => tabs.filter((tab) => tab.id !== "mas").map((tab) => ({ value: tab.id, label: tr(tab.label) })), [tabs]);
  const current = Object.values(MOBILE_TABS).find((tab) => pathname.startsWith(`/${tab.id}`));
  return (
    <FeedbackProvider sections={sections} context={current && tr(current.label)} onSubmit={(values, context) => feedbackQueue.submit({ values, context })}>
      {children}
    </FeedbackProvider>
  );
}
