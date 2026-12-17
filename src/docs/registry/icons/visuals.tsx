import * as React from "react";
import { GlassIcon, ThemaIcon, type GlassTone, type IconName } from "@/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../types";

/** Las fichas de ThemaIcon y GlassIcon con el molde de Botón, con los conceptos de la barbería. */

const MOLDE = { date: "17 dic 2026", title: "Ficha con el molde de Botón", body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad." } as const;

function Pin({ n, className }: { n: number; className?: string }) {
  return <span aria-hidden className={cn("absolute z-raised flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-premium", className)}>{n}</span>;
}

/* ── ThemaIcon ─────────────────────────────────────────────────────────────────────────── */

const STATUS = [
  { name: "success", tone: "positive", text: "Pagada" },
  { name: "warning", tone: "warning", text: "Por confirmar" },
  { name: "error", tone: "negative", text: "No asistió" },
] as const;

function AgendaRow() {
  const [pinned, setPinned] = React.useState(false);
  return (
    <div className="w-full max-w-md rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <ThemaIcon name="barberChair" tone="primary" />
          <div>
            <p className="text-sm font-semibold text-text-primary">Mateo Rojas · 10:30</p>
            <p className="flex items-center gap-1.5 text-xs text-text-muted"><ThemaIcon name="scissors" size="xs" tone="muted" />Fade bajo + barba</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" aria-label={pinned ? "Soltar la cita" : "Fijar la cita"} aria-pressed={pinned} onClick={() => setPinned((value) => !value)}>
          <ThemaIcon name="flag" tone={pinned ? "primary" : "muted"} />
        </Button>
      </div>
      <ul className="mt-4 flex flex-col gap-2">
        {STATUS.map((status) => (
          <li key={status.text} className="flex items-center gap-2 text-sm text-text-secondary">
            <ThemaIcon name={status.name} size="sm" tone={status.tone} />
            {status.text}
          </li>
        ))}
      </ul>
      <p key={String(pinned)} className="dos-rise mt-3 text-xs text-text-muted">{pinned ? "Fijada: no se mueve al reacomodar." : "El icono de la bandera lleva aria-label y aria-pressed."}</p>
    </div>
  );
}

/** Los estados de la agenda; `withText` decide si la palabra acompaña al color. */
function StatusList({ withText }: { withText: boolean }) {
  return (
    <ul className="flex w-[220px] flex-col gap-2">
      {STATUS.map((status, index) => (
        <li key={status.text} className="flex items-center gap-2 text-sm text-text-secondary">
          <ThemaIcon name={withText ? status.name : "info"} size="sm" tone={status.tone} />
          <span className="text-text-primary">{["Julián Torres", "Santiago Pérez", "Andrés Gómez"][index]}</span>
          {withText && <span className="ml-auto text-xs">{status.text}</span>}
        </li>
      ))}
    </ul>
  );
}

/** Una línea de la cita con su icono a la talla dada. */
function ClockLine({ size }: { size: "sm" | "xl" }) {
  return (
    <p className="flex w-[220px] items-center gap-1.5 text-sm text-text-secondary">
      <ThemaIcon name="clock" size={size} tone="muted" />
      10:30 · Fade bajo con Mateo
    </p>
  );
}

export const themaIconVisual: DocVisual = {
  variants: {
    lead: "El mismo componente, según lo que diga el icono. Toca uno.",
    items: [
      { id: "decorative", label: "Junto a texto", note: "Decorativo por defecto: aria-hidden, el texto ya lo dice.", code: '<ThemaIcon name="clock" size="sm" tone="muted" /> 10:30', render: () => <span className="flex items-center gap-1.5 text-sm text-text-secondary"><ThemaIcon name="clock" size="sm" tone="muted" />10:30 · 45 min</span> },
      { id: "meaning", label: "Con significado", note: "decorative={false} y label: el icono solo dice algo.", code: '<ThemaIcon name="warning" tone="warning" decorative={false} label="Sin confirmar" />', render: () => <ThemaIcon name="warning" tone="warning" decorative={false} label="Sin confirmar" /> },
      { id: "button", label: "En un botón", note: "El nombre va en el botón (aria-label); el icono, decorativo.", code: '<Button size="icon" aria-label="Fijar la cita"><ThemaIcon name="flag" /></Button>', render: () => <Button variant="outline" size="icon" aria-label="Fijar la cita"><ThemaIcon name="flag" /></Button> },
      { id: "ai", label: "La IA", note: "sparkles dibuja el orbe de Clipper, no un destello.", code: '<ThemaIcon name="sparkles" />', render: () => <ThemaIcon name="sparkles" size="lg" /> },
    ],
  },
  anatomy: {
    lead: "Un nombre del registro, una talla y un tono; el proveedor no aparece.",
    render: () => (
      <div className="relative flex items-center gap-3 px-10 py-8">
        <ThemaIcon name="scissors" size="xl" tone="primary" />
        <code className="font-mono text-xs text-text-secondary">name=&quot;scissors&quot; size=&quot;xl&quot; tone=&quot;primary&quot;</code>
        <Pin n={1} className="left-2 top-3" />
        <Pin n={2} className="bottom-3 left-12" />
        <Pin n={3} className="right-2 top-3" />
      </div>
    ),
    marks: ["El nombre semántico del registro (`iconRegistry.ts`), hoy Hugeicons con trazo 1,5.", "La talla: xs 14, sm 16, md 24, lg 32, xl 40 px.", "El tono: un token del sistema que sigue al tema y al modo."],
  },
  sizes: {
    lead: "Tallas de camiseta. Pasa por encima para medirlas.",
    items: ([["xs", "Dentro de un caption"], ["sm", "Botones y texto 14"], ["md", "Por defecto"], ["lg", "Cabeceras"], ["xl", "Estados vacíos pequeños"]] as const).map(([size, note]) => ({ id: size, label: size, note, render: () => <ThemaIcon name="barberChair" size={size} /> })),
  },
  cases: {
    lead: "Los tonos dicen qué pasa; el texto lo repite.",
    items: [
      { id: "status", label: "Estado de la cita", note: "positive, warning y negative con su palabra al lado.", code: '<ThemaIcon name="success" size="sm" tone="positive" /> Pagada', render: () => <div className="flex flex-col gap-1.5">{STATUS.map((status) => <span key={status.text} className="flex items-center gap-2 text-sm text-text-secondary"><ThemaIcon name={status.name} size="sm" tone={status.tone} />{status.text}</span>)}</div> },
      { id: "inverse", label: "Sobre el primario", note: "tone=\"inverse\" dentro de una superficie de marca.", code: '<ThemaIcon name="cashRegister" tone="inverse" />', render: () => <span className="flex size-12 items-center justify-center rounded-2xl bg-primary"><ThemaIcon name="cashRegister" tone="inverse" /></span> },
    ],
  },
  inAction: { lead: "Una cita en la agenda: iconos que acompañan texto y uno que actúa solo, con su nombre.", hint: "Fija la cita", render: () => <AgendaRow /> },
  rules: [
    {
      title: "El color no es el único aviso",
      bad: { note: "Tres círculos de colores: quien no distingue el rojo no sabe quién faltó.", render: () => <StatusList withText={false} /> },
      good: { note: "Cada estado con su glifo propio y su palabra.", render: () => <StatusList withText /> },
    },
    {
      title: "La talla va con el texto",
      bad: { note: "Un icono xl junto a texto de 14: grita más que la hora.", render: () => <ClockLine size="xl" /> },
      good: { note: "sm junto a texto de 14: acompaña sin tapar.", render: () => <ClockLine size="sm" /> },
    },
  ],
  checks: [
    { id: "decorative", title: "Decorativo si el texto ya lo dice", detail: "Por defecto aria-hidden: no lo dupliques con un label.", code: '<ThemaIcon name="clock" />' },
    { id: "meaning", title: "Si dice algo solo, que tenga nombre", detail: "decorative={false} con label en español.", code: 'decorative={false} label="Sin confirmar"' },
    { id: "button", title: "Botón de solo icono con aria-label", detail: "El nombre va en el botón, no en el icono.", code: '<Button size="icon" aria-label="Fijar la cita">' },
    { id: "color", title: "El color no es el único aviso", detail: "Verde, ámbar y rojo llevan su palabra.", code: '<ThemaIcon tone="negative" /> No asistió' },
    { id: "registry", title: "Solo del registro", detail: "Nada de importar del proveedor: si falta un concepto, se añade a iconRegistry.ts.", code: 'import { ThemaIcon } from "@/icons"' },
  ],
  history: [
    MOLDE,
    { date: "9 oct 2026", title: "sparkles es el orbe", body: "La IA se dibuja con el orbe de Clipper en todo el sistema." },
    { date: "20 sep 2026", title: "Nace ThemaIcon", body: "El envoltorio único de iconos, por nombre semántico y con tonos del sistema." },
  ],
};

/* ── GlassIcon ─────────────────────────────────────────────────────────────────────────── */

const SHORTCUTS: readonly { name: IconName; tone: GlassTone; title: string; body: string }[] = [
  { name: "appointment", tone: "brand", title: "Agenda", body: "14 citas hoy" },
  { name: "cashRegister", tone: "green", title: "Caja", body: "Abierta desde 8:00" },
  { name: "loyalClients", tone: "violet", title: "Clientes", body: "5 por volver" },
  { name: "payroll", tone: "amber", title: "Nómina", body: "Se paga el viernes" },
];

/** Los atajos del inicio, con o sin su nombre escrito. */
function ShortcutGrid({ withText }: { withText: boolean }) {
  return (
    <div className="grid w-[260px] grid-cols-4 gap-2">
      {SHORTCUTS.map((item) => (
        <div key={item.title} className="flex flex-col items-center gap-1 text-center">
          <GlassIcon name={item.name} tone={item.tone} size={48} />
          {withText && <span className="text-xs font-semibold text-text-primary">{item.title}</span>}
        </div>
      ))}
    </div>
  );
}

function HomeShortcuts() {
  const [active, setActive] = React.useState<string>("Agenda");
  return (
    <div className="w-full max-w-lg rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <p className="text-sm font-semibold text-text-primary">Buenos días, Daniela</p>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {SHORTCUTS.map((item) => (
          <button
            key={item.title}
            type="button"
            aria-pressed={active === item.title}
            onClick={() => setActive(item.title)}
            className={cn(
              "flex flex-col items-center gap-2 rounded-2xl border p-3 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active === item.title ? "border-primary/40 bg-primary/5" : "border-border/60 hover:bg-muted/50"
            )}
          >
            <GlassIcon name={item.name} tone={item.tone} size={48} />
            <span className="text-sm font-semibold text-text-primary">{item.title}</span>
            <span className="text-xs text-text-muted">{item.body}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export const glassIconVisual: DocVisual = {
  variants: {
    lead: "Un tono por concepto, siempre con texto al lado. Toca uno.",
    items: SHORTCUTS.map((item) => ({ id: item.tone, label: item.tone, note: `${item.title}: ${item.body}.`, code: `<GlassIcon name="${item.name}" tone="${item.tone}" />`, render: () => <GlassIcon name={item.name} tone={item.tone} /> })),
  },
  anatomy: {
    lead: "Dos capas de cristal, un brillo y el glifo del registro en blanco.",
    render: () => (
      <div className="relative px-8 py-6">
        <GlassIcon name="barberChair" tone="brand" size={96} />
        <Pin n={1} className="-left-1 bottom-6" />
        <Pin n={2} className="right-2 top-4" />
        <Pin n={3} className="left-1/2 top-1/2 -translate-x-1/2 translate-y-4" />
      </div>
    ),
    marks: ["La capa de atrás: un squircle con el gradiente del tono.", "La de delante, de cristal, con el brillo de arriba.", "El glifo del registro en blanco, el mismo que usa ThemaIcon."],
  },
  sizes: {
    items: ([[48, "Atajos y listas"], [64, "Por defecto, indicadores"], [96, "Estados vacíos"]] as const).map(([size, note]) => ({ id: String(size), label: String(size), note, render: () => <GlassIcon name="scissors" tone="brand" size={size} /> })),
  },
  inAction: { lead: "Los atajos del inicio: cada uno con su vidrio y su nombre escrito.", hint: "Elige un atajo", render: () => <HomeShortcuts /> },
  rules: [
    {
      title: "Siempre con texto",
      bad: { note: "Cuatro vidrios sin nombre: hay que adivinar cuál es Caja y cuál Nómina.", render: () => <ShortcutGrid withText={false} /> },
      good: { note: "El nombre escrito debajo de cada uno.", render: () => <ShortcutGrid withText /> },
    },
    {
      title: "No en línea",
      bad: { note: "Un vidrio de 48 dentro de un botón: lo deforma y roba la atención.", render: () => <Button variant="outline" className="h-auto py-1.5"><GlassIcon name="appointment" tone="brand" size={48} />Agendar cita</Button> },
      good: { note: "En botones y texto va ThemaIcon.", render: () => <Button variant="outline"><ThemaIcon name="calendarAdd" />Agendar cita</Button> },
    },
  ],
  checks: [
    { id: "text", title: "Siempre con texto", detail: "Sin label es decorativa (aria-hidden): el nombre va escrito al lado.", code: "<GlassIcon name=\"appointment\" />\n<span>Agenda</span>" },
    { id: "label", title: "Sola, con label", detail: "Si no hay texto cerca, label la nombra (role=img).", code: 'label="Agenda"' },
    { id: "tone", title: "Un tono por concepto", detail: "Caja siempre verde, Agenda siempre de marca: no los cambies por pantalla.", code: 'tone="green"' },
    { id: "inline", title: "No en línea", detail: "Dentro de texto o botones va ThemaIcon.", code: '<ThemaIcon name="clock" size="sm" />' },
    { id: "size", title: "Tallas del sistema", detail: "48, 64 o 96: no la estires con clases.", code: "size={48}" },
  ],
  history: [MOLDE, { date: "22 sep 2026", title: "Nace GlassIcon", body: "La ilustración de vidrio para atajos, indicadores y estados vacíos." }],
};
