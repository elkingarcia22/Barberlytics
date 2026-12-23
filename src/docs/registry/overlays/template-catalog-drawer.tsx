import * as React from "react";
import { Cake } from "@/icons/glyphs/Cake";
import { CalendarCheck } from "@/icons/glyphs/CalendarCheck";
import { ClipboardList } from "@/icons/glyphs/ClipboardList";
import { MessageCircle } from "@/icons/glyphs/MessageCircle";
import { Scissors } from "@/icons/glyphs/Scissors";
import { Star } from "@/icons/glyphs/Star";
import { Store } from "@/icons/glyphs/Store";
import { Wallet } from "@/icons/glyphs/Wallet";
import {
  TemplateCatalogDrawer,
  type TemplateDefinition,
  type TemplateGroup,
} from "@/components/templates";
import { Button } from "@/components/ui/button";
import { defineEntry, definePlayground } from "../types";
import { templateCatalogDrawerVisual } from "./visuals";

const FREQUENT: TemplateDefinition = {
  id: "frecuente",
  label: "Cliente frecuente",
  name: "Cliente frecuente",
  description: "Cada cinco visitas, la sexta va por la casa.",
  meta: "3 reglas · 1 mes",
  icon: Star,
  tone: "brand",
  featured: true,
  pitch: "Es la que más usan las barberías como la tuya.",
  items: [
    { label: "Cuenta las visitas", weight: 5, hint: "Suma una con cada cita cobrada." },
    { label: "Avisa en la cuarta", weight: 3, hint: "Un mensaje al salir." },
    { label: "Regala la sexta", weight: 2 },
  ],
};

const PACKAGE: TemplateDefinition = {
  id: "paquete",
  label: "Paquete de cortes",
  name: "Paquete de cuatro cortes",
  description: "Paga tres y lleva cuatro.",
  meta: "4 cortes · 3 meses",
  icon: Scissors,
  tone: "positive",
  items: [
    { label: "Corte clásico", weight: 4 },
    { label: "Lavado", weight: 1 },
  ],
};

const COME_BACK: TemplateDefinition = {
  id: "volver",
  label: "Te extrañamos",
  name: "Mensaje a quien dejó de venir",
  description: "Invita a volver después de 45 días.",
  meta: "1 mensaje",
  icon: MessageCircle,
  tone: "neutral",
  items: [
    { label: "Saludo", weight: 2 },
    { label: "Enlace para reservar", weight: 3 },
  ],
};

const BIRTHDAY: TemplateDefinition = {
  id: "cumple",
  label: "Cumpleaños",
  name: "Saludo de cumpleaños",
  description: "Un mensaje el día de su cumpleaños.",
  meta: "1 mensaje",
  icon: Cake,
  tone: "warning",
  items: [
    { label: "Saludo", weight: 3 },
    { label: "Regalo", weight: 2 },
  ],
};

const OPENING: TemplateDefinition = {
  id: "apertura",
  label: "Apertura",
  name: "Apertura de la sucursal",
  description: "Lo que se revisa antes del primer cliente.",
  meta: "3 tareas · Diario",
  icon: CalendarCheck,
  tone: "positive",
  items: [
    { label: "Revisar la agenda del día", weight: 5 },
    { label: "Desinfectar máquinas y navajas", weight: 3 },
    { label: "Contar la base de la caja", weight: 2 },
  ],
};

const CLOSING: TemplateDefinition = {
  id: "cierre",
  label: "Cierre de caja",
  name: "Cierre de caja",
  description: "Lo cobrado, las propinas y lo que falta.",
  meta: "3 tareas · Diario",
  icon: Wallet,
  tone: "negative",
  items: [
    { label: "Cuadrar efectivo y tarjeta", weight: 5 },
    { label: "Anotar las propinas", weight: 3 },
    { label: "Cobrar las citas pendientes", weight: 2 },
  ],
};

const SHORTCUTS = [FREQUENT, COME_BACK, BIRTHDAY];

const GROUPS: readonly TemplateGroup[] = [
  {
    id: "loyalty",
    label: "Para que vuelvan",
    description: "Paquetes y membresías.",
    icon: Star,
    templates: [FREQUENT, PACKAGE],
  },
  {
    id: "messages",
    label: "Mensajes",
    description: "Lo que se le escribe a cada cliente.",
    icon: MessageCircle,
    templates: [COME_BACK, BIRTHDAY],
  },
  {
    id: "daily",
    label: "Cada día",
    description: "Las tareas para abrir y cerrar.",
    icon: Store,
    templates: [OPENING, CLOSING],
  },
];

const SINGLE_GROUP: readonly TemplateGroup[] = [
  { id: "todas", label: "Todas las plantillas", templates: [FREQUENT, PACKAGE, COME_BACK, BIRTHDAY] },
];

const SURVEYS: readonly TemplateGroup[] = [
  {
    id: "visit",
    label: "Después de la cita",
    icon: ClipboardList,
    templates: [
      {
        id: "corte",
        label: "Cómo quedó el corte",
        name: "Cómo quedó el corte",
        description: "Tres preguntas al salir de la silla.",
        meta: "3 preguntas · 1 min",
        icon: ClipboardList,
        tone: "brand",
        featured: true,
        pitch: "Es corta: casi todos la terminan.",
        items: [
          { label: "¿Quedó como lo pediste?", weight: 5 },
          { label: "¿Te atendieron a tiempo?", weight: 3 },
          { label: "¿Volverías con tu barbero?", weight: 2 },
        ],
      },
      {
        id: "sucursal",
        label: "La sucursal",
        name: "Cómo viste la sucursal",
        description: "Limpieza, música y espera.",
        meta: "3 preguntas · 1 min",
        icon: Store,
        tone: "neutral",
        items: [
          { label: "Limpieza", weight: 4 },
          { label: "Espera", weight: 4 },
          { label: "Música", weight: 2 },
        ],
      },
    ],
  },
];

function PlaygroundDemo({ deepLink }: { deepLink: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [used, setUsed] = React.useState<string | null>(null);
  return (
    <div className="flex flex-col items-center gap-3">
      <Button onClick={() => setOpen(true)}>Ver plantillas</Button>
      <TemplateCatalogDrawer
        open={open}
        onOpenChange={setOpen}
        groups={GROUPS}
        initialTemplateId={deepLink ? "cumple" : null}
        onUseTemplate={(template) => {
          setUsed(template.name);
          setOpen(false);
        }}
      />
      {used && <p className="text-xs text-text-muted">Se usó «{used}»</p>}
    </div>
  );
}

function SingleGroupDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="flex flex-col items-center gap-3">
      <Button variant="outline" onClick={() => setOpen(true)}>
        Catálogo sin estantes
      </Button>
      <TemplateCatalogDrawer
        open={open}
        onOpenChange={setOpen}
        groups={SINGLE_GROUP}
        onUseTemplate={() => setOpen(false)}
      />
    </div>
  );
}

function DeepLinkDemo() {
  const [openId, setOpenId] = React.useState<string | null>(null);
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap justify-center gap-2">
        {SHORTCUTS.map((template) => (
          <Button key={template.id} variant="outline" onClick={() => setOpenId(template.id)}>
            {template.label}
          </Button>
        ))}
      </div>
      <TemplateCatalogDrawer
        open={openId !== null}
        onOpenChange={(next) => !next && setOpenId(null)}
        groups={GROUPS}
        initialTemplateId={openId}
        onUseTemplate={() => setOpenId(null)}
      />
    </div>
  );
}

function CustomTextsDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="flex flex-col items-center gap-3">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Elegir una encuesta
      </Button>
      <TemplateCatalogDrawer
        open={open}
        onOpenChange={setOpen}
        groups={SURVEYS}
        title="Encuestas listas"
        description="Cada una trae sus preguntas escritas y lo que pesa cada una en el resultado."
        onUseTemplate={() => setOpen(false)}
      />
    </div>
  );
}

export const templateCatalogDrawerEntry = defineEntry({
  id: "template-catalog-drawer",
  name: "TemplateCatalogDrawer",
  group: "overlays",
  description:
    "El catálogo de plantillas en un panel: galería por estantes con buscador y dos vistas, y una plantilla destacada arriba. Un paso más adentro está la ficha con las líneas que trae, su peso dibujado y una fila de alternativas. Usa las mismas TemplateTile que van en la página, así que la plantilla que alguien reconoció fuera es la que reconoce dentro.",
  importPath: 'import { TemplateCatalogDrawer } from "@/components/templates"',
  sourcePath: "src/components/templates/TemplateCatalogDrawer.tsx",
  status: "stable",
  tags: ["drawer", "catalog", "template"],
  playground: definePlayground({
    controls: {
      deepLink: { type: "boolean", label: "Abrir en una ficha", default: false },
    },
    render: ({ deepLink }) => <PlaygroundDemo deepLink={deepLink} />,
    code: ({ deepLink }) => `const [open, setOpen] = React.useState(false);

<TemplateCatalogDrawer
  open={open}
  onOpenChange={setOpen}
  groups={estantes}${deepLink ? '\n  initialTemplateId="cumple"' : ""}
  onUseTemplate={(plantilla) => {
    crearDesde(plantilla);
    setOpen(false);
  }}
/>`,
  }),
  examples: [
    {
      id: "deep-link",
      title: "Desde la estantería a la ficha",
      description:
        "Un atajo de fuera abre el panel directamente en la plantilla que señala; el estado se lee en cada apertura, así que cada botón cae en la suya.",
      code: `const [openId, setOpenId] = React.useState<string | null>(null);

<TemplateCatalogDrawer
  open={openId !== null}
  onOpenChange={(next) => !next && setOpenId(null)}
  groups={estantes}
  initialTemplateId={openId}
  onUseTemplate={usar}
/>`,
      render: () => <DeepLinkDemo />,
    },
    {
      id: "single-group",
      title: "Catálogo sin estantes",
      description:
        "Con un solo grupo la galería se dibuja sin su cabecera: no hay nada que distinguir de nada.",
      code: `<TemplateCatalogDrawer
  open={open}
  onOpenChange={setOpen}
  groups={[{ id: "todas", label: "Todas las plantillas", templates }]}
  onUseTemplate={usar}
/>`,
      render: () => <SingleGroupDemo />,
    },
    {
      id: "custom-texts",
      title: "Otro dominio, mismo panel",
      description:
        "El panel no sabe de qué son las líneas de una plantilla. Cambiando title y description sirve para encuestas.",
      code: `<TemplateCatalogDrawer
  open={open}
  onOpenChange={setOpen}
  groups={encuestas}
  title="Encuestas listas"
  description="Cada una trae sus preguntas escritas y lo que pesa cada una en el resultado."
  onUseTemplate={usar}
/>`,
      render: () => <CustomTextsDemo />,
    },
  ],
  props: [
    { name: "open", type: "boolean", description: "Si el panel está abierto." },
    { name: "onOpenChange", type: "(open: boolean) => void", description: "Cambio de apertura." },
    {
      name: "groups",
      type: "readonly TemplateGroup[]",
      description:
        "El catálogo, por estantes: id, label, description, icon y templates de cada uno. Con un solo estante la cabecera no se dibuja.",
    },
    {
      name: "onUseTemplate",
      type: "(template: TemplateDefinition) => void",
      description:
        "Adelante con la plantilla. Qué signifique «usarla» lo decide quien monta el panel; cerrarlo también.",
    },
    {
      name: "initialTemplateId",
      type: "string | null",
      description:
        "Abre directamente en esa ficha en vez de en la galería. Se vuelve a leer en cada apertura.",
    },
    { name: "title", type: "string", default: '"Empieza con una plantilla"', description: "Título del panel." },
    { name: "description", type: "string", description: "Subtítulo del panel." },
  ],
  choose: {
    when: ["Se elige entre muchas plantillas agrupadas por tema, viendo qué trae cada una."],
    instead: [
      { need: "Son dos o tres opciones", use: "card-selection" },
      { need: "Es una sola plantilla en la página", use: "template-tile" },
    ],
    pitfalls: ["`initialTemplateId` se lee en cada apertura: si el atajo cambia, pásalo actualizado."],
  },
  guidelines: {
    do: [
      "Marca una plantilla con featured y escríbele un pitch: una rejilla de fichas iguales deja la primera decisión entera en manos de quien mira.",
      "Rellena el hint de cada línea cuando el nombre no baste: la ficha es donde se decide si la plantilla vale.",
      "Cierra el panel desde onUseTemplate, cuando ya sepas que la acción salió bien.",
      "Agrupa por categorías de verdad: dentro de un estante las plantillas tienen que competir entre sí.",
    ],
    dont: [
      "No dupliques el catálogo entre la página y el panel: pásale los mismos datos a los dos.",
      "No metas la lógica del dominio aquí; el panel solo sabe de líneas con nombre y peso.",
    ],
  },
  visual: templateCatalogDrawerVisual,
  related: ["template-tile", "drawer-shell", "drawer-section", "card-selection"],
});
