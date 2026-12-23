import { usePathname } from "expo-router";
import * as React from "react";

import { MOBILE_TABS } from "@/features/access/mobileTabs";
import { tr } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { useProcessNotices } from "~/vaho/app-shell";
import { createOfflineQueue, offerBiometrics, useNotificationLinks, useQuickActions } from "~/vaho/device";
import { FeedbackProvider, type FeedbackValues } from "~/vaho/feedback-loop";

const SEND_MS = 500;

/** Hasta que haya API (fase 5) el envío es de demo. La cola sí es de verdad. */
const feedbackQueue = createOfflineQueue<{ values: FeedbackValues; context?: string }>("comentarios", () => new Promise((resolve) => setTimeout(resolve, SEND_MS)));

/**
 * Lo que abre pantallas o pregunta algo a quien ya entró. Va junto a la navegación y dentro del cierre con
 * cara o huella: un aviso tocado con la app cerrada espera a que se abra.
 */
export function SignedInSystem() {
  const { justSignedIn } = useSession();
  useNotificationLinks();
  useProcessNotices();
  React.useEffect(() => {
    if (justSignedIn) void offerBiometrics();
  }, [justSignedIn]);
  return null;
}

/** Lo que la app engancha al teléfono una sola vez: los atajos del icono, lo que espera enviarse y las puertas para contar algo. */
export function SystemProvider({ children }: { children: React.ReactNode }) {
  const { status, access, tabs } = useSession();
  const pathname = usePathname();
  // Sin sesión, los atajos del icono se quitan: son de la persona, no del teléfono.
  useQuickActions(status === "authenticated" ? access.role : null);
  React.useEffect(() => feedbackQueue.start(), []);

  const sections = React.useMemo(() => tabs.filter((tab) => tab.id !== "mas" && tab.id !== "clipper").map((tab) => ({ value: tab.id, label: tr(tab.label) })), [tabs]);
  const current = Object.values(MOBILE_TABS).find((tab) => pathname.startsWith(`/${tab.id}`));
  return (
    <FeedbackProvider sections={sections} context={current && tr(current.label)} onSubmit={(values, context) => feedbackQueue.submit({ values, context })}>
      {children}
    </FeedbackProvider>
  );
}
