import * as React from "react";
import { GraduationCap } from "@/icons/glyphs/GraduationCap";
import { Grid2x2Plus } from "@/icons/glyphs/Grid2x2Plus";
import { HeartHandshake } from "@/icons/glyphs/HeartHandshake";
import { Megaphone } from "@/icons/glyphs/Megaphone";
import { Users } from "@/icons/glyphs/Users";
import { TemplateTile, type TemplateDefinition } from "@/components/templates";
import { defineEntry, definePlayground, type DocVisual } from "../types";

const VARIANTS = ["compact", "card", "row"] as const;
const TONES = ["brand", "positive", "warning", "negative", "neutral", "ai"] as const;

const CATALOG: readonly TemplateDefinition[] = [
  {
    id: "onboarding",
    label: "Onboarding",
    name: "Plan de onboarding",
    description: "Los primeros treinta días de quien entra: formación, acompañamiento y cierre.",
    meta: "4 elementos · Mes",
    icon: GraduationCap,
    tone: "brand",
    items: [
      { label: "Completar la ruta de inducción", weight: 40 },
      { label: "Cerrar la primera conversación con el jefe", weight: 30 },
      { label: "Entregar el equipo y los accesos", weight: 20 },
      { label: "Firmar la documentación de ingreso", weight: 10 },
    ],
  },
  {
    id: "clima",
    label: "Clima",
    name: "Encuesta de clima",
    description: "Favorabilidad, liderazgo y plan de acción por área.",
    meta: "3 elementos · Semestre",
    icon: Users,
    tone: "positive",
    items: [
      { label: "Subir la favorabilidad general", weight: 50 },
      { label: "Cerrar los planes de acción de cada área", weight: 30 },
      { label: "Llegar al 85 % de participación", weight: 20 },
    ],
  },
  {
    id: "servicio",
    label: "Servicio",
    name: "Servicio al cliente",
    description: "Satisfacción, tiempos de respuesta y resolución en primer contacto.",
    meta: "3 elementos · Trimestre",
    icon: HeartHandshake,
    tone: "warning",
    items: [
      { label: "Subir la satisfacción del cliente", weight: 40 },
      { label: "Reducir el tiempo de primera respuesta", weight: 35 },
      { label: "Resolver en el primer contacto", weight: 25 },
    ],
  },
  {
    id: "marketing",
    label: "Marketing",
    name: "Objetivos de marketing",
    description: "Demanda, costo de adquisición y presencia de marca.",
    meta: "3 elementos · Trimestre",
    icon: Megaphone,
    tone: "neutral",
    items: [
      { label: "Generar oportunidades calificadas", weight: 45 },
      { label: "Reducir el costo por oportunidad", weight: 35 },
      { label: "Lanzar la nueva marca de producto", weight: 20 },
    ],
  },
];

const MORE_TEMPLATE: TemplateDefinition = {
  id: "ver-mas",
  label: "Ver más plantillas",
  name: "Ver más plantillas",
  description: "Abre el catálogo completo.",
  meta: "Todo el catálogo",
  icon: Grid2x2Plus,
  tone: "neutral",
  items: [],
};

function PlaygroundDemo({
  variant,
  tone,
  dashed,
}: {
  variant: (typeof VARIANTS)[number];
  tone: (typeof TONES)[number];
  dashed: boolean;
}) {
  const [opened, setOpened] = React.useState<string | null>(null);
  const template: TemplateDefinition = { ...CATALOG[0], tone };
  return (
    <div className={variant === "compact" ? "w-full max-w-[260px]" : "w-full max-w-md"}>
      <TemplateTile
        template={template}
        variant={variant}
        dashed={dashed}
        onClick={() => setOpened(new Date().toLocaleTimeString())}
      />
      {opened && <p className="mt-3 text-xs text-text-muted">Abierta a las {opened}</p>}
    </div>
  );
}

function ShelfDemo() {
  const [picked, setPicked] = React.useState<string | null>(null);
  return (
    <div className="w-full space-y-3">
      <h3 className="text-[13px] font-semibold text-text-secondary">Empieza con una plantilla</h3>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {CATALOG.map((template) => (
          <TemplateTile
            key={template.id}
            template={template}
            onClick={() => setPicked(template.name)}
          />
        ))}
        <TemplateTile template={MORE_TEMPLATE} dashed onClick={() => setPicked("El catálogo")} />
      </div>
      {picked && <p className="text-xs text-text-muted">{picked} · abierta</p>}
    </div>
  );
}

function GalleryDemo() {
  return (
    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {CATALOG.map((template) => (
        <TemplateTile key={template.id} template={template} variant="card" onClick={() => {}} />
      ))}
    </div>
  );
}

function RowsDemo() {
  return (
    <div className="flex w-full flex-col gap-2">
      {CATALOG.map((template) => (
        <TemplateTile key={template.id} template={template} variant="row" onClick={() => {}} />
      ))}
    </div>
  );
}

function WeightsDemo() {
  const flat: TemplateDefinition = {
    ...CATALOG[1],
    id: "plano",
    name: "Tres líneas del mismo peso",
    meta: "3 elementos · iguales",
    tone: "brand",
    items: [
      { label: "Una", weight: 33 },
      { label: "Otra", weight: 33 },
      { label: "La tercera", weight: 34 },
    ],
  };
  const skewed: TemplateDefinition = {
    ...CATALOG[1],
    id: "desigual",
    name: "Una línea se lleva casi todo",
    meta: "3 elementos · desiguales",
    tone: "ai",
    items: [
      { label: "La que manda", weight: 80 },
      { label: "La segunda", weight: 15 },
      { label: "La última", weight: 5 },
    ],
  };
  return (
    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
      <TemplateTile template={flat} variant="card" onClick={() => {}} />
      <TemplateTile template={skewed} variant="card" onClick={() => {}} />
    </div>
  );
}

/* ── Ficha con el molde de Botón ───────────────────────────────────────────────────────── */

/** Plantillas de campaña de la barbería. Los iconos son glifos de @/icons/glyphs porque `TemplateDefinition.icon` es un GlyphIcon. */
const SHOP_TEMPLATES: readonly TemplateDefinition[] = [
  {
    id: "vuelve",
    label: "Que vuelva",
    name: "Clientes que no vuelven",
    description: "Un mensaje a quien pasó su ritmo de visitas, con un hueco sugerido.",
    meta: "3 pasos · 45 días",
    icon: Users,
    tone: "brand",
    items: [
      { label: "Mensaje con su barbero de siempre", weight: 50 },
      { label: "Recordatorio a los 7 días", weight: 30 },
      { label: "Descuento si no reserva", weight: 20 },
    ],
  },
  {
    id: "resena",
    label: "Reseñas",
    name: "Pedir reseña",
    description: "Al día siguiente de cobrar, solo a quien salió contento.",
    meta: "2 pasos · Cada cita",
    icon: HeartHandshake,
    tone: "positive",
    items: [
      { label: "Pregunta de satisfacción", weight: 60 },
      { label: "Enlace a Google", weight: 40 },
    ],
  },
  {
    id: "lanzamiento",
    label: "Lanzamiento",
    name: "Nuevo servicio",
    description: "Anuncia la limpieza facial a los clientes de barba.",
    meta: "2 pasos · Una vez",
    icon: Megaphone,
    tone: "warning",
    items: [
      { label: "Anuncio con la foto del servicio", weight: 70 },
      { label: "Recordatorio a la semana", weight: 30 },
    ],
  },
];

function TemplateShelf() {
  const [picked, setPicked] = React.useState<string | null>(null);
  return (
    <div className="w-full max-w-2xl space-y-3">
      <h3 className="text-[13px] font-semibold text-text-secondary">Empieza una campaña con una plantilla</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {SHOP_TEMPLATES.map((template) => (
          <TemplateTile key={template.id} template={template} onClick={() => setPicked(template.name)} />
        ))}
        <TemplateTile template={MORE_TEMPLATE} dashed onClick={() => setPicked("El catálogo completo")} />
      </div>
      <p key={picked ?? "none"} className="dos-rise text-xs text-text-muted">{picked ? `${picked} · abierta` : "Toca una plantilla para abrirla."}</p>
    </div>
  );
}

/** Dos plantillas en la misma rejilla: con la misma variante o mezcladas. */
function TileGrid({ mixed }: { mixed?: boolean }) {
  return (
    <div className="flex w-[260px] flex-col gap-2">
      <TemplateTile template={SHOP_TEMPLATES[0]} onClick={() => undefined} />
      <TemplateTile template={SHOP_TEMPLATES[1]} variant={mixed ? "row" : "compact"} onClick={() => undefined} />
    </div>
  );
}

/** La estantería con la ficha de «ver más»: una sola punteada, o todas. */
function DashedShelf({ allDashed }: { allDashed?: boolean }) {
  return (
    <div className="grid w-[300px] grid-cols-2 gap-2">
      {SHOP_TEMPLATES.slice(0, 3).map((template) => <TemplateTile key={template.id} template={template} dashed={allDashed} onClick={() => undefined} />)}
      <TemplateTile template={MORE_TEMPLATE} dashed onClick={() => undefined} />
    </div>
  );
}

const TILE_HISTORY_MOLD ={ date: "17 dic 2026", title: "Ficha con el molde de Botón", body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad." };

const templateTileVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La misma plantilla en tres formas, según la superficie. Toca una.",
    items: [
      { id: "compact", label: "compact", note: "Fila con nombre y medida: para una estantería en la página.", code: '<TemplateTile template={…} onClick={…} />', render: () => <div className="w-[240px]"><TemplateTile template={SHOP_TEMPLATES[0]} onClick={() => undefined} /></div> },
      { id: "card", label: "card", note: "Portada degradada, nombre, para qué sirve y medida: para una galería.", code: 'variant="card"', render: () => <div className="w-[200px]"><TemplateTile template={SHOP_TEMPLATES[1]} variant="card" onClick={() => undefined} /></div> },
      { id: "row", label: "row", note: "A todo lo ancho, para recorrer muchas.", code: 'variant="row"', render: () => <div className="w-[440px] shrink-0"><TemplateTile template={SHOP_TEMPLATES[2]} variant="row" onClick={() => undefined} /></div> },
      { id: "dashed", label: "dashed", note: "La ficha que abre el catálogo completo.", code: "dashed", render: () => <div className="w-[240px]"><TemplateTile template={MORE_TEMPLATE} dashed onClick={() => undefined} /></div> },
    ],
  },
  anatomy: {
    lead: "La miniatura se dibuja con divs y tokens: sigue al tema.",
    render: () => <div className="w-[240px]"><TemplateTile template={SHOP_TEMPLATES[0]} variant="card" onClick={() => undefined} /></div>,
    marks: [
      "La portada: degradado del tono y las líneas de la plantilla con su peso.",
      "El icono de la plantilla.",
      "El nombre y para qué sirve.",
      "La medida (meta) que escribe quien tiene el dato.",
    ],
    parts: ["button > span:first-child", "button > span:first-child span[aria-hidden]", "button > span:nth-child(2)", "button > span:nth-child(2) > span:last-child"],
  },
  cases: {
    lead: "El tono hace que la estantería se lea por color antes que por nombre.",
    items: TONES.map((tone) => ({
      id: tone,
      label: tone,
      note: tone === "ai" ? "Reservado para lo que de verdad es IA." : `tone="${tone}"`,
      code: `tone: "${tone}"`,
      render: () => <div className="w-[220px]"><TemplateTile template={{ ...SHOP_TEMPLATES[0], tone }} variant="card" onClick={() => undefined} /></div>,
    })),
  },
  states: {
    items: [
      { id: "rest", label: "Reposo", render: () => <div className="w-[240px]"><TemplateTile template={SHOP_TEMPLATES[0]} onClick={() => undefined} /></div> },
      { id: "focus", label: "Foco", note: "El anillo de foco rodea la ficha entera.", render: () => <div className="w-[240px] rounded-xl ring-2 ring-ring ring-offset-2 ring-offset-background"><TemplateTile template={SHOP_TEMPLATES[0]} onClick={() => undefined} /></div> },
    ],
  },
  inAction: { lead: "Empezar una campaña de Fidelización desde una plantilla; la punteada abre el catálogo.", hint: "Abre una plantilla", render: () => <TemplateShelf /> },
  keyboard: [
    { key: "Tab", does: "pasa de una ficha a la siguiente" },
    { key: "Enter / Espacio", does: "abre la plantilla enfocada" },
  ],
  checks: [
    { id: "tone", title: "Un tono por plantilla", detail: "El color ordena la estantería; ai solo para IA.", code: 'tone: "positive"' },
    { id: "meta", title: "meta con la medida real", detail: "«3 pasos · 45 días»: el sistema no sabe contarlo.", code: 'meta: "3 pasos · 45 días"' },
    { id: "one-variant", title: "Una variante por rejilla", detail: "No mezcles compact, card y row.", code: 'variant="card"' },
    { id: "dashed", title: "dashed solo para «ver más»", detail: "Una sola, al final.", code: "<TemplateTile dashed />" },
    { id: "name", title: "El nombre se lee", detail: "El botón toma su nombre del texto de la ficha.", code: 'name: "Pedir reseña"' },
  ],
  rules: [
    {
      title: "ai solo para lo que es IA",
      bad: { note: "«Pedir reseña» con el degradado de IA: promete algo que no hace.", render: () => <div className="w-[200px]"><TemplateTile template={{ ...SHOP_TEMPLATES[1], tone: "ai" }} variant="card" onClick={() => undefined} /></div> },
      good: { note: "Su tono propio, positive: el de IA queda para la IA de verdad.", render: () => <div className="w-[200px]"><TemplateTile template={SHOP_TEMPLATES[1]} variant="card" onClick={() => undefined} /></div> },
    },
    {
      title: "Una variante por rejilla",
      bad: { note: "compact y row juntas: dos alturas y dos lecturas en la misma lista.", render: () => <TileGrid mixed /> },
      good: { note: "Todas compact: la estantería se recorre de un vistazo.", render: () => <TileGrid /> },
    },
    {
      title: "dashed solo para «ver más»",
      bad: { note: "Todas punteadas: ya no se sabe cuál abre el catálogo.", render: () => <DashedShelf allDashed /> },
      good: { note: "Una sola punteada, al final, para el catálogo completo.", render: () => <DashedShelf /> },
    },
  ],
  history: [
    TILE_HISTORY_MOLD,
    { date: "22 sep 2026", title: "Nace TemplateTile", body: "La ficha de plantilla en tres variantes, con miniatura hecha de tokens." },
  ],
};

export const templateTileEntry = defineEntry({
  id: "template-tile",
  name: "TemplateTile",
  group: "selection",
  description:
    "La ficha de una plantilla: fondo degradado en su tono y una miniatura que dibuja sus líneas con barras de peso. Lleva la insignia clavada en una esquina, y debajo el nombre y la medida. La miniatura se dibuja con divs y tokens, así que hereda el tema y el modo claro/oscuro sin existir en dos versiones.",
  importPath: 'import { TemplateTile } from "@/components/templates"',
  sourcePath: "src/components/templates/TemplateTile.tsx",
  status: "stable",
  tags: ["card", "template", "tone"],
  playground: definePlayground({
    controls: {
      variant: { type: "select", label: "Variante", options: VARIANTS, default: "compact" },
      tone: { type: "select", label: "Tono", options: TONES, default: "brand" },
      dashed: { type: "boolean", label: "Punteada (ver más)", default: false },
    },
    render: ({ variant, tone, dashed }) => (
      <PlaygroundDemo
        variant={variant as (typeof VARIANTS)[number]}
        tone={tone as (typeof TONES)[number]}
        dashed={dashed}
      />
    ),
    code: ({ variant, tone, dashed }) => {
      const attrs = [variant !== "compact" ? `variant="${variant}"` : "", dashed ? "dashed" : ""]
        .filter(Boolean)
        .join(" ");
      return `const plantilla = {
  id: "onboarding",
  label: "Onboarding",
  name: "Plan de onboarding",
  description: "Los primeros treinta días de quien entra.",
  meta: "4 elementos · Mes",
  icon: GraduationCap,
  tone: "${tone}",
  items: [
    { label: "Completar la ruta de inducción", weight: 40 },
    { label: "Cerrar la primera conversación con el jefe", weight: 30 },
    { label: "Entregar el equipo y los accesos", weight: 20 },
    { label: "Firmar la documentación de ingreso", weight: 10 },
  ],
};

<TemplateTile template={plantilla} onClick={abrir}${attrs ? ` ${attrs}` : ""} />`;
    },
  }),
  examples: [
    {
      id: "shelf",
      title: "La estantería de una página",
      description:
        "La variante compacta: una fila de atajos con una ficha punteada al final que abre el catálogo completo.",
      layout: "stretch",
      code: `<div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
  {plantillas.map((plantilla) => (
    <TemplateTile key={plantilla.id} template={plantilla} onClick={() => usar(plantilla)} />
  ))}
  <TemplateTile template={verMas} dashed onClick={abrirCatalogo} />
</div>`,
      render: () => <ShelfDemo />,
    },
    {
      id: "gallery",
      title: "Galería con portada",
      description:
        "La variante card lleva el degradado en la portada de la miniatura y deja la ficha en superficie limpia. Así la portada destaca contra ella.",
      layout: "stretch",
      code: `<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
  {plantillas.map((plantilla) => (
    <TemplateTile key={plantilla.id} template={plantilla} variant="card" onClick={() => abrir(plantilla)} />
  ))}
</div>`,
      render: () => <GalleryDemo />,
    },
    {
      id: "rows",
      title: "Filas a todo lo ancho",
      description:
        "La variante row cambia la luz del degradado por un barrido de izquierda a derecha. En una fila larga, una luz de esquina se apaga al tercio del camino.",
      layout: "stretch",
      code: `<div className="flex flex-col gap-2">
  {plantillas.map((plantilla) => (
    <TemplateTile key={plantilla.id} template={plantilla} variant="row" onClick={() => abrir(plantilla)} />
  ))}
</div>`,
      render: () => <RowsDemo />,
    },
    {
      id: "weights",
      title: "El peso se ve antes de leerse",
      description:
        "Las barras se dibujan en proporción a la línea que más pesa, no sobre un total fijo. Así un reparto plano y uno desigual se distinguen de un vistazo.",
      layout: "stretch",
      code: `const desigual = { ...plantilla, items: [
  { label: "La que manda", weight: 80 },
  { label: "La segunda", weight: 15 },
  { label: "La última", weight: 5 },
] };

<TemplateTile template={desigual} variant="card" onClick={abrir} />`,
      render: () => <WeightsDemo />,
    },
  ],
  props: [
    {
      name: "template",
      type: "TemplateDefinition",
      description:
        "La plantilla: id, label, name, description, meta, icon, tone e items (label y weight de cada línea).",
    },
    {
      name: "variant",
      type: '"compact" | "card" | "row"',
      default: '"compact"',
      description:
        "compact: fila con nombre y medida. card: portada degradada, nombre, para qué sirve y medida. row: fila a todo lo ancho.",
    },
    { name: "onClick", type: "() => void", description: "Qué hace la ficha al pulsarse." },
    {
      name: "dashed",
      type: "boolean",
      default: "false",
      description: "Ficha de «ver más»: contorno punteado, el icono solo, sin degradado ni insignia.",
    },
    { name: "className", type: "string", description: "Clases para el botón exterior." },
  ],
  choose: {
    when: ["Se muestra una plantilla que la persona puede abrir o usar."],
    instead: [
      { need: "Es una opción sin contenido que retratar", use: "card-selection" },
      { need: "Es una cifra", use: "metric-card" },
      { need: "Hay que mostrar el catálogo entero", use: "template-catalog-drawer" },
    ],
  },
  guidelines: {
    do: [
      "Da a cada plantilla el tono que le corresponda: la estantería se lee por color antes que por nombre.",
      "Escribe meta con la medida real de la plantilla («3 elementos · Trimestre»): el sistema no sabe contar lo que no es suyo.",
      "Dale un nombre corto: en el teléfono, `compact` y `row` tienen una sola línea.",
      "Usa compact en una página, card en una galería que se abre y row para recorrer muchas de un vistazo.",
      "Reserva dashed para la ficha que abre el catálogo completo.",
    ],
    dont: [
      "No uses imágenes ni ilustraciones en la miniatura: se dibuja con divs y tokens para que siga al tema.",
      "No mezcles las tres variantes en la misma rejilla; elige una por superficie.",
      "No le pongas el tono ai a una plantilla cualquiera: su degradado está reservado para lo que de verdad es IA.",
    ],
  },
  visual: templateTileVisual,
  related: ["template-catalog-drawer", "selectable-card", "option-tile", "drawer-shell"],
});
