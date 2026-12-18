import type * as React from "react";
import { buildRadiusTokens, RADIUS_FACTORS, type RadiusScale } from "@/themes";

/**
 * Los valores de la página de Radios y sombras. Radios: `buildRadiusTokens` (src/themes/buildTokens.ts)
 * sobre la base de tokens.css. Sombras: los cinco `--shadow-*` de tokens.css.
 */

export const RADII = [
  { token: "--radius-xs", cls: "rounded-xs / rounded", base: 6, use: "Casillas, código en línea, marcas de 20 px" },
  { token: "--radius-sm", cls: "rounded-sm", base: 8, use: "Badges, chips, avatares cuadrados" },
  { token: "--radius-md", cls: "rounded-md", base: 10, use: "Botones, campos, filas: el radio de la cabecera" },
  { token: "--radius-lg", cls: "rounded-lg", base: 12, use: "Baldosas, filas de lista, celdas" },
  { token: "--radius-xl", cls: "rounded-xl", base: 14, use: "Tarjetas dentro de un panel" },
  { token: "--radius-2xl", cls: "rounded-2xl", base: 16, use: "Paneles y contenedores: el radio del aside" },
  { token: "--radius-3xl", cls: "rounded-3xl", base: 24, use: "Cajones, diálogos, barra de acciones flotante" },
] as const;

export const SCALES: { value: RadiusScale; label: string }[] = [
  { value: "none", label: "Recto" },
  { value: "sm", label: "Suave" },
  { value: "md", label: "Normal" },
  { value: "lg", label: "Amplio" },
];

export function scaleFactor(scale: RadiusScale): string {
  return `×${RADIUS_FACTORS[scale]}`;
}

/** Los radios de una escala como estilo en línea: la muestra cambia sin tocar el tema. */
export function radiusStyle(scale: RadiusScale): React.CSSProperties {
  return buildRadiusTokens(scale) as React.CSSProperties;
}

export function radiusValues(scale: RadiusScale): Record<string, string> {
  return buildRadiusTokens(scale);
}

export const SHADOWS = [
  { cls: "shadow-card", token: "--shadow-card", name: "Tarjeta", use: "Tarjetas en reposo. Casi imperceptible: el borde hace el trabajo." },
  { cls: "shadow-drawer", token: "--shadow-drawer", name: "Cajón", use: "Cajones y popovers." },
  { cls: "shadow-rail", token: "--shadow-rail", name: "Barra flotante", use: "La barra de acciones flotante: lo único que flota sobre contenido vivo." },
  { cls: "shadow-premium", token: "--shadow-premium", name: "Destacada", use: "Superficies destacadas, muy difusa." },
  { cls: "shadow-ai-premium", token: "--shadow-ai-premium", name: "IA", use: "Botones y tarjetas de IA: sombra teñida por el gradiente." },
  { cls: "shadow-glow-brand", token: "--shadow-glow-brand", name: "Brillo de marca", use: "Lo elegido o destacado con el color del tema: el plan activo, el sello." },
] as const;

export const BORDERS = [
  { cls: "border-border/60", name: "En reposo", use: "Tarjetas y paneles. Al 60 % para no pesar." },
  { cls: "border-border", name: "Controles", use: "Campos y controles: el borde completo." },
  { cls: "border-border-strong/60", name: "Hover", use: "Al pasar sobre superficies interactivas neutras." },
] as const;

export const SCALE_CODE = `/* Escala monótona: una tarjeta dentro de un panel siempre es un poco menos
   redondeada que el panel que la contiene. */
--radius-xs: 6px;   --radius-sm: 8px;   --radius-md: 10px;  --radius-lg: 12px;
--radius-xl: 14px;  --radius-2xl: 16px; --radius-3xl: 24px; --radius-full: 9999px;

/* El selector de tema multiplica los siete pasos:
   recto ×0 · suave ×0.6 · normal ×1 · amplio ×1.45 */`;

export const SHADOW_CODE = `// Seis sombras con nombre (tokens.css → tailwind.config.js boxShadow).
<Card />                                   // shadow-card de serie
<div className="rounded-3xl shadow-drawer">…</div>
<div className="shadow-rail">…</div>        // solo la barra de acciones flotante
<div className="shadow-glow-brand">…</div>  // brillo con el color del tema (globals.css)

// tailwind-merge conoce card, drawer, premium y ai-premium (lib/utils.ts):
cn("shadow-md", "shadow-card")             // → shadow-card
// shadow-rail NO está registrada: no gana a la shadow-card que trae <Card>.`;

export const AI_RULES =
  "Radios de Vaho: solo la escala rounded-xs (6), sm (8), md (10, botones y campos), lg (12), xl (14, tarjeta dentro de panel), 2xl (16, paneles), 3xl (24, cajones y diálogos), full; nunca rounded-[Npx]. Lo de dentro nunca es más redondo que lo que lo contiene. Sombras con nombre: shadow-card, shadow-drawer, shadow-rail (solo la barra flotante), shadow-premium, shadow-ai-premium, shadow-glow-brand (lo elegido, con el color del tema); delimita antes con border-border/60 que con sombra.";
