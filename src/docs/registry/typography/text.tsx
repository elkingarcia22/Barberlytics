import { Card } from "@/components/ui/card";
import { Text, type TextSize, type TextTone, type TextVariant, type TextWeight } from "@/components/typography";
import { defineEntry, definePlayground } from "../types";
import { textVisual } from "./visuals";

const SIZES = ["xs", "ui", "sm", "base", "lg", "xl"] as const;
const WEIGHTS = ["normal", "medium", "semibold", "bold"] as const;
const TONES = ["default", "secondary", "muted", "inverse", "primary", "positive", "negative", "warning"] as const;
const VARIANTS = ["body", "lead", "muted", "small", "label", "caption", "code"] as const;

const SIZE_SPECS: { size: TextSize; px: string; use: string }[] = [
  { size: "xs", px: "12 / 16", use: "Badges, ejes, celdas del calendario" },
  { size: "ui", px: "13 / 20", use: "Descripciones de listas y paneles" },
  { size: "sm", px: "14 / 20", use: "Cuerpo de interfaz (por defecto)" },
  { size: "base", px: "16 / 24", use: "Párrafos largos, lead" },
  { size: "lg", px: "18 / 28", use: "Destacados" },
  { size: "xl", px: "20 / 28", use: "Cifras de KPI" },
];

const VARIANT_SPECS: { variant: TextVariant; sample: string; note: string }[] = [
  { variant: "body", sample: "La caja cierra a las 8:00 p. m.", note: "sm · normal · primary" },
  { variant: "lead", sample: "Quién viene, con quién y cada cuánto.", note: "base · secondary · relaxed" },
  { variant: "muted", sample: "Última sincronización hace 4 minutos.", note: "sm · muted" },
  { variant: "small", sample: "12 pendientes", note: "xs · medium" },
  { variant: "label", sample: "Barbero asignado", note: "sm · medium · primary" },
  { variant: "caption", sample: "Solo lo ve el dueño.", note: "xs · muted" },
  { variant: "code", sample: "TX-20261217-08", note: "xs · mono · span" },
];

const KPIS = [
  { label: "Citas", value: "24", delta: "+3", tone: "positive" as const },
  { label: "Ocupación", value: "82 %", delta: "+6 %", tone: "positive" as const },
  { label: "No vinieron", value: "2", delta: "+1", tone: "negative" as const },
];

export const textEntry = defineEntry({
  id: "text",
  name: "Text",
  group: "typography",
  description:
    "Todo el texto que no es un título: cuerpo, etiquetas, ayudas, cifras y código inline. Tres ejes (`size`, `weight`, `tone`) y unos `variant` que los combinan. Por defecto es un párrafo de 14px, el tamaño de la interfaz.",
  importPath: 'import { Text } from "@/components/typography"',
  sourcePath: "src/components/typography/Text.tsx",
  status: "stable",
  tags: ["cva", "typography"],
  playground: definePlayground({
    controls: {
      variant: { type: "select", options: VARIANTS, default: "body" },
      size: { type: "select", label: "Tamaño", options: ["auto", ...SIZES], default: "auto" },
      weight: { type: "select", label: "Peso", options: ["auto", ...WEIGHTS], default: "auto" },
      tone: { type: "select", label: "Tono", options: ["auto", ...TONES], default: "auto" },
      truncate: { type: "boolean", label: "Truncado", default: false },
    },
    layout: "stretch",
    render: ({ variant, size, weight, tone, truncate }) => (
      <div className={tone === "inverse" ? "w-full max-w-md rounded-xl bg-surface-inverse px-6 py-4" : "w-full max-w-md"}>
        <Text
          variant={variant as TextVariant}
          size={size === "auto" ? undefined : (size as TextSize)}
          weight={weight === "auto" ? undefined : (weight as TextWeight)}
          tone={tone === "auto" ? undefined : (tone as TextTone)}
          truncate={truncate}
        >
          Agenda clara, caja al día. La app que junta las citas, los clientes y los cobros de tu barbería.
        </Text>
      </div>
    ),
    code: ({ variant, size, weight, tone, truncate }) => {
      const attrs = [
        variant !== "body" ? `variant="${variant}"` : "",
        size !== "auto" ? `size="${size}"` : "",
        weight !== "auto" ? `weight="${weight}"` : "",
        tone !== "auto" ? `tone="${tone}"` : "",
        truncate ? "truncate" : "",
      ]
        .filter(Boolean)
        .join(" ");
      return `<Text${attrs ? ` ${attrs}` : ""}>Agenda clara, caja al día.</Text>`;
    },
  }),
  examples: [
    {
      id: "sizes",
      title: "Tamaños",
      description: "Cinco pasos. `sm` es el cuerpo de la interfaz y el valor por defecto; `base` solo para lectura larga.",
      layout: "stretch",
      code: `<Text size="xs">12px</Text>
<Text size="ui">13px</Text>
<Text>14px (sm, por defecto)</Text>
<Text size="base">16px</Text>
<Text size="lg">18px</Text>
<Text size="xl">20px</Text>`,
      render: () => (
        <Card className="w-full divide-y divide-border/50">
          {SIZE_SPECS.map((item) => (
            <div key={item.size} className="grid items-center gap-inline px-card py-3 sm:grid-cols-[90px_1fr_auto]">
              <Text as="span" variant="code">
                {item.size}
              </Text>
              <Text as="span" size={item.size}>
                Abre la caja y revisa la agenda
              </Text>
              <Text as="span" variant="caption">
                {item.px}px · {item.use}
              </Text>
            </div>
          ))}
        </Card>
      ),
    },
    {
      id: "weights",
      title: "Pesos",
      description: "`normal` para cuerpo, `medium` para etiquetas y botones, `semibold` para énfasis y cifras. `bold` casi nunca fuera de un Heading.",
      code: `<Text weight="normal">Corte y barba con Mateo</Text>
<Text weight="medium">Corte y barba con Mateo</Text>
<Text weight="semibold">Corte y barba con Mateo</Text>
<Text weight="bold">Corte y barba con Mateo</Text>`,
      render: () => (
        <div className="flex flex-wrap items-baseline gap-6">
          {WEIGHTS.map((weight) => (
            <div key={weight} className="flex flex-col gap-1">
              <Text as="span" size="lg" weight={weight}>
                Corte y barba con Mateo
              </Text>
              <Text as="span" variant="code">
                {weight}
              </Text>
            </div>
          ))}
        </div>
      ),
    },
    {
      id: "variants",
      title: "Variantes listas",
      description: "Cada `variant` fija una combinación habitual. Un eje explícito (`tone`, `size`, `weight`) la sobreescribe.",
      layout: "stretch",
      code: `<Text>Cuerpo por defecto</Text>
<Text variant="lead">Introducción de página</Text>
<Text variant="muted">Meta y ayudas</Text>
<Text variant="small">Contadores y chips</Text>
<Text variant="label">Etiqueta de campo</Text>
<Text variant="caption">Nota al pie</Text>
<Text variant="code">TX-20261217-08</Text>`,
      render: () => (
        <Card className="w-full divide-y divide-border/50">
          {VARIANT_SPECS.map((item) => (
            <div key={item.variant} className="grid items-center gap-inline px-card py-3 sm:grid-cols-[90px_1fr_auto]">
              <Text as="span" variant="code">
                {item.variant}
              </Text>
              <Text variant={item.variant} as={item.variant === "code" ? "span" : "p"}>
                {item.sample}
              </Text>
              <Text as="span" variant="caption">
                {item.note}
              </Text>
            </div>
          ))}
        </Card>
      ),
    },
    {
      id: "tones",
      title: "Tonos semánticos",
      description: "`positive`, `negative` y `warning` mapean a los tokens de estado; `primary` al color de marca. No dependas solo del color para el significado.",
      code: `<Text tone="positive">Confirmó su cita</Text>
<Text tone="warning">Vence en 2 días</Text>
<Text tone="negative">No respondió</Text>
<Text tone="primary">Ver detalle</Text>`,
      render: () => (
        <div className="flex flex-wrap items-center gap-6">
          <Text as="span" weight="medium" tone="positive">
            Confirmó su cita
          </Text>
          <Text as="span" weight="medium" tone="warning">
            Vence en 2 días
          </Text>
          <Text as="span" weight="medium" tone="negative">
            No respondió
          </Text>
          <Text as="span" weight="medium" tone="primary">
            Ver detalle
          </Text>
        </div>
      ),
    },
    {
      id: "kpi",
      title: "Cifras tabulares en una fila de KPI",
      description: "`size=\"xl\" weight=\"semibold\" tabular` es la cifra de KPI. Con `tabular` los dígitos ocupan el mismo ancho y las columnas no bailan al cambiar de valor.",
      layout: "stretch",
      code: `<div className="grid grid-cols-3 divide-x">
  {kpis.map((kpi) => (
    <div key={kpi.label} className="px-4">
      <Text variant="caption">{kpi.label}</Text>
      <Text as="span" size="xl" weight="semibold" tabular className="block">{kpi.value}</Text>
      <Text as="span" variant="small" tone={kpi.tone} tabular>{kpi.delta}</Text>
    </div>
  ))}
</div>`,
      render: () => (
        <Card className="grid w-full max-w-lg grid-cols-3 divide-x divide-border/50 py-4">
          {KPIS.map((kpi) => (
            <div key={kpi.label} className="px-card">
              <Text variant="caption">{kpi.label}</Text>
              <Text as="span" size="xl" weight="semibold" tabular className="mt-1 block">
                {kpi.value}
              </Text>
              <Text as="span" variant="small" tone={kpi.tone} tabular>
                {kpi.delta} vs. ayer
              </Text>
            </div>
          ))}
        </Card>
      ),
    },
    {
      id: "truncate",
      title: "Párrafo con truncado",
      description: "`truncate` corta en una línea con elipsis. Para varias líneas usa `line-clamp-N` por `className`. Si el texto no cabe, se ve completo en un tooltip al pasar el ratón o llegar con el teclado (`TruncationTooltip`, global).",
      code: `<Text truncate className="w-64">
  Andrés Gómez pidió degradado bajo y dejar el largo de arriba.
</Text>
<Text className="w-64 line-clamp-2">
  Andrés Gómez pidió degradado bajo, dejar el largo de arriba y perfilar la barba con navaja.
</Text>`,
      render: () => (
        <div className="flex flex-col gap-4">
          <Text truncate className="w-64">
            Andrés Gómez pidió degradado bajo y dejar el largo de arriba.
          </Text>
          <Text className="w-64 line-clamp-2">
            Andrés Gómez pidió degradado bajo, dejar el largo de arriba y perfilar la barba con navaja.
          </Text>
        </div>
      ),
    },
  ],
  props: [
    { name: "size", type: '"xs" | "sm" | "base" | "lg" | "xl"', default: '"sm"', description: "12, 14, 16, 18 o 20px con su interlínea." },
    { name: "weight", type: '"normal" | "medium" | "semibold" | "bold"', default: '"normal"', description: "Peso de la fuente." },
    { name: "tone", type: '"default" | "secondary" | "muted" | "inverse" | "primary" | "positive" | "negative" | "warning"', default: '"default"', description: "Color desde tokens. Gana al tono que fije el `variant`." },
    { name: "variant", type: '"body" | "lead" | "muted" | "small" | "label" | "caption" | "code" | "eyebrow"', default: '"body"', description: "Combinación lista de tamaño, peso y tono. `code` además usa `span` y monoespaciada. `eyebrow` es el rótulo en mayúsculas de un grupo o una tarjeta («MAÑANA», «FALTA COBRAR»): no lo armes a mano con `uppercase tracking-wide`." },
    { name: "as", type: "keyof JSX.IntrinsicElements", default: '"p"', description: "Etiqueta a renderizar. Usa `span` para texto en línea." },
    { name: "truncate", type: "boolean", default: "false", description: "Una sola línea con elipsis. Si se corta, el texto completo sale en un tooltip sin hacer nada más." },
    { name: "tabular", type: "boolean", default: "false", description: "`tabular-nums`: dígitos de ancho fijo para cifras alineadas." },
    { name: "...props", type: "React.HTMLAttributes<HTMLElement>", description: "Atributos nativos, incluido `className`." },
  ],
  choose: {
    when: ["Es cualquier texto que no sea un título: cuerpo, ayudas y cifras."],
    instead: [
      { need: "Titula lo que viene debajo", use: "heading" },
      { need: "Es el nombre de un campo", use: "label" },
    ],
  },
  guidelines: {
    do: [
      "Deja el tamaño por defecto (`sm`) para la interfaz; sube a `base` solo en lectura larga.",
      "Usa `tabular` en cualquier cifra que viva en una columna o cambie en vivo.",
      "Pasa `as=\"span\"` cuando el texto va en línea con otros elementos; un `<p>` dentro de un botón o una celda no es válido.",
    ],
    dont: [
      "No escribas `text-[13px]`, `font-light` ni `text-gray-500`: cada eje tiene una prop.",
      "No uses Text para títulos: la jerarquía es de Heading.",
      "No combines más de dos tonos semánticos en la misma frase.",
    ],
  },
  related: ["heading", "label", "badge"],
  visual: textVisual,
});
