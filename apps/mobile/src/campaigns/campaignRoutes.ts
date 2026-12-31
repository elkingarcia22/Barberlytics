import { router } from "expo-router";

/** `withAnchor`: al llegar desde otra pestaña, «Atrás» lleva a «Más». */
export const openCampaigns = (): void => router.navigate("/mas/campanas", { withAnchor: true });
export const openCampaign = (id: string): void => router.push({ pathname: "/mas/campanas/[id]", params: { id } });
/** Con `from`, llega con quienes no reservaron en esa campaña ya elegidos. */
export const newCampaign = (from?: string): void => router.push({ pathname: "/campana/nueva", params: from ? { desde: from } : {} });
