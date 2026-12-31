import * as React from "react";
import { Bell } from "@/icons/glyphs/Bell";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useT } from "@/i18n";
import { COMPACT_ICON_BUTTON } from "./shellPanel";
import { NotificationList, useUnreadNotifications } from "./NotificationList";

/** La campana en pantalla chica, junto al chip de la cuenta: la misma lista que en ancho, en una hoja. */
export function CompactNotifications() {
  const t = useT();
  const [open, setOpen] = React.useState(false);
  const unread = useUnreadNotifications();
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          data-testid="shell-notifications"
          aria-label={t("shell.notifications")}
          aria-description={unread > 0 ? t("shell.notificationsUnread", { count: unread }) : undefined}
          className={COMPACT_ICON_BUTTON}
        >
          <Bell className="size-5" strokeWidth={2} />
          {unread > 0 && <span className="absolute right-1.5 top-1.5 size-2.5 rounded-full border-2 border-background bg-primary" />}
        </button>
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[85dvh] gap-0">
        <SheetHeader className="pr-14">
          <SheetTitle>{t("shell.notifications")}</SheetTitle>
          <SheetDescription className="sr-only">{t("shell.notificationsNew", { count: unread })}</SheetDescription>
        </SheetHeader>
        <div className="min-h-0 overflow-y-auto px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <NotificationList open onDone={() => setOpen(false)} className="p-0" />
        </div>
      </SheetContent>
    </Sheet>
  );
}
