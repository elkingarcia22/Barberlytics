import * as React from "react";
import type { NoteKind } from "@/features/calendar/types";
import type { ProfileTab } from "./profileTabs";

/** Lo que recibe una sección al saltar a ella: la que tiene pestañas abre la suya (ver `LoyaltyActivity`). */
export const SECTION_JUMP_EVENT = "ficha:jump";

/**
 * Las secciones a las que se puede saltar dentro de una pestaña de la ficha: un dato del Resumen lleva a su sitio exacto
 * («Ver historial» de la actitud baja hasta el historial del Perfil), no solo a la pestaña.
 */
export const PROFILE_SECTIONS = {
  data: "ficha-datos",
  origin: "ficha-origen",
  likes: "ficha-gustos",
  tags: "ficha-etiquetas",
  consents: "ficha-permisos",
  privacy: "ficha-privacidad",
  notes: "ficha-notas",
  conduct: "ficha-actitud",
  rhythm: "ficha-ritmo",
  wallet: "ficha-a-su-favor",
  referrals: "ficha-referidos",
  messages: "ficha-mensajes",
  history: "ficha-historial",
  satisfaction: "ficha-satisfaccion",
} as const;
export type ProfileSection = (typeof PROFILE_SECTIONS)[keyof typeof PROFILE_SECTIONS];

/**
 * Lo que se puede hacer desde cualquier parte de la ficha, para que cada dato lleve a lo suyo: ir a otra pestaña (y a una
 * sección), anotar, reportar su actitud, editar sus datos, anotar una fórmula o crearle una cita. Las que no se pueden por
 * permiso vienen en `undefined` y su botón no se pinta.
 */
/**
 * Abrir Visitas en una vista concreta: una sub-pestaña de su historial, solo unos estados o el detalle de una visita.
 * Visitas arranca así (se vuelve a montar con cada pedido) y en todo su tiempo, para que lo pedido siempre esté.
 */
export interface VisitsIntent {
  subTab?: "citas" | "barberos" | "servicios" | "productos" | "pagos";
  statuses?: readonly ("completed" | "cancelled" | "noShow" | "booked")[];
  openId?: string;
}

export interface ProfileActions {
  openTab: (tab: ProfileTab, section?: ProfileSection) => void;
  /** Visitas en una vista concreta, con el historial a la vista. */
  openVisits: (intent: VisitsIntent) => void;
  addNote: (kind?: NoteKind) => void;
  reportConduct?: () => void;
  edit?: () => void;
  addFormula: () => void;
  book?: () => void;
  write?: () => void;
}

const NOOP: ProfileActions = { openTab: () => undefined, openVisits: () => undefined, addNote: () => undefined, addFormula: () => undefined };

export const ProfileActionsContext = React.createContext<ProfileActions>(NOOP);

export const useProfileActions = (): ProfileActions => React.useContext(ProfileActionsContext);
