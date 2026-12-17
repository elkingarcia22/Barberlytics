/**
 * Los valores de la página de Tipografía. Salen del código: la escala de `Text` y `Heading`
 * (src/components/typography), los encabezados de `globals.css` y los pesos de Tailwind.
 */

/** La escala de tamaños: lo que existe como clase y para qué se usa. `chrome` = solo el marco. */
export const SIZES = [
  { cls: "text-[10px]", px: 10, use: "Etiquetas de tooltip, contadores", chrome: true },
  { cls: "text-[11px]", px: 11, use: "Eyebrows en mayúsculas, meta", chrome: true },
  { cls: "text-xs", px: 12, use: "Badges, pistas, tablas densas", chrome: false },
  { cls: "text-[13px]", px: 13, use: "Cuerpo de UI: inputs, pestañas, celdas", chrome: true },
  { cls: "text-sm", px: 14, use: "Botones, cuerpo de tarjeta", chrome: false },
  { cls: "text-base", px: 16, use: "Párrafos largos", chrome: false },
  { cls: "text-lg", px: 18, use: "Títulos de tarjeta", chrome: false },
  { cls: "text-xl", px: 20, use: "Sección", chrome: false },
  { cls: "text-2xl", px: 24, use: "Título de pantalla", chrome: false },
  { cls: "text-3xl", px: 30, use: "Portada de documentación", chrome: false },
] as const;

/** Los niveles de `<Heading level>` (headingVariants): tamaño e interlínea reales. */
export const HEADING_LEVELS = [
  { level: 1, px: 36, line: 44, cls: "text-4xl leading-[2.75rem]", note: "48 px desde lg" },
  { level: 2, px: 30, line: 38, cls: "text-3xl leading-[2.375rem]", note: "Título de página (lo pone PageHeader)" },
  { level: 3, px: 24, line: 32, cls: "text-2xl leading-8", note: "Cabecera de un panel" },
  { level: 4, px: 20, line: 28, cls: "text-xl leading-7", note: "Sección" },
  { level: 5, px: 18, line: 26, cls: "text-lg leading-[1.625rem]", note: "Tarjeta, cajón" },
  { level: 6, px: 16, line: 24, cls: "text-base leading-6", note: "Subsección" },
] as const;

/** Los encabezados sin clases: lo que fija `globals.css` para la etiqueta sola. */
export const BARE_HEADINGS = [
  { tag: "h1", cls: "text-2xl font-bold tracking-tight", use: "Título de pantalla" },
  { tag: "h2", cls: "text-xl font-bold tracking-tight", use: "Sección principal" },
  { tag: "h3", cls: "text-lg font-semibold tracking-tight", use: "Tarjeta, cajón" },
  { tag: "h4", cls: "text-base font-semibold tracking-tight", use: "Subsección" },
  { tag: "h5", cls: "text-sm font-semibold tracking-tight", use: "Encabezado de bloque" },
  { tag: "h6", cls: "text-xs font-semibold text-text-secondary", use: "Etiqueta / eyebrow" },
] as const;

export const WEIGHTS = [
  { cls: "font-normal", value: 400, use: "Cuerpo" },
  { cls: "font-medium", value: 500, use: "Botones, etiquetas" },
  { cls: "font-semibold", value: 600, use: "Títulos pequeños, pestaña activa" },
  { cls: "font-bold", value: 700, use: "Títulos (con tracking -0.01em)" },
] as const;

/** La escala de `<Text size>` (textVariants). */
export const TEXT_SIZES = [
  { size: "xs", px: 12, line: 16 },
  { size: "sm", px: 14, line: 20 },
  { size: "base", px: 16, line: 24 },
  { size: "lg", px: 18, line: 28 },
  { size: "xl", px: 20, line: 28 },
] as const;

export const BODY_CODE = `body {
  font-family: var(--font-body);        /* la elige el selector de tema */
  font-feature-settings: "cv05", "cv08", "cv11", "ss01";
  letter-spacing: -0.011em;
  -webkit-font-smoothing: antialiased;
}
h1, h2, h3, h4, h5, h6 { font-family: var(--font-heading); }
h1 { @apply text-2xl font-bold tracking-tight text-text-primary; }
p, span, div { @apply leading-relaxed; }`;

export const COMPONENTS_CODE = `import { Heading, Text } from "@/components/typography";

<Heading level={2}>Agenda de hoy</Heading>                 // título de página (lo pone PageHeader)
<Text variant="lead">Citas de Mateo, Daniela y Santiago.</Text>
<Text>Texto de interfaz: 14 px.</Text>                     // size="sm" por defecto
<Text size="xs" tone="muted">Recordatorio enviado por SMS</Text>
<Text size="xl" weight="semibold" tabular>$45.000</Text>   // cifras de cobro`;

export const CHROME_CODE = `// En una pantalla (src/features, src/app): siempre la escala
<Text size="xs">Actualizado hace 2 h</Text>      // 12 px, el mínimo legible

// En el cromo del marco (src/components/app-shell, src/themes): escala propia
<span className="text-[11px] uppercase tracking-[0.12em] text-text-muted">Color</span>

// npm run check lo hace cumplir: marca text-[Npx] en src/features y src/app,
// y lo permite en el marco, que es donde vive esa escala.`;

export const AI_RULES =
  "Tipografía de Thema: títulos con <Heading level={1-6}> y texto con <Text size|variant|tone> de @/components/typography; nunca text-[Npx] en src/features ni src/app. Mínimo 12 px (text-xs). Títulos de producto hasta 24 px. Cifras con tabular. Eyebrows en mayúsculas a 11 px con tracking 0.12–0.16em. Dos familias como máximo: --font-body y --font-heading, que elige el tema.";
