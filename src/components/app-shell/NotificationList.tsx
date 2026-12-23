import { cn } from "@/lib/utils";
import { LoadingRegion, SkeletonList } from "@/components/feedback/Skeletons";
import { useT } from "@/i18n";
import type { NotificationItem } from "./appShellData";
import { useShellConfig } from "./shellConfig";

/** Con avisos reales (con id) cuenta los no leídos; con los de demo, los dos primeros son «nuevos». */
const DEMO_UNREAD = 2;
const areReal = (items: readonly NotificationItem[]) => items.some((item) => item.id !== undefined);

/** Cuántos avisos faltan por leer: el punto de la campana y el del avatar en pantalla chica. */
export function useUnreadNotifications(): number {
  const { notifications } = useShellConfig();
  return areReal(notifications) ? notifications.filter((item) => item.unread).length : Math.min(DEMO_UNREAD, notifications.length);
}

export interface NotificationListProps {
  /** Entran escalonados al abrirse. */
  open: boolean;
  /** Se eligió uno: quien la abrió se cierra. */
  onDone: () => void;
  className?: string;
}

/** Los avisos con lo que se puede hacer en cada uno. La misma lista en la campana y en la hoja de la cuenta. */
export function NotificationList({ open, onDone, className }: NotificationListProps) {
  const t = useT();
  const { notifications, notificationsLoading = false, onMarkAllNotificationsRead } = useShellConfig();
  const unreadCount = useUnreadNotifications();
  const real = areReal(notifications);
  const isUnread = (item: NotificationItem, index: number) => (real ? item.unread === true : index < DEMO_UNREAD);

  return (
    <>
      <div className={cn("flex flex-col gap-0.5 overflow-y-auto p-2", className)}>
        {notificationsLoading && (
          <LoadingRegion className="px-3">
            <SkeletonList rows={3} avatar={false} />
          </LoadingRegion>
        )}
        {!notificationsLoading && notifications.length === 0 && <p className="px-3 py-6 text-center text-xs text-text-muted">{t("shell.notificationsEmpty")}</p>}
        {notifications.map((notification, index) => (
          <div
            key={notification.id ?? notification.title}
            className={cn("rounded-xl transition-colors hover:bg-background", "opacity-0 translate-y-2", open && "opacity-100 translate-y-0")}
            style={{
              transition: open
                ? `opacity 280ms cubic-bezier(0.16,1,0.3,1) ${index * 45}ms, transform 280ms cubic-bezier(0.16,1,0.3,1) ${index * 45}ms`
                : "none",
            }}
          >
          <button
            type="button"
            onClick={() => {
              notification.onSelect?.();
              if (notification.onSelect) onDone();
            }}
            className="w-full rounded-xl px-3 py-2.5 text-left"
          >
            <div className="flex items-start gap-2.5">
              {isUnread(notification, index) && (
                <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              )}
              <div className={cn("min-w-0 flex-1", !isUnread(notification, index) && "pl-[14px]")}>
                <div className={cn(
                  "text-[13px] text-text-primary",
                  isUnread(notification, index) ? "font-bold" : "font-semibold"
                )}>
                  {notification.title}
                </div>
                <div className="mt-0.5 text-xs leading-snug text-text-secondary">{notification.description}</div>
                <div className="mt-1 text-[11px] text-text-muted">{notification.date}</div>
              </div>
            </div>
          </button>
          {/* Lo que se hace sin abrir nada (llamar, reintentar): botones aparte, no dentro del aviso. */}
          {notification.actions && notification.actions.length > 0 && (
            <div className="flex flex-wrap gap-1.5 px-3 pb-2.5 pl-[26px]" data-testid="notification-actions">
              {notification.actions.map((action) => (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => {
                    action.onSelect();
                    onDone();
                  }}
                  className="rounded-md border border-border px-2 py-1 text-[11px] font-medium text-text-primary transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                  data-testid={`notification-action-${action.id}`}
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}
          </div>
        ))}
      </div>

      {/* Footer */}
      {onMarkAllNotificationsRead && unreadCount > 0 && (
        <div className="border-t border-border/60 px-4 py-2.5">
          <button type="button" onClick={onMarkAllNotificationsRead} className="tap-target text-[12px] font-semibold text-primary transition-colors hover:text-primary/80" data-testid="notifications-read-all">
            {t("shell.notificationsReadAll")}
          </button>
        </div>
      )}
    </>
  );
}
