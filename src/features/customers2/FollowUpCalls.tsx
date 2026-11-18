import { ChevronDown, Phone } from "lucide-react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { maskPhone } from "@/features/customers/customersUtils";
import { InfoCard } from "@/features/team/teamShared";
import { REASON_KEYS } from "./bookModel";
import { CALL_OUTCOMES, OUTCOME_KEYS } from "./followUpModel";
import type { CallItem } from "./followUpTypes";
import { useLogCall } from "./queries";

/**
 * Las llamadas que dejó la tanda: a quién no se le podía escribir. Quien llama anota cómo fue; eso cierra la
 * tarea y cuenta como contacto para no volver a buscarlo antes de tiempo.
 */
export function FollowUpCalls({ calls, nameOf, showContact }: { calls: readonly CallItem[]; nameOf: (id: string | null) => string | null; showContact: boolean }) {
  const t = useAppT();
  const logCall = useLogCall();
  if (calls.length === 0) return null;
  return (
    <InfoCard title={t("book.fu.calls.title")} description={t("book.fu.calls.hint")} className="mb-section">
      <ListItemGroup data-testid="follow-up-calls">
        {calls.map((item) => (
          <ListItem
            key={item.clientId}
            leading={<CustomerAvatar name={item.name} avatarUrl={item.avatarUrl} />}
            title={item.name}
            description={[t(REASON_KEYS[item.reason]), nameOf(item.assignee.barberId) ?? t("book.fu.assignee.desk"), showContact ? maskPhone(item.phone) : null].filter(Boolean).join(" · ")}
            actions={
              <span className="flex shrink-0 items-center gap-1">
                {showContact && (
                  <Button asChild size="icon-sm" variant="ghost" aria-label={t("book.fu.call.dial", { name: item.name })}>
                    <a href={`tel:${item.phone.replace(/[^\d+]/g, "")}`}>
                      <Phone />
                    </a>
                  </Button>
                )}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="sm" variant="outline" disabled={logCall.isPending} aria-label={`${t("book.fu.call.log")}: ${item.name}`}>
                      {t("book.fu.call.logShort")} <ChevronDown />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {CALL_OUTCOMES.map((outcome) => (
                      <DropdownMenuItem
                        key={outcome}
                        onSelect={() =>
                          logCall.mutate(
                            { clientId: item.clientId, outcome },
                            {
                              onSuccess: () => toast.success(t("book.fu.call.done"), { description: `${item.name} · ${t(OUTCOME_KEYS[outcome])}` }),
                              onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
                            },
                          )
                        }
                      >
                        {t(OUTCOME_KEYS[outcome])}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </span>
            }
          />
        ))}
      </ListItemGroup>
    </InfoCard>
  );
}
