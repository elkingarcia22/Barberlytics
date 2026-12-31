import { usePathname } from "expo-router";
import * as React from "react";

import { MOBILE_TABS } from "@/features/access/mobileTabs";
import { tr } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { useProcessNotices } from "~/vaho/app-shell";
import { offerBiometrics, useNotificationLinks, useQuickActions } from "~/vaho/device";
import { FeedbackProvider, type FeedbackProviderProps } from "~/vaho/feedback-loop";

import { canSendFeedback, feedbackOutbox, saveFeedback } from "./feedbackOutbox";

/** En la doc no se guarda nada: la pieza enseña cómo se despide. */
const pretendToSend: FeedbackProviderProps["onSubmit"] = () => Promise.resolve("sent");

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
  const { status, user, access, tabs } = useSession();
  const pathname = usePathname();
  // Sin sesión, los atajos del icono se quitan: son de la persona, no del teléfono.
  useQuickActions(status === "authenticated" ? access.role : null);
  const isDemo = status === "demo";
  const ownerId = status === "authenticated" ? user.id : null;
  React.useEffect(() => (ownerId ? feedbackOutbox(ownerId).start() : undefined), [ownerId]);

  const sections = React.useMemo(() => tabs.filter((tab) => tab.id !== "mas" && tab.id !== "clipper").map((tab) => ({ value: tab.id, label: tr(tab.label) })), [tabs]);
  const current = Object.values(MOBILE_TABS).find((tab) => pathname.startsWith(`/${tab.id}`));
  return (
    <FeedbackProvider sections={sections} context={current && tr(current.label)} canSend={isDemo || canSendFeedback} onSubmit={isDemo ? pretendToSend : (values, context) => saveFeedback(user.id, values, context)}>
      {children}
    </FeedbackProvider>
  );
}
