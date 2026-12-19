import * as React from "react";
import { useAppT } from "@/app/i18n";
import { PickerField } from "@/components/blocks";
import { barberOptions } from "../pickerOptions";
import { PersonAvatar } from "../calendarShared";
import type { Barber } from "../types";

/**
 * De quién es la ausencia o el bloqueo, como el barbero en «Crear cita»: un
 * campo con su foto que abre la lista en su sitio. Fijo (con candado) cuando
 * un barbero solo puede tocar su propia agenda.
 */
export function BarberField({ barbers, value, onChange, locked = false, lockedHint, testId }: { barbers: readonly Barber[]; value: string; onChange: (id: string) => void; locked?: boolean; lockedHint?: string; testId?: string }) {
  const t = useAppT();
  const [open, setOpen] = React.useState(false);
  const barber = barbers.find((item) => item.id === value);
  return (
    <PickerField
      field={{
        eyebrow: t("calendar.panel.fields.barber"),
        value: barber?.name ?? "",
        placeholder: t("calendar.create.pickBarber"),
        detail: barber?.level ?? undefined,
        leading: barber ? <PersonAvatar name={barber.name} avatarUrl={barber.avatarUrl} /> : undefined,
        icon: "users",
        round: true,
        locked,
        lockedHint,
        testId,
      }}
      open={open}
      onOpenChange={setOpen}
      list={{
        title: t("calendar.panel.fields.barberTitle"),
        options: barberOptions(barbers),
        value,
        onPick: (id) => {
          onChange(id);
          setOpen(false);
        },
      }}
    />
  );
}
