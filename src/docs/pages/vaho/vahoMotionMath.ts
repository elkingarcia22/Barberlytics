import { VAHO_STROKE } from "../../components/vahoLogoSvg";

/** Las cuentas de los movimientos de la marca viven con la atmósfera; aquí solo se suma el trazo de Vaho. */
export * from "@/components/atmosphere/logo/motionMath";

export const MARK_STROKE = { fill: "none", strokeWidth: VAHO_STROKE, strokeLinecap: "round", strokeLinejoin: "round" } as const;
