import type * as React from "react";

import type { IconName } from "@/icons/iconTypes";
import { createLiveSheet } from "~/vaho/overlays/liveSheet";

import type { AttentionTone } from "./attentionTone";

export interface AttentionCaseAction {
  label: string;
  icon?: IconName;
  onSelect: () => void;
}

export interface AttentionCase {
  id: string;
  /** Quién o qué: el cliente, el servicio, la cuenta. */
  title: string;
  description?: string;
  leading?: React.ReactNode;
  /** Un dato corto: una fecha, un monto, «hace 9 días». */
  meta?: string;
  /** Lo que se hace con el caso, sin salir de la lista. */
  action?: AttentionCaseAction;
  /** Abrir el caso donde vive: su ficha, su cuenta. */
  onView?: () => void;
  /** Más a fondo: su propia pantalla. */
  detail?: React.ReactNode;
}

export interface AttentionTopic {
  id: string;
  icon: IconName;
  label: string;
  /** Qué significa el tema y por qué importa. */
  hint: string;
  /** Cuántos casos tiene. Con 0 el tema no sale. */
  count: number;
  tone?: AttentionTone;
  cases?: readonly AttentionCase[];
  /** A dónde lleva un tema sin casos aquí. */
  onOpen?: () => void;
  /** Una acción para todo el tema, en el pie: «Ir a Seguimiento». */
  action?: AttentionCaseAction;
}

export interface AttentionEntry {
  label: string;
  topics: readonly AttentionTopic[];
}

export const { useSheetAt: useAttentionScreens, useEntry: useAttentionEntry } = createLiveSheet<AttentionEntry>("attention", "/atencion/[id]");
