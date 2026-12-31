import type * as React from "react";
import { buildSpacingTokens, type DensityScale } from "@/themes";

/**
 * Los valores de la página de Espaciado. La escala y los alias salen de `buildSpacingTokens`
 * (src/themes/buildTokens.ts), el mismo cálculo que escribe el tema en `<html>`.
 */

export const STEPS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16] as const;

export const ALIASES = [
  { id: "inline", token: "--space-inline", cls: "gap-inline", name: "En fila", use: "Entre elementos de una fila: icono y texto, chips, botones de una barra." },
  { id: "stack", token: "--space-stack", cls: "space-y-stack", name: "Apilado", use: "Entre elementos apilados: campos de un formulario, filas de una lista." },
  { id: "card", token: "--space-card", cls: "p-card", name: "Tarjeta", use: "Padding interior de una tarjeta. Es el que usa <Card>." },
  { id: "page", token: "--space-page", cls: "px-page", name: "Página", use: "Margen lateral del contenido de página. Es el que usa el marco." },
  { id: "section", token: "--space-section", cls: "mt-section", name: "Sección", use: "Aire entre secciones de una pantalla. Sin él la pantalla se lee apelmazada. En pantalla chica son 20 px: la lista empieza en la primera pantalla." },
] as const;
export type AliasId = (typeof ALIASES)[number]["id"];

export const DENSITIES: { value: DensityScale; label: string; factor: string; use: string }[] = [
  { value: "compact", label: "Compacta", factor: "×0.875", use: "Paneles densos y portátiles pequeños." },
  { value: "normal", label: "Normal", factor: "×1", use: "La de siempre." },
  { value: "comfortable", label: "Amplia", factor: "×1.125", use: "Pantallas de lectura o kioscos." },
];

export const WIDTHS = [
  { id: "narrow", token: "--container-narrow", cls: "max-w-narrow", name: "Angosto", px: 720, use: "Formularios y asistentes por pasos." },
  { id: "normal", token: "--container-normal", cls: "max-w-normal", name: "Normal", px: 1140, use: "La mayoría de las pantallas. Es el ancho por defecto." },
  { id: "wide", token: "--container-wide", cls: "max-w-wide", name: "Ancho", px: 1600, use: "Tableros densos con muchas columnas." },
  { id: "full", token: "", cls: "contentWidth: \"full\"", name: "Entero", px: 0, use: "Lienzo entero: el calendario y los editores." },
] as const;

/** Los tokens de una densidad como estilo en línea: la muestra cambia sin tocar el tema. */
export function densityStyle(density: DensityScale): React.CSSProperties {
  return buildSpacingTokens(density) as React.CSSProperties;
}

export function densityValues(density: DensityScale): Record<string, string> {
  return buildSpacingTokens(density);
}

export const USAGE_CODE = `/* Alias semánticos: siguen a la densidad del selector de tema. */
<Card>                       /* p-card */
<div className="flex items-center gap-inline">…</div>
<form className="space-y-stack">…</form>
<main className="px-page">…</main>
<section className="mb-section">…</section>          /* o space-y-section en el contenedor */

/* La escala numérica de Tailwind no cambia: p-4 siempre es 16px. Úsala
   para medidas fijas (anchos de barra lateral, alturas de control). */`;

export const DENSITY_CODE = `// Unidad base 4px × factor de densidad
compacta ×0.875 → 3.5px   normal ×1 → 4px   amplia ×1.125 → 4.5px

// buildSpacingTokens(density) emite --space-unit, --space-1 … --space-16
// y los cinco alias; ThemeProvider los escribe en <html> como el resto.`;

export const WIDTHS_CODE = `// En la aplicación lo pone el marco, una sola vez:
<AdminShell config={{ contentWidth: "normal" }}>…</AdminShell>   // 1140px, por defecto
<AdminShell config={{ contentWidth: "narrow" }}>…</AdminShell>   // 720px, formularios y asistentes
<AdminShell config={{ contentWidth: "wide" }}>…</AdminShell>     // 1600px, tableros densos
<AdminShell config={{ contentWidth: "full" }}>…</AdminShell>     // lienzo entero: editores

// Fuera del marco (una pantalla suelta, una vista previa):
<PageShell maxWidth="normal">…</PageShell>`;

export const AI_RULES =
  "Espaciado de Vaho: usa los alias gap-inline (fila), space-y-stack (apilado), p-card (tarjeta), px-page (página) y mt-section / space-y-section (secciones); siguen a la densidad del tema (compacta ×0.875, normal ×1, amplia ×1.125 sobre 4 px). La escala numérica de Tailwind (p-4 = 16 px) queda para medidas fijas. Ritmo: 4 px título y bajada, 8 px icono y texto, 12 px avatar o baldosa y texto. El ancho de la página lo pone el marco (contentWidth narrow 720 · normal 1140 · wide 1600 · full); nunca un max-w- propio en una pantalla.";
