import * as React from "react";
import { useAppT } from "@/app/i18n";
import type { FollowUpPlay } from "@/features/customers/engine";
import { useProductsQuery } from "@/features/products/queries";
import { useServicesQuery } from "@/features/services/queries";
import { useBranchId } from "@/features/team/teamUtils";

type GiftPlay = Pick<FollowUpPlay, "action" | "discountPct" | "giftServiceId" | "giftProductId">;

export interface GiftCatalog {
  services: readonly { id: string; name: string; price: number }[];
  products: readonly { id: string; name: string; price: number }[];
}

/** El catálogo de lo que se puede regalar: los servicios y los productos activos de la sede. */
export function useGiftCatalog(): GiftCatalog {
  const branchId = useBranchId();
  const services = useServicesQuery(branchId);
  const products = useProductsQuery(branchId);
  return React.useMemo(
    () => ({
      services: (services.data?.items ?? []).filter((item) => item.active).map(({ id, name, price }) => ({ id, name, price })),
      products: (products.data?.items ?? []).filter((item) => item.active).map(({ id, name, price }) => ({ id, name, price })),
    }),
    [services.data, products.data]
  );
}

/**
 * La línea que la regla le suma al mensaje: el descuento, o lo que se regala por su nombre del catálogo («te regalamos
 * el arreglo de barba»). Sin servicio elegido, el corte de siempre; `null` para el recordatorio.
 */
export function usePlayLine(): (play: GiftPlay | null) => string | null {
  const t = useAppT();
  const catalog = useGiftCatalog();
  return (play) => {
    if (!play || play.action === "reminder") return null;
    if (play.action === "discount") return t("book.fu.play.line.discount", { pct: play.discountPct });
    const list = play.action === "gift" ? catalog.services : catalog.products;
    const id = play.action === "gift" ? play.giftServiceId : play.giftProductId;
    const name = list.find((item) => item.id === id)?.name.toLocaleLowerCase();
    return t("book.fu.play.line.gift", { gift: name ?? t("book.fu.play.giftDefault") });
  };
}
