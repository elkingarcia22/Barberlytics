import * as React from "react";
import type { NoteKind } from "@/features/calendar/types";
import type { ProfileTab } from "./profileTabs";

/**
 * Las secciones a las que se puede saltar dentro de una pestaña de la ficha: un dato del Resumen lleva a su sitio exacto
 * («Ver historial» de la actitud baja hasta el historial del Perfil), no solo a la pestaña.
 */
export const PROFILE_SECTIONS = {
  data: "ficha-datos",
  origin: "ficha-origen",
  likes: "ficha-gustos",
  tags: "ficha-etiquetas",
  notes: "ficha-notas",
  conduct: "ficha-actitud",
} as const;
export type ProfileSection = (typeof PROFILE_SECTIONS)[keyof typeof PROFILE_SECTIONS];

/**
 * Lo que se puede hacer desde cualquier parte de la ficha, para que cada dato lleve a lo suyo: ir a otra pestaña (y a una
 * sección), anotar, reportar su actitud, editar sus datos, anotar una fórmula o crearle una cita. Las que no se pueden por
 * permiso vienen en `undefined` y su botón no se pinta.
 */
export interface ProfileActions {
  openTab: (tab: ProfileTab, section?: ProfileSection) => void;
  addNote: (kind?: NoteKind) => void;
  reportConduct?: () => void;
  edit?: () => void;
  addFormula: () => void;
  book?: () => void;
  write?: () => void;
}

const NOOP: ProfileActions = { openTab: () => undefined, addNote: () => undefined, addFormula: () => undefined };

export const ProfileActionsContext = React.createContext<ProfileActions>(NOOP);

export const useProfileActions = (): ProfileActions => React.useContext(ProfileActionsContext);
