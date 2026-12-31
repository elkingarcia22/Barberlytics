import { Card } from "@/components/ui/card";
import { Heading, type HeadingLevel, type HeadingTone, type HeadingWeight } from "@/components/typography";
import { Text } from "@/components/typography";
import { defineEntry, definePlayground } from "../types";
import { headingVisual } from "./visuals";

const LEVELS = ["1", "2", "3", "4", "5", "6"] as const;
const WEIGHTS = ["semibold", "bold", "medium"] as const;
const TONES = ["default", "muted", "inverse"] as const;

const SCALE: { level: HeadingLevel; px: string; use: string }[] = [
  { level: 1, px: "36 / 44 · 48 en lg", use: "Portadas y marketing" },
  { level: 2, px: "30 / 38", use: "Título de página" },
  { level: 3, px: "24 / 32", use: "Sección de página" },
  { level: 4, px: "20 / 28", use: "Card, drawer, diálogo" },
  { level: 5, px: "18 / 26", use: "Subsección dentro de una card" },
  { level: 6, px: "16 / 24", use: "Encabezado de bloque o lista" },
];

export const headingEntry = defineEntry({
  id: "heading",
  name: "Heading",
  group: "typography",
  description:
    "Los seis niveles de título del sistema como un componente. El nivel fija tamaño, interlínea y etiqueta (h1–h6); `as` desacopla la etiqueta cuando la semántica del documento no coincide con el tamaño. Nadie escribe `text-[Npx]` ni `font-bold` a mano.",
  importPath: 'import { Heading } from "@/components/typography"',
  sourcePath: "src/components/typography/Heading.tsx",
  status: "stable",
  tags: ["cva", "typography"],
  playground: definePlayground({
    controls: {
      level: { type: "select", label: "Nivel", options: LEVELS, default: "2" },
      weight: { type: "select", label: "Peso", options: WEIGHTS, default: "semibold" },
      tone: { type: "select", label: "Tono", options: TONES, default: "default" },
      text: { type: "text", label: "Texto", default: "Cierre de caja de diciembre" },
    },
    render: ({ level, weight, tone, text }) => (
      <div className={tone === "inverse" ? "rounded-xl bg-surface-inverse px-6 py-4" : undefined}>
        <Heading level={Number(level) as HeadingLevel} weight={weight as HeadingWeight} tone={tone as HeadingTone}>
          {text}
        </Heading>
      </div>
    ),
    code: ({ level, weight, tone, text }) => {
      const attrs = [`level={${level}}`, weight !== "semibold" ? `weight="${weight}"` : "", tone !== "default" ? `tone="${tone}"` : ""]
        .filter(Boolean)
        .join(" ");
      return `<Heading ${attrs}>${text}</Heading>`;
    },
  }),
  examples: [
    {
      id: "scale",
      title: "Escala completa",
      description: "Del 1 al 6. Dentro del producto la página arranca en el nivel 2; el 1 queda para portadas y páginas de marketing.",
      layout: "stretch",
      code: `<Heading level={1}>Nivel 1</Heading>
<Heading level={2}>Nivel 2</Heading>
<Heading level={3}>Nivel 3</Heading>
<Heading level={4}>Nivel 4</Heading>
<Heading level={5}>Nivel 5</Heading>
<Heading level={6}>Nivel 6</Heading>`,
      render: () => (
        <Card className="w-full divide-y divide-border/50">
          {SCALE.map((item) => (
            <div key={item.level} className="grid items-baseline gap-inline px-card py-4 sm:grid-cols-[1fr_auto]">
              <Heading level={item.level}>Configuración de la agenda</Heading>
              <span className="text-right">
                <Text as="span" variant="code">
                  level={"{"}
                  {item.level}
                  {"}"}
                </Text>
                <Text as="span" variant="caption" className="block">
                  {item.px}px · {item.use}
                </Text>
              </span>
            </div>
          ))}
        </Card>
      ),
    },
    {
      id: "page-header",
      title: "Cabecera de página",
      description: "Nivel 2 para el título y un `Text variant=\"lead\"` debajo. Es la pareja que abre cualquier pantalla del producto.",
      layout: "start",
      code: `<Heading level={2}>Encuestas</Heading>
<Text variant="lead" className="mt-2 max-w-xl">
  Mira cómo salió cada cliente y responde a tiempo a quien no quedó contento.
</Text>`,
      render: () => (
        <div>
          <Heading level={2}>Encuestas</Heading>
          <Text variant="lead" className="mt-2 max-w-xl">
            Mira cómo salió cada cliente y responde a tiempo a quien no quedó contento.
          </Text>
        </div>
      ),
    },
    {
      id: "card-hierarchy",
      title: "Jerarquía dentro de una card",
      description: "La card entra en nivel 4 y sus bloques bajan al 5 y al 6, sin saltarse ninguno. Los lectores de pantalla navegan por esa escalera.",
      code: `<Card className="p-card">
  <Heading level={4}>Cierre de diciembre</Heading>
  <Text variant="muted" className="mt-1">Del 1 al 31 de diciembre</Text>

  <Heading level={5} className="mt-5">Equipo</Heading>
  <Text className="mt-1">8 barberos en 2 sucursales.</Text>

  <Heading level={6} className="mt-4">Comisiones</Heading>
  <Text className="mt-1">Se pagan el 5 de enero.</Text>
</Card>`,
      render: () => (
        <Card className="w-full max-w-md p-card">
          <Heading level={4}>Cierre de diciembre</Heading>
          <Text variant="muted" className="mt-1">
            Del 1 al 31 de diciembre
          </Text>
          <Heading level={5} className="mt-5">
            Equipo
          </Heading>
          <Text className="mt-1">8 barberos en 2 sucursales.</Text>
          <Heading level={6} className="mt-4">
            Comisiones
          </Heading>
          <Text className="mt-1">Se pagan el 5 de enero.</Text>
        </Card>
      ),
    },
    {
      id: "truncate",
      title: "Truncado",
      description: "`truncate` deja una sola línea con elipsis. El contenedor tiene que acotar el ancho (`min-w-0` dentro de un flex).",
      code: `<div className="flex w-72 items-center gap-3">
  <Heading level={5} truncate className="min-w-0 flex-1">
    Corte, barba y afeitado con toalla caliente
  </Heading>
  <Badge>Activo</Badge>
</div>`,
      render: () => (
        <div className="flex w-72 items-center gap-3 rounded-lg border border-border/60 bg-surface px-4 py-3">
          <Heading level={5} truncate className="min-w-0 flex-1">
            Corte, barba y afeitado con toalla caliente
          </Heading>
          <Text as="span" variant="small" tone="positive">
            Activo
          </Text>
        </div>
      ),
    },
  ],
  props: [
    { name: "level", type: "1 | 2 | 3 | 4 | 5 | 6", description: "Obligatoria. Fija tamaño, interlínea y la etiqueta por defecto (`h{level}`)." },
    { name: "as", type: "keyof JSX.IntrinsicElements", default: "h{level}", description: "Etiqueta a renderizar cuando la semántica no coincide con el nivel visual." },
    { name: "weight", type: '"semibold" | "bold" | "medium"', default: '"semibold"', description: "Peso. `bold` para portadas; `medium` para títulos secundarios." },
    { name: "tone", type: '"default" | "muted" | "inverse"', default: '"default"', description: "Color: `text-text-primary`, `text-text-muted` o `text-text-inverse` sobre fondos oscuros." },
    { name: "truncate", type: "boolean", default: "false", description: "Una sola línea con elipsis." },
    { name: "...props", type: 'React.HTMLAttributes<HTMLHeadingElement>', description: "Atributos nativos del encabezado, incluido `className`." },
  ],
  choose: {
    when: ["Es el título de una página, una sección o una tarjeta."],
    instead: [
      { need: "Es texto que no titula nada", use: "text" },
      { need: "Una pantalla necesita título, acciones y migas", use: "page-header" },
    ],
  },
  guidelines: {
    do: [
      "La página empieza en nivel 2; el nivel 1 es para portadas.",
      "Baja de nivel en orden, sin saltos: una card en nivel 4 tiene sus bloques en 5 y 6.",
      "Usa `as` cuando necesites el tamaño de un nivel con otra etiqueta, no otro nivel.",
    ],
    dont: [
      "No fijes tamaños con `text-[Npx]` ni pesos con `font-*` en un Heading.",
      "No uses Heading para cifras: eso es `Text size=\"xl\" weight=\"semibold\" tabular`.",
      "No uses Heading para etiquetas de formulario ni eyebrows: eso es Label o `Text variant=\"small\"`.",
    ],
  },
  related: ["text", "page-header", "section-header"],
  visual: headingVisual,
});
