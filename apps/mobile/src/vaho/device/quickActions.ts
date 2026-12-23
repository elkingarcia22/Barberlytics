import type * as QuickActionsPackage from "expo-quick-actions";
import { router, type Href } from "expo-router";
import * as React from "react";
import { Platform } from "react-native";

import type { Access } from "@/features/access/access";

import { tolerant } from "./tolerant";

/**
 * quick-actions (ola I, solo móvil): lo que sale al mantener pulsado el icono de la app. Cuatro como
 * máximo y según el rol. Se ponen al entrar y se quitan al salir: son de la persona, no del teléfono.
 */
const load = tolerant<typeof QuickActionsPackage>(() => require("expo-quick-actions"));

export interface QuickAction {
  id: string;
  title: string;
  href: string;
  /** Símbolo del sistema en iOS. Android usa el icono de la app. */
  symbol: string;
}

export const MAX_QUICK_ACTIONS = 4;

const FRONT: readonly QuickAction[] = [
  { id: "nueva-cita", title: "Nueva cita", href: "/agenda?accion=nueva", symbol: "calendar.badge.plus" },
  { id: "cobrar", title: "Cobrar", href: "/caja?accion=cobrar", symbol: "creditcard" },
  { id: "buscar-cliente", title: "Buscar cliente", href: "/buscar", symbol: "magnifyingglass" },
  { id: "agenda", title: "Agenda", href: "/agenda", symbol: "calendar" },
];

const BARBER: readonly QuickAction[] = [
  { id: "mi-agenda", title: "Mi agenda", href: "/agenda", symbol: "calendar" },
  { id: "bloquear", title: "Bloquear horario", href: "/agenda?accion=bloquear", symbol: "clock.badge.xmark" },
  { id: "mi-pago", title: "Mi pago", href: "/pago", symbol: "banknote" },
];

/** Solo recepción tiene la Caja de pestaña; al dueño y a administración les queda dentro de «Más». */
const CASH_IN_MORE: readonly Access["role"][] = ["owner", "admin"];

export function quickActionsFor(role: Access["role"]): readonly QuickAction[] {
  if (CASH_IN_MORE.includes(role)) return FRONT.map((action) => (action.id === "cobrar" ? { ...action, href: `/mas${action.href}` } : action));
  return (role === "barbero-comision" || role === "barbero-renta" ? BARBER : FRONT).slice(0, MAX_QUICK_ACTIONS);
}

let initialHandled = false;

/** Con la sesión abierta, los atajos del rol; con `null` (sin sesión), ninguno. */
export function useQuickActions(role: Access["role"] | null): void {
  React.useEffect(() => {
    const module = Platform.OS === "web" ? null : load();
    if (!module) return;
    const actions = role ? quickActionsFor(role) : [];
    const items = actions.map(({ id, title, symbol }) => ({ id, title, icon: Platform.OS === "ios" ? (`symbol:${symbol}` as QuickActionsPackage.Action["icon"]) : undefined }));
    module.setItems(items).catch(() => undefined);
    // La ruta sale de la lista, no del atajo: uno viejo guardado en el teléfono no lleva a cualquier parte.
    const open = (id: string | undefined) => {
      const action = actions.find((item) => item.id === id);
      if (action) router.push(action.href as Href);
    };
    // Abierta desde un atajo con la app cerrada: se atiende una vez, no en cada cambio de rol.
    if (role && !initialHandled) {
      initialHandled = true;
      open(module.initial?.id);
    }
    const subscription = module.addListener((action) => open(action.id));
    return () => subscription.remove();
  }, [role]);
}
