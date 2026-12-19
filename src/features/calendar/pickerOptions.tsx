import { useAppT } from "@/app/i18n";
import type { PickerOption } from "@/components/blocks";
import { durationLabel } from "./calendarModel";
import { ClientAvatar, PersonAvatar, ServiceThumb } from "./calendarShared";
import { CLIENT_TYPE_KEYS, type Barber, type Client, type Service } from "./types";

/**
 * Lo que se elige en los paneles del calendario, siempre con la misma cara: un servicio con su foto, su duración y su
 * precio; un barbero con su foto y lo que ayuda a decidir; un cliente con su tipo y su celular. Los campos son
 * `PickerField`: aquí solo se arma cada opción.
 */

/** Los servicios del catálogo. El precio puede depender del barbero: lo dice quien llama. */
export const serviceOptions = (services: readonly Service[], priceLabel: (service: Service) => string): PickerOption[] =>
  services.map((service) => ({
    id: service.id,
    label: service.name,
    detail: `${durationLabel(service.durationMin)} · ${priceLabel(service)}`,
    leading: <ServiceThumb service={service} size="md" />,
  }));

/** Los barberos. Sin `detailOf`, su nivel. */
export const barberOptions = (barbers: readonly Barber[], detailOf?: (barber: Barber) => string): PickerOption[] =>
  barbers.map((barber) => ({
    id: barber.id,
    label: barber.name,
    detail: (detailOf ? detailOf(barber) : barber.level) || undefined,
    leading: <PersonAvatar name={barber.name} avatarUrl={barber.avatarUrl} />,
  }));

/** Un cliente como opción; el de paso va con su nombre de paso, no con el de relleno del catálogo. */
export function useClientOption(): (client: Client) => PickerOption {
  const t = useAppT();
  return (client) => {
    const walkIn = client.type === "walkin";
    const label = walkIn ? t("calendar.walkInSale.walkInClient") : client.name;
    return {
      id: client.id,
      label,
      detail: walkIn ? t("calendar.panel.client.walkInHint") : `${t(CLIENT_TYPE_KEYS[client.type])} · ${client.phone}`,
      leading: <ClientAvatar client={walkIn ? undefined : client} name={label} />,
    };
  };
}
