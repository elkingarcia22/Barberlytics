import { useAppT } from "@/app/i18n";
import { PickerField } from "@/components/blocks";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { ClientAvatar } from "./calendarShared";
import type { Client } from "./types";

/**
 * «¿Para quién es la cita?»: el cliente o uno de sus invitados. La cita sigue a nombre del cliente —la cuenta y
 * los avisos son suyos—; lo que cambia es a quién se espera en la silla. Igual al crearla y dentro de la cita.
 */
export interface GuestFieldProps {
  client: Client;
  /** El invitado elegido; `null` es el propio cliente. */
  guestId: string | null;
  /** El nombre guardado en la cita, por si el invitado ya se borró. */
  guestName?: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Sin él, se lee pero no se cambia. */
  onPick?: (guestId: string | null) => void;
  /** Agregar uno que no está. Sin permiso para crearlos, no sale. */
  onAdd?: () => void;
}

/** El id de la opción «el propio cliente» en la lista. */
const HOLDER = "holder";

export function GuestField({ client, guestId, guestName, open, onOpenChange, onPick, onAdd }: GuestFieldProps) {
  const t = useAppT();
  const guest = client.guests?.find((item) => item.id === guestId);
  const name = guest?.name ?? guestName ?? null;
  return (
    <PickerField
      field={{
        eyebrow: t("calendar.guest.eyebrow"),
        value: name ?? client.name,
        detail: name ? [guest?.relation, t("calendar.guest.of", { name: client.name })].filter(Boolean).join(" · ") : t("calendar.guest.holder"),
        leading: name ? <ClientAvatar client={undefined} name={name} /> : <ClientAvatar client={client} />,
        round: true,
        locked: !onPick,
        lockedHint: t("calendar.guest.locked"),
        testId: "field-guest",
      }}
      open={open}
      onOpenChange={onOpenChange}
      list={{
        title: t("calendar.guest.title"),
        description: t("calendar.guest.hint"),
        options: [
          { id: HOLDER, label: client.name, detail: t("calendar.guest.holder"), leading: <ClientAvatar client={client} /> },
          ...(client.guests ?? []).map((item) => ({ id: item.id, label: item.name, detail: item.relation || undefined, leading: <ClientAvatar client={undefined} name={item.name} /> })),
        ],
        value: guestId ?? HOLDER,
        onPick: (id) => {
          const next = id === HOLDER ? null : id;
          if (next !== guestId) onPick?.(next);
          onOpenChange(false);
        },
        footer: onAdd && (
          <Button type="button" variant="outline" className="flex-1" onClick={onAdd} data-testid="guest-add">
            <ThemaIcon name="userAdd" />
            {t("customers.guests.add")}
          </Button>
        ),
      }}
    />
  );
}
