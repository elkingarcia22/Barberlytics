/**
 * Los números del motor, en un solo sitio (docs/CLIENTES_REDISENO.md §7): cambiar uno no toca pantallas.
 * Son la opción por defecto del rediseño; varios siguen abiertos con Gilbert.
 */

/** Etapa por visitas completadas (BL-131). */
export const STAGE_RETAINED_AT = 2;
export const STAGE_REPEAT_AT = 3;
export const STAGE_VIP_AT = 6;

/** El ritmo se conoce desde la tercera visita y sale de los últimos ocho intervalos. */
export const RHYTHM_MIN_VISITS = 3;
export const RHYTHM_GAPS = 8;
/** Un intervalo de más del doble de la mediana es una ausencia, no su ritmo. */
export const RHYTHM_TRIM_FACTOR = 2;

/**
 * Condición con ritmo. «Le toca» y «Tarde» van por veces su ritmo; de ahí en adelante, por días (reunión con Gilbert
 * del 2026-12-01): con un ritmo de 10 semanas, perderlo a 3 veces su ritmo eran 30 semanas. Nadie pasa de 90 días sin
 * venir sin quedar como perdido.
 */
export const DUE_AT = 1;
export const LATE_AT = 1.3;
/** Días después de «Tarde» en que se está yendo y en que se da por perdido. */
export const SLIPPING_AFTER_LATE_DAYS = 14;
export const LOST_AFTER_LATE_DAYS = 30;
/** Tope: a estos días sin venir, perdido pase lo que pase. */
export const LOST_CAP_DAYS = 90;

/** Condición sin ritmo (una o dos visitas): días desde la última. */
export const LEARNING_LATE_DAYS = 45;
export const LEARNING_LOST_DAYS = 90;

/** Los umbrales de la escalada, juntos: así podrán venir de Configuración (por barbería) sin tocar el motor. */
export interface EscalationRules {
  lateFactor: number;
  slippingAfterLateDays: number;
  lostAfterLateDays: number;
  lostCapDays: number;
  learningLateDays: number;
  learningLostDays: number;
}

export const DEFAULT_ESCALATION: EscalationRules = {
  lateFactor: LATE_AT,
  slippingAfterLateDays: SLIPPING_AFTER_LATE_DAYS,
  lostAfterLateDays: LOST_AFTER_LATE_DAYS,
  lostCapDays: LOST_CAP_DAYS,
  learningLateDays: LEARNING_LATE_DAYS,
  learningLostDays: LEARNING_LOST_DAYS,
};

/** Relación (BL-130): visitas pidiéndolo para ganársela; cambios pedidos que la terminan, en las últimas visitas. */
export const EARN_AFTER = 3;
export const SWITCHES_TO_LOSE = 2;
export const SWITCH_WINDOW = 5;

/** «Nuevo para el barbero»: ya vino a la barbería al menos estas veces y con él como mucho una. */
export const NEW_TO_BARBER_SHOP_VISITS = 2;
export const NEW_TO_BARBER_MAX_WITH = 1;
