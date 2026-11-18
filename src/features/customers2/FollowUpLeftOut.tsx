import * as React from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { Button } from "@/components/ui/button";
import { InfoCard } from "@/features/team/teamShared";
import { REASON_KEYS } from "./bookModel";
import { LEFT_OUT_KEYS } from "./followUpModel";
import type { LeftOutItem } from "./followUpTypes";
import { usePauseFollowUp } from "./queries";

const DATE: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };

/**
 * Los que pasaron su ventana pero hoy no se les escribe, con el porqué: ya tienen cita, se pausaron, se les
 * escribió hace poco o están bloqueados. Plegado: es para revisar, no para trabajar.
 */
export function FollowUpLeftOut({ leftOut }: { leftOut: readonly LeftOutItem[] }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const pause = usePauseFollowUp();
  const [open, setOpen] = React.useState(false);
  if (leftOut.length === 0) return null;
  const detailOf = (item: LeftOutItem) => t(LEFT_OUT_KEYS[item.reason], { date: item.until ? formatDate(new Date(item.until), DATE) : "" });
  return (
    <InfoCard
      title={t("book.fu.left.title")}
      description={t("book.fu.left.hint")}
      actions={
        <Button size="sm" variant="ghost" onClick={() => setOpen((value) => !value)} aria-expanded={open} data-testid="follow-up-left-toggle">
          {open ? t("book.fu.left.hide") : t("book.fu.left.show", { count: leftOut.length })}
        </Button>
      }
    >
      {open && (
        <ListItemGroup data-testid="follow-up-left-out">
          {leftOut.map((item) => (
            <ListItem
              key={item.clientId}
              title={
                <Link to={`/clientes-2/${item.clientId}`} className="font-semibold hover:underline">
                  {item.name}
                </Link>
              }
              description={`${t(REASON_KEYS[item.followReason])} · ${detailOf(item)}`}
              actions={
                item.reason === "paused" ? (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={pause.isPending}
                    onClick={() =>
                      pause.mutate({ clientId: item.clientId, pausedUntil: null }, { onSuccess: () => toast.success(t("book.fu.pause.resumed"), { description: item.name }), onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }) })
                    }
                  >
                    {t("book.fu.pause.resume")}
                  </Button>
                ) : undefined
              }
            />
          ))}
        </ListItemGroup>
      )}
    </InfoCard>
  );
}
