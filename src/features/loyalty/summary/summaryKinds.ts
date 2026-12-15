import type { AppMessageKey } from "@/app/i18n/types";
import type { ChartPalette } from "@/components/charts";
import type { TouchKind } from "@/features/customers2/touches";
import { LOYALTY_PATH } from "../loyaltyRoutes";

/**
 * Las tres cosas no son buenas ni malas: van en la escala dorada del tema, por posición, como el anillo que las
 * reparte (sin tono, `CompositionDonut` también las toma de ahí). Seguimiento, momentos y campañas, en ese orden.
 */
export const kindColor = (palette: ChartPalette, index: number): string => palette.forTone(undefined, index);

/** El nombre, el color y el sitio de cada cosa que trae visitas: el mismo en la gráfica, el anillo y el detalle. */
export const KIND_KEYS: Readonly<Record<TouchKind, AppMessageKey>> = { followUp: "loyalty.all.kind.followUp", moment: "loyalty.all.kind.moment", campaign: "loyalty.all.kind.campaign" };
/** El nombre corto, para las pestañas del detalle. */
export const KIND_TAB_KEYS: Readonly<Record<TouchKind, AppMessageKey>> = { followUp: "loyalty.detail.tab.followUp", moment: "loyalty.detail.tab.moment", campaign: "loyalty.detail.tab.campaign" };
/** El botón del pie del detalle: de ahí sí se va a la pestaña donde vive cada cosa. */
export const KIND_GO_KEYS: Readonly<Record<TouchKind, AppMessageKey>> = { followUp: "loyalty.detail.go.followUp", moment: "loyalty.detail.go.moment", campaign: "loyalty.detail.go.campaign" };
export const KIND_PATH: Readonly<Record<TouchKind, string>> = { followUp: "/clientes/seguimiento", moment: LOYALTY_PATH.moments, campaign: LOYALTY_PATH.campaigns };
