/**
 * action-sheet: elegir una acción entre varias desde abajo. Imperativa (`useActionSheet().show`) porque
 * es efímera: no tiene URL ni contenido propio (ola A, decisión 2). Para una hoja con contenido, usa
 * una ruta con `sheetScreenOptions`.
 */
export interface ActionSheetOption {
  label: string;
  /** Rojo y, en iOS, separado: borrar, quitar, cancelar la cita. */
  destructive?: boolean;
  /** Se ve atenuada y no responde. Di por qué en `message`. */
  disabled?: boolean;
  /** La elegida, o una que está puesta: lleva el visto. */
  checked?: boolean;
  /** Abre otra hoja con sus opciones. */
  opens?: boolean;
  onPress: () => void;
}

export interface ActionSheetRequest {
  title?: string;
  message?: string;
  options: readonly ActionSheetOption[];
  /** El texto de la salida sin hacer nada. Por defecto «Cancelar». */
  cancelLabel?: string;
}

/** El texto de una opción donde el sistema solo pinta texto (iPhone): la marca y los puntos suspensivos van dentro. */
export const plainLabel = ({ label, checked, opens }: ActionSheetOption): string => (opens ? `${label}…` : checked ? `${label} ✓` : label);

export const DEFAULT_CANCEL_LABEL = "Cancelar";
