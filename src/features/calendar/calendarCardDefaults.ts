/**
 * Qué cuenta cada tarjeta de la agenda. Como la densidad, es una preferencia
 * de la persona y no de la pantalla: la recepcionista que cobra quiere ver el
 * precio; el barbero, el servicio y si el cliente trae una nota. Vive fuera de
 * React y se guarda para sobrevivir a una recarga.
 *
 * Las alergias no se pueden apagar: avisan siempre con su icono de alerta.
 */
export interface CalendarCardPrefs {
  /** La etiqueta del tipo de cliente (Nuevo, Frecuente, VIP…). */
  clientType: boolean;
  service: boolean;
  price: boolean;
  time: boolean;
  /** La píldora de en qué va: en espera, en silla, cobrada… */
  status: boolean;
  /** El botón del siguiente paso: Check-in, Sentar, Cobrar. */
  nextStep: boolean;
  /** Icono si el cliente tiene notas en su ficha o la cita trae una. */
  notes: boolean;
  /** Icono si pidió a este barbero o si reservó sin elegir uno. */
  requested: boolean;
  /** Icono si está bloqueado o el equipo reportó su actitud. */
  conduct: boolean;
  /** Con qué pagó, en una cita cobrada. */
  payment: boolean;
  /** Las canceladas y las que no llegaron, atenuadas en su hora. No es de la tarjeta sino de la rejilla del día. */
  closed: boolean;
  /** Icono de reserva online o de llegada sin cita. */
  origin: boolean;
  /** Icono si la cita se repite. */
  repeat: boolean;
  /** Icono de primera visita. */
  firstVisit: boolean;
  /**
   * El estilo del color cuando las tarjetas se tiñen: pastel (suave, por defecto) o vivo
   * —más color, una barra a la izquierda y el texto en el mismo tono—.
   */
  vivid: boolean;
}

export type CalendarCardPref = keyof CalendarCardPrefs;

export const DEFAULT_CARD_PREFS: CalendarCardPrefs = {
  clientType: true,
  service: true,
  price: true,
  time: true,
  status: true,
  nextStep: true,
  notes: true,
  requested: true,
  conduct: true,
  payment: true,
  closed: true,
  origin: false,
  repeat: false,
  firstVisit: false,
  vivid: false,
};
