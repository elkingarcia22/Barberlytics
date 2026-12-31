import { ChevronDown } from "@/icons/glyphs/ChevronDown";
import { useAppT } from "@/app/i18n";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { findBarber, type ModelContext } from "../calendarModel";
import { PersonAvatar } from "../calendarShared";

export interface BarberSwitchProps {
  barberId: string;
  /** De qué servicio (o cita) es, para el lector de pantalla. */
  subject: string;
  ctx: ModelContext;
  onPick: (barberId: string) => void;
  disabled?: boolean;
  /** Solo la flecha: cuando el nombre ya está en la fila. */
  compact?: boolean;
}

/** Quién hizo el servicio: el nombre con su flecha; al tocarlo, los barberos de la sucursal. */
export function BarberSwitch({ barberId, subject, ctx, onPick, disabled = false, compact = false }: BarberSwitchProps) {
  const t = useAppT();
  const name = findBarber(ctx.catalog, barberId)?.name ?? "";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size={compact ? "icon-xs" : "xs"} className="min-w-0 max-w-full" disabled={disabled} aria-label={t("calendar.checkout.barber.change", { subject, name })} data-testid="checkout-barber">
          {!compact && <span className="truncate">{name}</span>}
          <ChevronDown data-icon={compact ? undefined : "inline-end"} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-80 min-w-56">
        <DropdownMenuLabel>{t("calendar.checkout.barber.title")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={barberId} onValueChange={(next) => next !== barberId && onPick(next)}>
          {ctx.catalog.barbers.map((barber) => (
            <DropdownMenuRadioItem key={barber.id} value={barber.id}>
              <PersonAvatar name={barber.name} avatarUrl={barber.avatarUrl} size="sm" />
              {barber.name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
