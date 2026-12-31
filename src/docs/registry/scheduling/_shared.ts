import type { ScheduleEvent, ScheduleResource } from "@/components/scheduling";

/**
 * Los datos de la doc de agenda salen de una fecha fija (viernes 25 de
 * septiembre de 2026): con `new Date()` el preview cambiaría cada día y los
 * ejemplos dejarían de coincidir con el código que muestran.
 */
export const YEAR = 2026;
export const SEPTEMBER = 8;
export const at = (day: number, hour = 0, minute = 0) => new Date(YEAR, SEPTEMBER, day, hour, minute);
export const DAY = at(25);
export const NOW = at(25, 11, 20);

export const RESOURCES: readonly ScheduleResource[] = [
  { id: "andres", name: "Andrés Beltrán", subtitle: "09:00–19:00 · 4 citas", workingHours: [{ start: "09:00", end: "19:00" }] },
  { id: "nicolas", name: "Nicolás Duarte", subtitle: "10:00–20:00 · 3 citas", workingHours: [{ start: "10:00", end: "20:00" }] },
  { id: "valeria", name: "Valeria Marín", subtitle: "08:00–16:00 · 2 citas", workingHours: [{ start: "08:00", end: "13:00" }, { start: "14:00", end: "16:00" }] },
  { id: "tomas", name: "Tomás Peña", subtitle: "No trabaja", workingHours: [] },
];

const noop = () => undefined;

export const EVENTS: readonly ScheduleEvent[] = [
  { id: "e1", resourceId: "andres", start: at(25, 9), end: at(25, 9, 30), title: "Marcela Gómez", subtitle: "Corte clásico · $35.000", tone: "positive", badge: { label: "VIP", tone: "warning" }, locked: true, status: { label: "Cobrada", tone: "positive" } },
  { id: "e2", resourceId: "andres", start: at(25, 10), end: at(25, 11), title: "Santiago Rojas", subtitle: "Corte + barba · $60.000", detail: "Sin cita previa", tone: "warning", badge: { label: "Frecuente", tone: "positive" }, action: { label: "Cobrar", onClick: noop }, status: { label: "Por cobrar", tone: "warning" } },
  { id: "e3", resourceId: "andres", start: at(25, 11, 30), end: at(25, 12, 15), title: "Mariana López", subtitle: "Fade · $45.000", tone: "primary", badge: { label: "Nuevo", tone: "info" }, action: { label: "Ingresar", onClick: noop }, warning: "Cliente nuevo: primera visita", flexible: true, status: { label: "Agendada", tone: "neutral" } },
  { id: "e4", resourceId: "andres", start: at(25, 13), end: at(25, 14), title: "Almuerzo", kind: "block", locked: true },
  { id: "e5", resourceId: "nicolas", start: at(25, 10, 30), end: at(25, 11, 30), title: "Juan Pérez", subtitle: "Ritual premium · $95.000", tone: "info", badge: { label: "VIP", tone: "warning" }, action: { label: "Sentar", onClick: noop }, status: { label: "Ya ingresó", tone: "info" } },
  { id: "e6", resourceId: "nicolas", start: at(25, 11), end: at(25, 11, 30), title: "Camila Torres", subtitle: "Diseño de cejas · $12.000", tone: "primary", action: { label: "Ingresar", onClick: noop }, flexible: true, status: { label: "12 min tarde", tone: "negative" } },
  { id: "e7", resourceId: "valeria", start: at(25, 9), end: at(25, 9, 45), title: "Emilio Castro", subtitle: "Afeitado clásico · $40.000", tone: "positive", badge: { label: "Retenido", tone: "primary" }, locked: true, status: { label: "Cobrada", tone: "positive" } },
  { id: "e8", resourceId: "valeria", start: at(25, 14, 30), end: at(25, 15, 30), title: "Diego Vargas", subtitle: "Corte + barba · $60.000", tone: "primary", action: { label: "Ingresar", onClick: noop }, warning: "Pidió a Andrés", status: { label: "Agendada", tone: "neutral" }, markers: [{ id: "repeat", icon: "repeat", label: "Cita que se repite" }] },
  { id: "e9", resourceId: "valeria", start: at(25, 10), end: at(25, 10, 30), title: "Sara Muñoz", subtitle: "Corte niño · $25.000", tone: "neutral", muted: true, locked: true },
];

/** Propuestas que la agenda pinta encima: un hueco sugerido y a dónde iría una cita si se reacomoda. */
export const PROPOSALS: readonly ScheduleEvent[] = [
  { id: "p1", resourceId: "nicolas", start: at(25, 12), end: at(25, 12, 45), title: "Hueco para Mariana", note: "Sin dejar hueco entre citas", badge: { label: "Sugerido", tone: "primary" }, ghost: true },
  { id: "p2", resourceId: "andres", start: at(25, 11, 45), end: at(25, 12, 30), title: "Mariana López", note: "Movida 15 min porque la anterior se alargó", badge: { label: "Propuesta", tone: "primary" }, ghost: true },
];

/** Un recurso con aviso: una cancelación dejó un hueco y hay quien lo tomaría. */
export const RESOURCES_WITH_ALERT: readonly ScheduleResource[] = RESOURCES.map((resource) =>
  resource.id === "nicolas" ? { ...resource, alert: { label: "Hueco 12:00 · 2 en espera", tone: "warning", onClick: noop } } : resource
);

/** Una visita de varios servicios (corte, barba y cejas seguidos con Andrés) y la hija de la clienta a la vez con Nicolás. */
/** Una sola cita con dos servicios, al lado de dos citas aparte del mismo cliente: los dos casos juntos. */
export const SEGMENTED_EVENTS: readonly ScheduleEvent[] = [
  {
    id: "s1",
    resourceId: "andres",
    start: at(25, 10),
    end: at(25, 11),
    title: "Mariana Rodríguez",
    tone: "primary",
    segments: [
      { id: "corte", label: "Corte clásico · 30 min", minutes: 30, color: 1 },
      { id: "barba", label: "Arreglo de barba · 30 min", minutes: 30, color: 2 },
    ],
    meta: "$65.000",
    action: { label: "Ingresar", onClick: noop },
  },
  { id: "s2", resourceId: "nicolas", start: at(25, 10), end: at(25, 10, 45), title: "Carolina Rincón", subtitle: "Fade · $45.000", tone: "primary", status: { label: "Agendada", tone: "neutral" }, group: { id: "carolina", index: 1, size: 2, color: 3 } },
  { id: "s3", resourceId: "nicolas", start: at(25, 10, 45), end: at(25, 11, 15), title: "Carolina Rincón", subtitle: "Barba · $25.000", tone: "primary", group: { id: "carolina", index: 2, size: 2, color: 3 } },
];

export const GROUPED_EVENTS: readonly ScheduleEvent[] = [
  { id: "g1", resourceId: "andres", start: at(25, 10), end: at(25, 10, 45), title: "Carolina Rincón", subtitle: "Corte clásico · $35.000", tone: "primary", action: { label: "Ingresar", onClick: noop }, status: { label: "Agendada", tone: "neutral" }, group: { id: "carolina", index: 1, size: 3, color: 1, highlight: true } },
  { id: "g2", resourceId: "andres", start: at(25, 10, 45), end: at(25, 11, 15), title: "Carolina Rincón", subtitle: "Barba · $25.000", tone: "primary", group: { id: "carolina", index: 2, size: 3, color: 1, highlight: true } },
  { id: "g3", resourceId: "nicolas", start: at(25, 10, 30), end: at(25, 11, 15), title: "Martina Rincón (hija)", subtitle: "Corte niña · $25.000", tone: "primary", status: { label: "Agendada", tone: "neutral" }, group: { id: "carolina", index: 3, size: 3, color: 1, highlight: true } },
  { id: "g4", resourceId: "nicolas", start: at(25, 11, 30), end: at(25, 12), title: "Pedro Gil", subtitle: "Corte clásico · $35.000", tone: "primary", group: { id: "pedro", index: 1, size: 2, color: 2, highlight: true } },
  { id: "g5", resourceId: "andres", start: at(25, 11, 30), end: at(25, 12), title: "Pedro Gil", subtitle: "Barba · $25.000", tone: "primary", group: { id: "pedro", index: 2, size: 2, color: 2, highlight: true } },
];
