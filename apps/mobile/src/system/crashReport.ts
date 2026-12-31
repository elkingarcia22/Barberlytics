/**
 * Los errores que nadie esperaba. Aquí llegan los de una pantalla (`ErrorScreen`) y los que saltan fuera de
 * React; de aquí salen al servicio que se conecte con `setCrashReporter`. Sin servicio, solo se ven en desarrollo.
 */
export interface CrashReport {
  name: string;
  /** Sin correos ni cifras largas: un error puede llevar dentro el celular de un cliente. */
  message: string;
  stack: string;
  /** `screen`: una pantalla no se pudo pintar. `global`: saltó fuera de una pantalla. */
  source: "screen" | "global";
  /** La app se cierra después de esto. */
  fatal: boolean;
}

export type CrashReporter = (report: CrashReport) => void;

let reporter: CrashReporter | null = null;

/** Conecta el servicio de reporte. Lo hace `crashService.ts` al arrancar. */
export function setCrashReporter(next: CrashReporter | null): void {
  reporter = next;
}

const EMAIL = /[^\s@"'<>]+@[^\s@"'<>]+\.[^\s@"'<>,;:)]+/g;
/** Un celular, un documento, un monto: seis cifras o más, con o sin separadores. */
const LONG_NUMBER = /\+?\d(?:[\s.-]?\d){5,}/g;

export const withoutPersonalData = (text: string): string => text.replace(EMAIL, "[correo]").replace(LONG_NUMBER, "[número]");

export function reportCrash(error: unknown, { source, fatal = false }: Pick<CrashReport, "source"> & { fatal?: boolean }): void {
  const cause = error instanceof Error ? error : new Error(String(error));
  if (!reporter) {
    if (__DEV__) console.warn("Error sin servicio de reporte:", cause);
    return;
  }
  // El mensaje también abre el `stack`; las líneas del código no llevan datos y sus números hacen falta.
  const message = withoutPersonalData(cause.message);
  const stack = (cause.stack ?? "").replace(cause.message, message);
  try {
    reporter({ name: cause.name, message, stack, source, fatal });
  } catch {
    // Reportar un error no puede causar otro.
  }
}

/** Engancha los errores que saltan fuera de React. El manejador que ya había sigue trabajando después. */
export function installCrashReporting(): () => void {
  if (typeof ErrorUtils === "undefined") return () => undefined;
  const previous = ErrorUtils.getGlobalHandler();
  const handler = (error: unknown, isFatal?: boolean) => {
    reportCrash(error, { source: "global", fatal: isFatal ?? false });
    previous?.(error, isFatal);
  };
  ErrorUtils.setGlobalHandler(handler);
  return () => {
    if (ErrorUtils.getGlobalHandler() === handler) ErrorUtils.setGlobalHandler(previous);
  };
}
