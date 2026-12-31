import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { isStruggling } from "./agendaLive";
import { calendarKeys } from "./queries";

/** Si alguna consulta de la agenda que está en pantalla no logra actualizarse. */
export function useAgendaOffline(): boolean {
  const cache = useQueryClient().getQueryCache();
  return React.useSyncExternalStore(
    React.useCallback((onChange) => cache.subscribe(onChange), [cache]),
    () => cache.findAll({ queryKey: calendarKeys.all, type: "active" }).some((query) => isStruggling(query.state))
  );
}
