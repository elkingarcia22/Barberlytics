import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { TEAM_ROLE_KEYS } from "@/features/team/types";
import { failedMessageOf, notificationListSchema, notificationText, type AppNotification, type NotificationTextDeps } from "@/features/notifications/notificationModel";

export type { AppNotification } from "@/features/notifications/notificationModel";

/**
 * Los avisos de la campana: salen de lo que pasó en la sucursal (docs/API_CONTRACT.md, «Avisos») y
 * cada rol ve los suyos. Se piden cada minuto mientras hay sesión.
 */

/** Reintentar un mensaje que falló: vuelve a la cola para salir ya. */
export function useRetryMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post<unknown>(`/messages/${id}/retry`),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

const POLL_MS = 60_000;

export function useNotifications(query: { branchId: string; role: string; memberId: string | null; enabled: boolean; inBackground?: boolean }) {
  return useQuery({
    queryKey: ["notifications", query.branchId, query.role, query.memberId],
    queryFn: ({ signal }) => api.get("/notifications", { query: { branchId: query.branchId, role: query.role, memberId: query.memberId }, schema: notificationListSchema, signal }),
    enabled: query.enabled,
    refetchInterval: POLL_MS,
    // Con los avisos del navegador encendidos se miran también con la pestaña oculta: si no, no habría qué avisar.
    refetchIntervalInBackground: query.inBackground,
  });
}

export function useMarkNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ids: readonly string[]) => api.post<void>("/notifications/read", { ids }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

export interface ShellNotificationDeps extends NotificationTextDeps {
  navigate: (href: string) => void;
  markRead: (ids: readonly string[]) => void;
  /** Reintentar un mensaje que falló; sin él, el aviso no ofrece «Reintentar». */
  retryMessage?: (id: string) => void;
  /** «No fui yo» en el aviso de dispositivo nuevo: cerrar las demás sesiones de la cuenta. */
  revokeOtherSessions?: () => void;
}

/** Lo que se puede hacer desde el aviso sin abrir nada: a un WhatsApp que falló, llamar al cliente o reintentar. */
function actionsOf(item: AppNotification, deps: ShellNotificationDeps): { id: string; label: string; onSelect: () => void }[] | undefined {
  if (item.kind === "newDevice") {
    if (!deps.revokeOtherSessions) return undefined;
    return [{ id: "revoke", label: deps.t("notifications.action.notMe"), onSelect: () => { if (!item.read) deps.markRead([item.id]); deps.revokeOtherSessions?.(); } }];
  }
  const failed = failedMessageOf(item);
  if (!failed) return undefined;
  const { phone, messageId } = failed;
  const done = () => {
    if (!item.read) deps.markRead([item.id]);
  };
  return [
    ...(phone ? [{ id: "call", label: deps.t("notifications.action.call"), onSelect: () => { done(); window.location.href = `tel:${phone}`; } }] : []),
    ...(messageId && deps.retryMessage ? [{ id: "retry", label: deps.t("notifications.action.retry"), onSelect: () => { done(); deps.retryMessage?.(messageId); } }] : []),
  ];
}

/** Con varios perfiles, el aviso dice para cuál es: «30 dic, 10:20 · Barbero a comisión». */
function withProfile(text: ReturnType<typeof notificationText>, item: AppNotification, deps: ShellNotificationDeps): ReturnType<typeof notificationText> {
  return item.profile ? { ...text, date: `${text.date} · ${deps.t(TEAM_ROLE_KEYS[item.profile])}` } : text;
}

/** Los avisos como los pinta la campana: el texto en el idioma de quien lee y, al tocarlo, leído y abierto. */
export function toShellNotifications(items: readonly AppNotification[], deps: ShellNotificationDeps) {
  return items.map((item) => {
    return {
      id: item.id,
      ...withProfile(notificationText(item, deps), item, deps),
      unread: !item.read,
      tone: item.tone,
      onSelect: () => {
        if (!item.read) deps.markRead([item.id]);
        // Un aviso de seguridad no lleva a ninguna pantalla: se lee aquí.
        if (item.href) deps.navigate(item.href);
      },
      actions: actionsOf(item, deps),
    };
  });
}
