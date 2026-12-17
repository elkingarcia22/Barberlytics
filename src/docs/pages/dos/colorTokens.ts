import * as React from "react";
import { useTheme } from "@/themes";
import { toRgb } from "./useThemePalette";

/** Leer los tokens de color del tema activo y copiarlos: lo usan los bloques de la ficha Color. */

/** Los valores resueltos de un puñado de variables, releídos cuando cambia el tema. */
export function useTokens(names: readonly string[]): Record<string, string> {
  const { tokens, resolvedMode } = useTheme();
  const [values, setValues] = React.useState<Record<string, string>>({});
  const key = names.join(",");
  React.useEffect(() => {
    const id = requestAnimationFrame(() => {
      const css = getComputedStyle(document.documentElement);
      setValues(Object.fromEntries(key.split(",").map((name) => [name, css.getPropertyValue(name).trim()])));
    });
    return () => cancelAnimationFrame(id);
  }, [key, tokens, resolvedMode]);
  return values;
}

const channelHex = (c: number) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, "0");

export function toHex(color: string | undefined): string {
  if (!color) return "—";
  const [r, g, b] = toRgb(color);
  return `#${[r, g, b].map(channelHex).join("")}`.toUpperCase();
}

/** El color en `t` (0–1) de un gradiente de paradas repartidas por igual. */
export function mixStops(stops: readonly string[], t: number): string {
  const valid = stops.filter(Boolean);
  if (valid.length === 0) return "—";
  if (valid.length === 1) return toHex(valid[0]);
  const scaled = Math.min(0.9999, Math.max(0, t)) * (valid.length - 1);
  const index = Math.floor(scaled);
  const local = scaled - index;
  const [a, b] = [toRgb(valid[index]), toRgb(valid[index + 1])];
  return `#${a.map((value, i) => channelHex(value + (b[i] - value) * local)).join("")}`.toUpperCase();
}

const COPIED_MS = 1400;

/** Copia un texto y recuerda cuál fue durante un momento, para decir «Copiado» en su sitio. */
export function useCopy(): [string | null, (text: string) => void] {
  const [copied, setCopied] = React.useState<string | null>(null);
  const copy = React.useCallback((text: string) => {
    void navigator.clipboard?.writeText(text).then(() => {
      setCopied(text);
      window.setTimeout(() => setCopied(null), COPIED_MS);
    });
  }, []);
  return [copied, copy];
}

/** Las cuatro capas de fondo y las tres tintas de texto: las comparten Superficies, Texto y la matriz. */
export const SURFACES = [
  { cls: "bg-background", name: "Fondo de app", token: "--color-bg-app", note: "La pantalla base." },
  { cls: "bg-surface", name: "Superficie", token: "--color-surface", note: "Tarjetas y paneles." },
  { cls: "bg-surface-muted", name: "Muted", token: "--color-surface-muted", note: "Bloques de apoyo." },
  { cls: "bg-surface-subtle", name: "Subtle", token: "--color-surface-subtle", note: "Zonas hundidas, código." },
] as const;

export const TEXTS = [
  { cls: "text-text-primary", token: "--color-text-primary", name: "Primario", sample: "Corte clásico", use: "Títulos y lo que se lee primero." },
  { cls: "text-text-secondary", token: "--color-text-secondary", name: "Secundario", sample: "45 min · con Daniela", use: "El detalle que acompaña." },
  { cls: "text-text-muted", token: "--color-text-muted", name: "Muted", sample: "Última visita hace 3 semanas", use: "Metadatos y ayudas." },
] as const;

