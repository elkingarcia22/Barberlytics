import * as Sentry from "@sentry/react-native";

import { setCrashReporter, withoutPersonalData } from "./crashReport";

type SentryEvent = Parameters<NonNullable<Sentry.ReactNativeOptions["beforeSend"]>>[0];

/** Lo que sale del teléfono: el error, dónde pasó y qué equipo es. Nada de quién lo usa ni de lo que tenía en pantalla. */
export function cleanEvent(event: SentryEvent): SentryEvent {
  const { user: _user, request: _request, extra: _extra, breadcrumbs: _breadcrumbs, server_name: _serverName, ...rest } = event;
  // «iPhone de Camilo»: el nombre del equipo suele llevar el de su dueño.
  const { name: _name, ...device } = rest.contexts?.device ?? {};
  return {
    ...rest,
    message: rest.message && withoutPersonalData(rest.message),
    contexts: { ...rest.contexts, device },
    exception: rest.exception && {
      ...rest.exception,
      values: rest.exception.values?.map((item) => ({ ...item, value: item.value && withoutPersonalData(item.value) })),
    },
  };
}

/**
 * Conecta Sentry. Hace falta `EXPO_PUBLIC_SENTRY_DSN`, que se pone al compilar; sin ella, o mientras se desarrolla,
 * no se envía nada. En la web (la doc) no existe: `crashService.web.ts`.
 */
export function connectCrashService(dsn: string | undefined = process.env.EXPO_PUBLIC_SENTRY_DSN, isDev: boolean = __DEV__): void {
  if (!dsn?.trim() || isDev) return;
  Sentry.init({
    dsn: dsn.trim(),
    sendDefaultPii: false,
    // El rastro de lo que se hizo antes lleva direcciones con el id del cliente y textos de la consola.
    maxBreadcrumbs: 0,
    beforeSend: cleanEvent,
  });
  setCrashReporter(({ name, message, stack, source }) => {
    // Los que saltan fuera de una pantalla ya los recoge Sentry, y espera a enviarlos antes de que se cierre la app.
    if (source === "global") return;
    const error = new Error(message);
    error.name = name;
    error.stack = stack;
    Sentry.captureException(error, { tags: { source } });
  });
}
