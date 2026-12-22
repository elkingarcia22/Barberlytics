/** Lo que pide el selector del sistema; cada plataforma tiene su archivo (`SystemPicker`, `SystemCalendar`). */
export interface SystemPickerProps {
  value: Date | null;
  /** Lo que sale al abrir sin valor. */
  initial: Date;
  min?: Date;
  max?: Date;
  onPick: (date: Date) => void;
  /** El nombre para el lector: «Fecha del bloqueo». */
  label: string;
  /** El valor escrito: «9 dic». */
  valueText?: string;
  /** El valor dicho: «miércoles, 9 de diciembre». */
  valueSpoken?: string;
  hint?: string;
  invalid: boolean;
  disabled: boolean;
}

export interface SystemCalendarProps {
  value: Date;
  min?: Date;
  max?: Date;
  onPick: (date: Date) => void;
  onClose: () => void;
}
