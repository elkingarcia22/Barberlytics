/**
 * action-sheet: elegir una acción entre varias desde abajo. Imperativa (`useActionSheet().show`) porque
 * es efímera: no tiene URL ni contenido propio (ola A, decisión 2). Para una hoja con contenido, usa
 * una ruta con `sheetScreenOptions`.
 */
export interface ActionSheetOption {
  label: string;
  /** Rojo y, en iOS, separado: borrar, quitar, cancelar la cita. */
  destructive?: boolean;
  disabled?: boolean;
  onPress: () => void;
}

export interface ActionSheetRequest {
  title?: string;
  message?: string;
  options: readonly ActionSheetOption[];
  /** El texto de la salida sin hacer nada. Por defecto «Cancelar». */
  cancelLabel?: string;
}

export const DEFAULT_CANCEL_LABEL = "Cancelar";
