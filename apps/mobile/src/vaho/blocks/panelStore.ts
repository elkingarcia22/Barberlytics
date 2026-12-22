import type * as React from "react";

import type { MobileTabItem } from "~/vaho/navigation";
import { createLiveSheet } from "~/vaho/overlays/liveSheet";
import type { PanelCardTone } from "~/vaho/panel";

/** Una página dentro del modal: entra en su pila con «Atrás» y el gesto. La abre quien la pone. */
export interface PanelPage {
  title: string;
  onBack: () => void;
  content: React.ReactNode;
  footer?: React.ReactNode;
}

export interface SettingsDrawerProps {
  title: string;
  description?: string;
  tabs?: readonly MobileTabItem[];
  tab?: string;
  onTabChange?: (id: string) => void;
  /** La página de una regla. `null` cuando no hay ninguna abierta. */
  page?: PanelPage | null;
  /** Hay cambios sin guardar: cerrar pregunta antes. */
  dirty: boolean;
  valid?: boolean;
  pending?: boolean;
  onSave: () => void;
  /** Vuelve a lo guardado. Se llama al confirmar «Descartar». */
  onDiscard: () => void;
  labels?: { dirty?: string; clean?: string; save?: string };
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  children?: React.ReactNode;
}

export interface TaskHead {
  /** En qué va: «Por cobrar». */
  eyebrow: string;
  title: string;
  lead?: string;
  aside?: React.ReactNode;
}

export interface TaskAction {
  /** Con su dato: «Cobrar $ 45.000». Si falta algo, dice qué. */
  label: string;
  onPress: () => void;
  disabled?: boolean;
  pending?: boolean;
  pendingLabel?: string;
}

export interface TaskPanelProps {
  title: string;
  head: TaskHead;
  tone?: PanelCardTone;
  /** El total, encima del botón. */
  summary?: { label: string; value: string } | null;
  action?: TaskAction | null;
  page?: PanelPage | null;
  /** Hay datos puestos: cancelar pregunta antes. */
  dirty?: boolean;
  /** Se confirmó salir sin terminar. */
  onDiscard?: () => void;
  loading?: boolean;
  children?: React.ReactNode;
}

export type PanelEntry = ({ kind: "settings" } & SettingsDrawerProps) | ({ kind: "task" } & TaskPanelProps);

const { useSheet, useEntry } = createLiveSheet<PanelEntry>("panel", "/panel/[id]");

export const usePanelEntry = useEntry;

/**
 * useSettingsDrawer: los ajustes de un módulo en un modal con su pila (ola G). La pantalla guarda el
 * borrador, que sigue vivo con el modal abierto, y recibe la función que lo abre.
 */
export function useSettingsDrawer(props: SettingsDrawerProps): () => void {
  return useSheet({ kind: "settings", ...props });
}

/** useTaskPanel: una tarea con principio y fin (cobrar, cerrar la caja) en un modal, con un solo botón final. */
export function useTaskPanel(props: TaskPanelProps): () => void {
  return useSheet({ kind: "task", ...props });
}
