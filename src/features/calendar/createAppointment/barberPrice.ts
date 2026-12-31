import { servicesPrice } from "../calendarModel";
import type { Barber, Service } from "../types";

/** Lo que cobra un barbero por lo elegido: su precio en Equipo o, sin él, el de la carta. */
export function barberPrice(barber: Barber | undefined, services: readonly Service[]): number {
  if (!barber?.prices) return servicesPrice(services);
  return services.reduce((sum, service) => sum + (barber.prices?.[service.id] ?? service.price), 0);
}
