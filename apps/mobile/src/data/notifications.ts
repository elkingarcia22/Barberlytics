import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { notificationListSchema } from "@/features/notifications/notificationModel";
import { useSession } from "~/session/SessionProvider";

import { api } from "./api";
import { useBranchQuery } from "./branchQuery";

/** La bandeja de avisos, con el contrato de la web (`docs/API_CONTRACT.md`, «Avisos»): cada rol ve los suyos. */
const POLL_MS = 60_000;

export function useNotifications() {
  const { status, scopeKey, branch, access } = useSession();
  const branchId = branch?.id ?? "";
  const memberId = access.isBarber ? (access.member?.id ?? null) : null;
  return useBranchQuery(
    useQuery({
      queryKey: ["notifications", scopeKey, branchId],
      enabled: status === "authenticated" && Boolean(branch),
      refetchInterval: POLL_MS,
      queryFn: ({ signal }) => api.get("/notifications", { query: { branchId, role: access.role, memberId }, schema: notificationListSchema, signal }),
    }),
  );
}

/** Cuántos faltan por leer: el punto de la campana. */
export const useUnreadNotifications = (): number => useNotifications().data?.unread ?? 0;

function useNotificationAction<T, R>(mutationFn: (value: T) => Promise<R>) {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["notifications"] }) });
}

export const useMarkNotificationsRead = () => useNotificationAction((ids: readonly string[]) => api.post<void>("/notifications/read", { ids }));
/** Un mensaje que falló vuelve a la cola para salir ya. */
export const useRetryMessage = () => useNotificationAction((id: string) => api.post<unknown>(`/messages/${id}/retry`));
/** «No fui yo»: cierra las demás sesiones de la cuenta. */
export const useRevokeOtherSessions = () => useNotificationAction((_: void) => api.post<{ closed: number }>("/auth/sessions/revoke-others"));
