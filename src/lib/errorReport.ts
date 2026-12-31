/**
 * Lo que soporte necesita para encontrar el problema. Sin parámetros en la dirección: podrían llevar datos de un
 * cliente.
 */
export function errorReport(error: unknown, now = new Date()): string {
  const detail = error instanceof Error ? `${error.name}: ${error.message}` : error === undefined ? "404" : String(error);
  return [detail, window.location.origin + window.location.pathname, now.toISOString(), navigator.userAgent].join("\n");
}
