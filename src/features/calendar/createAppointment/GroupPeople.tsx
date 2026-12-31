import { useAppT } from "@/app/i18n";
import { ListItem } from "@/components/data-display/ListItem";
import { PanelBox, PanelQuestion } from "@/components/panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconTile } from "@/components/utility/IconTile";
import { ThemaIcon } from "@/icons";
import { findBarber, findClient } from "../calendarModel";
import { ClientAvatar } from "../calendarShared";
import { missingOf, servicesOf } from "./createGroup";
import { useWhenLabel } from "./createModel";
import type { CreateDraft } from "./useCreateDraft";

/** Las demás personas que se agendan a la vez: tocar una la abre para cambiarla; la cruz la quita. */
export function GroupPeople({ draft, onEdit }: { draft: CreateDraft; onEdit: (index: number) => void }) {
  const t = useAppT();
  const when = useWhenLabel();
  if (draft.others.length === 0) return null;
  const { catalog, intl } = draft.ctx;
  return (
    <PanelQuestion title={t("calendar.createV.group.title")}>
      <PanelBox className="gap-0 overflow-hidden p-0 max-lg:p-0" data-testid="create-group">
        {draft.others.map((person, index) => {
          const client = findClient(catalog, person.clientId);
          const guest = client?.guests?.find((item) => item.id === person.guestId);
          const name = guest?.name ?? client?.name ?? t("calendar.createV.group.noClient");
          const barber = findBarber(catalog, person.barberId || null)?.name.split(" ")[0];
          const detail = [person.start && when(person.start, draft.now, intl), barber, servicesOf(catalog, person.serviceIds).map((service) => service.name).join(" + ")].filter(Boolean).join(" · ");
          return (
            <ListItem
              // Dos citas pueden ser del mismo cliente: el sitio en la lista es lo que las distingue.
              key={index}
              className={index > 0 ? "border-t border-border" : undefined}
              size="sm"
              leading={client ? <ClientAvatar client={guest ? undefined : client} name={name} /> : <IconTile size="md" shape="circle" tone="neutral" icon={<ThemaIcon name="users" />} />}
              title={name}
              description={detail || undefined}
              badge={missingOf(person).length > 0 ? <Badge variant="warning">{t("calendar.createV.group.incomplete")}</Badge> : undefined}
              onClick={() => onEdit(index)}
              actions={
                <Button type="button" variant="ghost" size="icon-sm" aria-label={t("calendar.createV.group.removeName", { name })} onClick={() => draft.removeOther(index)}>
                  <ThemaIcon name="close" />
                </Button>
              }
            />
          );
        })}
      </PanelBox>
    </PanelQuestion>
  );
}
