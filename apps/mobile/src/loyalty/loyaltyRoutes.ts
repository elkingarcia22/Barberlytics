import { router } from "expo-router";

/** `withAnchor`: al llegar desde otra pestaña, «Atrás» lleva a «Más». */
export const openLoyalty = (): void => router.navigate("/mas/fidelizacion", { withAnchor: true });
/** Todo lo que calificó un cliente. */
export const openClientSatisfaction = (clientId: string): void => router.push({ pathname: "/mas/fidelizacion/[id]", params: { id: clientId } });
/** Qué pasó con cada momento que ya se contactó. */
export const openMomentResults = (): void => router.push("/mas/fidelizacion/resultados");
/** Cómo sale la encuesta y qué se manda en cada momento. */
export const openLoyaltySettings = (): void => router.push("/mas/fidelizacion/configurar");
export const openSurveySettings = (part: string): void => router.push({ pathname: "/ajuste-fidelizacion/encuesta/[parte]", params: { parte: part } });
export const openMomentSettings = (id: string): void => router.push({ pathname: "/ajuste-fidelizacion/momento/[id]", params: { id } });
export const openMomentSchedule = (): void => router.push("/ajuste-fidelizacion/horario");
/** Qué se hace con una respuesta mala. */
export const attendResponse = (id: string): void => router.push({ pathname: "/queja/[id]", params: { id } });
