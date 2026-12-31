import { router } from "expo-router";
import * as React from "react";

import { callCustomer } from "~/customers/contactCustomer";
import { FollowUpScopeContext, type CaseScope } from "~/data/followUps";

/** Un caso y sus hojas son los mismos en Seguimiento y en Momentos: `ambito` en la ruta dice de cuál, y sin él es Seguimiento. */
const MOMENTS = "momentos";
export const scopeFrom = (ambito: string | undefined): CaseScope => (ambito === MOMENTS ? "moments" : "recovery");

/** `withAnchor`: al llegar desde otra pestaña, «Atrás» lleva a «Más». */
export const openFollowUps = (): void => router.navigate("/mas/seguimiento", { withAnchor: true });

/** A dónde se va desde la lista o desde un caso, sin salirse de su ámbito. */
export const followUpRoutes = (scope: CaseScope) => {
  const ambito = scope === "moments" ? { ambito: MOMENTS } : {};
  /** Anotar cómo fue la llamada o qué contestó al mensaje. */
  const logContact = (clientId: string, channel: "call" | "whatsapp"): void => router.push({ pathname: "/seguimiento/[id]/respuesta", params: { id: clientId, canal: channel, ...ambito } });
  return {
    logContact,
    openCase: (clientId: string): void => router.push({ pathname: "/mas/seguimiento/[id]", params: { id: clientId, ...ambito } }),
    /** Leer y mandar los mensajes: todos los que esperan o el de un cliente. */
    reviewMessages: (clientId?: string): void => router.push({ pathname: "/seguimiento/mensajes", params: { ...(clientId ? { cliente: clientId } : {}), ...ambito } }),
    /** Llamar marca y deja abierta la hoja de anotar: al colgar, lo que falta es decir cómo fue. */
    callAndLog: (clientId: string, phone: string): void => {
      callCustomer(phone);
      logContact(clientId, "call");
    },
  };
};

export const useFollowUpRoutes = () => followUpRoutes(React.useContext(FollowUpScopeContext));
