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

/** Condición con ritmo: veces su ritmo desde la última visita. */
export const DUE_AT = 1;
export const LATE_AT = 1.3;
export const SLIPPING_AT = 2;
export const LOST_AT = 3;

/** Condición sin ritmo (una o dos visitas): días desde la última. */
export const LEARNING_LATE_DAYS = 45;
export const LEARNING_LOST_DAYS = 90;

/** Relación (BL-130): visitas pidiéndolo para ganársela; cambios pedidos que la terminan, en las últimas visitas. */
export const EARN_AFTER = 3;
export const SWITCHES_TO_LOSE = 2;
export const SWITCH_WINDOW = 5;

/** «Nuevo para el barbero»: ya vino a la barbería al menos estas veces y con él como mucho una. */
export const NEW_TO_BARBER_SHOP_VISITS = 2;
export const NEW_TO_BARBER_MAX_WITH = 1;
