import * as React from "react";
import { ThemaIcon } from "@/icons";
import { ActionTile, IconTile, PageHeader, SectionHeader, Tag } from "@/components/utility";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/data-display/StatusBadge";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { SERVICE_PHOTOS } from "@/mocks/media";
import type { DocVisual } from "../types";

/**
 * Los bloques visuales de las utilidades (encabezados, tags, baldosas de icono y acción), con
 * escenas de la barbería y el mismo molde que la ficha de Botón.
 */

const CARD = "w-full max-w-md rounded-3xl border border-border/60 bg-surface p-5 shadow-premium";
const BASE_HISTORY = { date: "17 dic 2026", title: "Ficha con el molde de Botón", body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad." };

/* ── Piezas de los «Haz y evita» ──────────────────────────────────────────────────────── */

const RULE_FRAME = "flex w-[280px] flex-col gap-2";

const AFTER_VISIT = [
  { id: "again", icon: "calendarAdd" as const, title: "Agendar la próxima", description: "Julián suele volver en 3 semanas" },
  { id: "receipt", icon: "mail" as const, title: "Enviar recibo", description: "julian.torres@correo.co" },
  { id: "review", icon: "star" as const, title: "Pedir reseña", description: "Por SMS, mañana a las 10:00" },
];

/** Las acciones tras cobrar; `accentAll` pinta todas de marca (el error). */
function AfterVisitTiles({ accentAll = false }: { accentAll?: boolean }) {
  return (
    <div className={RULE_FRAME}>
      {AFTER_VISIT.map((tile) => (
        <ActionTile key={tile.id} tone={accentAll || tile.id === "again" ? "accent" : "default"} leading={<IconTile tone="primary" icon={<ThemaIcon name={tile.icon} />} />} title={tile.title} description={tile.description} />
      ))}
    </div>
  );
}

const SERVICE_ROWS = [
  { icon: "scissors" as const, name: "Fade bajo", meta: "30 min · $38.000" },
  { icon: "mustache" as const, name: "Corte + barba", meta: "50 min · $45.000" },
  { icon: "grooming" as const, name: "Cejas", meta: "10 min · $12.000" },
];

/** Una lista de servicios con su baldosa; `tones` cambia el tono de cada fila. */
function ServiceTiles({ tones, withText = true }: { tones: readonly ("primary" | "positive" | "warning" | "info" | "negative")[]; withText?: boolean }) {
  return (
    <ul className={withText ? RULE_FRAME : "flex gap-2"}>
      {SERVICE_ROWS.map((row, index) => (
        <li key={row.name} className="flex items-center gap-3">
          <IconTile tone={tones[index] ?? "primary"} icon={<ThemaIcon name={row.icon} />} />
          {withText && (
            <span>
              <span className="block text-sm font-medium text-text-primary">{row.name}</span>
              <span className="block text-xs text-text-muted">{row.meta}</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

/* ── ActionTile ────────────────────────────────────────────────────────────────────────── */

const CHAIR_TILE = <IconTile tone="primary" icon={<ThemaIcon name="calendarAdd" />} />;

function AfterVisitScene() {
  const [done, setDone] = React.useState<ReadonlySet<string>>(new Set());
  const mark = (id: string) => setDone((current) => new Set([...current, id]));
  const tiles = [
    { id: "again", icon: "calendarAdd" as const, title: "Agendar la próxima", description: "Mateo suele volver en 3 semanas" },
    { id: "receipt", icon: "mail" as const, title: "Enviar recibo", description: "santiago.perez@correo.co" },
    { id: "review", icon: "star" as const, title: "Pedir reseña", description: "Por SMS, mañana a las 10:00" },
  ];
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Cita cobrada · Santiago Pérez</p>
      <p className="mb-3 text-xs text-text-muted">Corte y barba con Mateo · $45.000</p>
      <div className="flex flex-col gap-2">
        {tiles.map((tile) => (
          <ActionTile
            key={tile.id}
            tone={tile.id === "again" ? "accent" : "default"}
            leading={<IconTile tone={done.has(tile.id) ? "positive" : "primary"} icon={<ThemaIcon name={done.has(tile.id) ? "check" : tile.icon} />} />}
            title={tile.title}
            description={done.has(tile.id) ? "Hecho" : tile.description}
            disabled={done.has(tile.id)}
            onClick={() => mark(tile.id)}
          />
        ))}
      </div>
    </div>
  );
}

export const actionTileVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Una acción secundaria con sitio propio: tres tonos según cuánto deba notarse.",
    items: [
      { id: "default", label: "Neutro", note: "Una acción más entre varias.", code: '<ActionTile leading={<IconTile icon={…} />} title="Enviar recibo" description="…" />', render: () => <ActionTile className="max-w-sm" leading={<IconTile icon={<ThemaIcon name="mail" />} />} title="Enviar recibo" description="Al correo del cliente" /> },
      { id: "dashed", label: "Punteada", note: "Algo opcional que se ofrece, no un dato que falte.", code: '<ActionTile tone="dashed" … />', render: () => <ActionTile className="max-w-sm" tone="dashed" leading={<IconTile tone="neutral" icon={<ThemaIcon name="clock" />} />} title="Avísame si se libera una hora" description="Te escribimos al instante" /> },
      { id: "accent", label: "De marca", note: "Algo que se suma y debe notarse.", code: '<ActionTile tone="accent" … />', render: () => <ActionTile className="max-w-sm" tone="accent" leading={CHAIR_TILE} title="Agregar otra cita" description="Para otra persona o en otro horario" /> },
      { id: "stacked", label: "Apilada", note: "layout=\"stacked\" para ponerlas en rejilla; sin flecha.", code: '<ActionTile layout="stacked" … />', render: () => <div className="grid w-full max-w-sm grid-cols-2 gap-2"><ActionTile layout="stacked" leading={<IconTile icon={<ThemaIcon name="scissors" />} />} title="Corte" description="30 min" /><ActionTile layout="stacked" leading={<IconTile icon={<ThemaIcon name="mustache" />} />} title="Barba" description="20 min" /></div> },
    ],
  },
  anatomy: {
    lead: "Una tarjeta que se pulsa entera: lo que la identifica, qué hace y hacia dónde lleva.",
    render: () => <ActionTile className="max-w-sm" tone="accent" leading={<IconTile data-anatomy-part="1" tone="primary" icon={<ThemaIcon name="calendarAdd" />} />} title={<span data-anatomy-part="2">Agregar otra cita</span>} description={<span data-anatomy-part="3">Para otra persona o en otro horario</span>} />,
    marks: ["leading: un IconTile que dice de qué va.", "title: el verbo y la cosa.", "description: una pista corta, en tono apagado.", "La flecha, que se corre medio paso al pasar (solo en row)."],
    parts: [null, null, null, '[data-slot="action-tile"] > svg:last-child'],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "rest", label: "Reposo", note: "Filo neutro.", render: () => <ActionTile className="max-w-sm" leading={<IconTile icon={<ThemaIcon name="mail" />} />} title="Enviar recibo" description="Al correo del cliente" /> },
      { id: "hover", label: "Al pasar", note: "Filo de marca y fondo sutil; la flecha avanza.", render: () => <ActionTile className="max-w-sm border-primary/50 bg-surface-subtle" leading={<IconTile icon={<ThemaIcon name="mail" />} />} title="Enviar recibo" description="Al correo del cliente" /> },
      { id: "focus", label: "Foco", note: "Anillo del sistema alrededor de la tarjeta.", render: () => <ActionTile className="max-w-sm ring-2 ring-ring/50" leading={<IconTile icon={<ThemaIcon name="mail" />} />} title="Enviar recibo" description="Al correo del cliente" /> },
      { id: "disabled", label: "Deshabilitada", note: "Al 50 %, con el motivo en la descripción.", render: () => <ActionTile className="max-w-sm" disabled leading={<IconTile tone="neutral" icon={<ThemaIcon name="mail" />} />} title="Enviar recibo" description="El cliente no tiene correo" /> },
    ],
  },
  inAction: { lead: "Lo que sigue tras cobrar una cita: cada tarjeta se marca hecha al tocarla.", hint: "Toca una acción", render: () => <AfterVisitScene /> },
  rules: [
    {
      title: "Una sola de marca",
      bad: { note: "Las tres de marca: ninguna destaca y la siguiente acción se pierde.", render: () => <AfterVisitTiles accentAll /> },
      good: { note: "Agendar la próxima, de marca; el resto, neutras.", render: () => <AfterVisitTiles /> },
    },
    {
      title: "El título es la acción",
      bad: { note: "«Recibo» es un sustantivo: no dice qué pasa al tocar.", render: () => <div className={RULE_FRAME}><ActionTile leading={<IconTile icon={<ThemaIcon name="mail" />} />} title="Recibo" description="Correo" /></div> },
      good: { note: "Un verbo y la cosa; la descripción, a quién.", render: () => <div className={RULE_FRAME}><ActionTile leading={<IconTile icon={<ThemaIcon name="mail" />} />} title="Enviar recibo" description="julian.torres@correo.co" /></div> },
    },
    {
      title: "Apagada, con motivo",
      bad: { note: "Deshabilitada sin decir por qué: parece rota.", render: () => <div className={RULE_FRAME}><ActionTile disabled leading={<IconTile tone="neutral" icon={<ThemaIcon name="mail" />} />} title="Enviar recibo" description="Al correo del cliente" /></div> },
      good: { note: "La descripción cuenta el motivo.", render: () => <div className={RULE_FRAME}><ActionTile disabled leading={<IconTile tone="neutral" icon={<ThemaIcon name="mail" />} />} title="Enviar recibo" description="Andrés no tiene correo" /></div> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "llega a la tarjeta (es un botón, o un enlace con href)" },
    { key: "Enter / Espacio", does: "la activa; con href, solo Enter" },
  ],
  checks: [
    { id: "verb", title: "El título es la acción", detail: "Un verbo y la cosa: se lee como botón.", code: 'title="Enviar recibo"' },
    { id: "href", title: "Si navega, es un enlace", detail: "Con href se pinta como <a>; no hagas window.location en onClick.", code: 'href="/clientes/santiago"' },
    { id: "accent", title: "Una sola de marca", detail: "tone=\"accent\" para la que debe notarse; el resto, neutras.", code: 'tone="accent"' },
    { id: "disabled", title: "Apagada, con motivo", detail: "Si no se puede ahora, dilo en la descripción.", code: 'description="El cliente no tiene correo"' },
    { id: "contrast", title: "Contraste de 4,5:1 o más", detail: "La descripción va en tono muted: mídelo arriba.", code: "AA · texto normal" },
  ],
  history: [{ date: "30 dic 2026", title: "La descripción se lee mejor", body: "Pasa de 12 a 13 px, como el resto del texto secundario." }, BASE_HISTORY, { date: "15 oct 2026", title: "Nace ActionTile", body: "Las tarjetas de acción de la reserva pasan al sistema de diseño." }],
};

/* ── IconTile ──────────────────────────────────────────────────────────────────────────── */

const TILE_TONES = [
  { id: "primary", label: "primary", note: "Lo de la marca: un servicio, una sección.", icon: "scissors" as const },
  { id: "neutral", label: "neutral", note: "Sin juicio: un dato, un ajuste.", icon: "settings" as const },
  { id: "positive", label: "positive", note: "Algo que fue bien: cobrado, confirmado.", icon: "success" as const },
  { id: "negative", label: "negative", note: "Algo que se perdió: cancelada, no vino.", icon: "error" as const },
  { id: "warning", label: "warning", note: "Hay que mirarlo: sin confirmar.", icon: "warning" as const },
  { id: "info", label: "info", note: "Para saber: un recordatorio.", icon: "info" as const },
  { id: "ai", label: "ai", note: "La identidad de IA: gradiente y glifo blanco.", icon: "sparkles" as const },
] as const;

type BillState = "paid" | "due" | "noShow";

const BILL_LOOK = {
  paid: { tone: "positive", icon: "cashRegister", label: "Cobrada" },
  due: { tone: "warning", icon: "clock", label: "Por cobrar" },
  noShow: { tone: "negative", icon: "error", label: "No vino" },
} as const;

const BILLS: readonly { id: string; client: string; service: string; total: string; state: BillState }[] = [
  { id: "b1", client: "Santiago Pérez", service: "Corte clásico · Mateo · 9:00", total: "$ 38.000", state: "paid" },
  { id: "b2", client: "Andrés Gómez", service: "Fade y barba · Camilo · 10:30", total: "$ 63.000", state: "due" },
  { id: "b3", client: "Felipe Rojas", service: "Perfilado de barba · Mateo · 11:15", total: "$ 25.000", state: "noShow" },
  { id: "b4", client: "Tomás Herrera", service: "Corte de niño · Daniela · 12:00", total: "$ 25.000", state: "due" },
];

/** La caja del día: el tono de cada baldosa dice cómo va la cuenta y cambia al cobrar. */
function DayBillsScene() {
  const [paid, setPaid] = React.useState<string[]>([]);
  const stateOf = (bill: (typeof BILLS)[number]): BillState => (paid.includes(bill.id) ? "paid" : bill.state);
  const pending = BILLS.filter((bill) => stateOf(bill) === "due").length;
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-semibold text-text-primary">Cuentas de hoy · Chapinero</p>
        <p className="text-xs text-text-muted" aria-live="polite">{pending === 0 ? "Todo cobrado" : `${pending} por cobrar`}</p>
      </div>
      <ListItemGroup>
        {BILLS.map((bill) => {
          const look = BILL_LOOK[stateOf(bill)];
          return (
            <ListItem
              key={bill.id}
              leading={<IconTile tone={look.tone} icon={<ThemaIcon name={look.icon} />} />}
              title={bill.client}
              description={`${bill.service} · ${look.label}`}
              meta={bill.total}
              actions={stateOf(bill) === "due" ? <Button size="sm" variant="outline" onClick={() => setPaid((prev) => [...prev, bill.id])}>Cobrar</Button> : undefined}
            />
          );
        })}
      </ListItemGroup>
    </div>
  );
}

export const iconTileVisual: DocVisual = {
  variants: {
    lead: "El tinte al 10 % del tono y el glifo pleno. Toca uno.",
    items: TILE_TONES.map((tone) => ({ id: tone.id, label: tone.label, note: tone.note, code: `<IconTile tone="${tone.id}" icon={<ThemaIcon name="${tone.icon}" />} />`, render: () => <IconTile tone={tone.id} size="lg" icon={<ThemaIcon name={tone.icon} />} /> })),
  },
  anatomy: {
    lead: "Una baldosa con el icono centrado; con src, la foto de la cosa encima y el icono de respaldo.",
    render: () => (
      <div className="flex items-center gap-4">
        <IconTile data-anatomy-part="1" size="xl" icon={<ThemaIcon name="scissors" />} />
        <IconTile data-anatomy-part="3" size="xl" src={SERVICE_PHOTOS.svc_fade} icon={<ThemaIcon name="scissors" />} />
      </div>
    ),
    marks: ["La baldosa: el tono al 10 % y el radio que sigue al tamaño.", "El glifo en el color pleno; su tamaño lo fija la baldosa.", "Con src: la foto cubre la baldosa; si falla, vuelve el icono."],
    parts: [null, '[data-anatomy-part="1"] > svg', null],
  },
  sizes: {
    lead: "Cuatro tamaños; el icono crece con la baldosa. Pasa por encima para medirlos.",
    items: [
      { id: "sm", label: "sm", note: "28 px · filas densas", render: () => <IconTile size="sm" icon={<ThemaIcon name="scissors" />} /> },
      { id: "md", label: "md", note: "36 px · listas y tarjetas", render: () => <IconTile size="md" icon={<ThemaIcon name="scissors" />} /> },
      { id: "lg", label: "lg", note: "48 px · cabeceras de tarjeta", render: () => <IconTile size="lg" icon={<ThemaIcon name="scissors" />} /> },
      { id: "xl", label: "xl", note: "64 px · fichas de servicio", render: () => <IconTile size="xl" icon={<ThemaIcon name="scissors" />} /> },
    ],
  },
  cases: {
    lead: "Dónde aparece en la plataforma.",
    items: [
      { id: "photo", label: "Con foto", note: "El servicio con su foto; sin ella, el icono.", code: '<IconTile size="lg" src={service.photo} icon={<ThemaIcon name="scissors" />} />', render: () => <div className="flex items-center gap-3"><IconTile size="lg" src={SERVICE_PHOTOS.svc_barba} icon={<ThemaIcon name="mustache" />} /><div><p className="text-sm font-semibold text-text-primary">Perfilado de barba</p><p className="text-xs text-text-muted">20 min · $25.000</p></div></div> },
      { id: "circle", label: "Circular", note: "shape=\"circle\" junto a avatares.", code: '<IconTile shape="circle" tone="info" icon={…} />', render: () => <IconTile shape="circle" tone="info" size="lg" icon={<ThemaIcon name="notification" />} /> },
      { id: "row", label: "En una fila", note: "El leading de ListItem o ActionTile.", code: '<ListItem leading={<IconTile tone="positive" icon={…} />} … />', render: () => <div className="flex items-center gap-3"><IconTile tone="positive" icon={<ThemaIcon name="cashRegister" />} /><div><p className="text-sm font-medium text-text-primary">Cuenta cobrada</p><p className="text-xs text-text-muted">Mateo Rojas · $45.000</p></div></div> },
    ],
  },
  inAction: { lead: "La caja del día: el tono de cada baldosa dice cómo va la cuenta, y cambia al cobrar.", hint: "Toca «Cobrar»", render: () => <DayBillsScene /> },
  rules: [
    {
      title: "El tono significa algo",
      bad: { note: "Un color por servicio: parece que Cejas está mal y Fade, cobrado.", render: () => <ServiceTiles tones={["positive", "warning", "negative"]} /> },
      good: { note: "Todos de marca: son servicios, no estados.", render: () => <ServiceTiles tones={["primary", "primary", "primary"]} /> },
    },
    {
      title: "Con su texto al lado",
      bad: { note: "Baldosas solas: son decorativas y no dicen qué servicio es cada una.", render: () => <ServiceTiles tones={["primary", "primary", "primary"]} withText={false} /> },
      good: { note: "El nombre y el precio dicen lo que el icono insinúa.", render: () => <ServiceTiles tones={["primary", "primary", "primary"]} /> },
    },
  ],
  checks: [
    { id: "decorative", title: "Es decorativa", detail: "Lleva aria-hidden: el texto de al lado dice lo que el icono insinúa.", code: "<IconTile icon={…} /> <span>Cuenta cobrada</span>" },
    { id: "tone", title: "El tono significa algo", detail: "positive o negative solo para estados; primary para lo de la marca.", code: 'tone="positive"' },
    { id: "size", title: "Tamaño, no clases", detail: "No cambies el tamaño del icono con className: lo fija size.", code: 'size="lg"' },
    { id: "photo", title: "Foto con respaldo", detail: "Pasa siempre icon con src: es lo que se ve mientras carga o si falla.", code: "src={photo} icon={<ThemaIcon name=\"scissors\" />}" },
  ],
  history: [BASE_HISTORY, { date: "22 sep 2026", title: "Nace IconTile", body: "La receta de los chips del home como pieza: tinte al 10 % y glifo pleno." }],
};

/* ── PageHeader ────────────────────────────────────────────────────────────────────────── */

function ServicesHeaderScene() {
  const [archived, setArchived] = React.useState(false);
  return (
    <div className="w-full max-w-3xl">
      <PageHeader
        extras={null}
        breadcrumbs={<div data-anatomy-part="1"><Breadcrumbs items={["Catálogo", "Servicios"]} /></div>}
        title={<span data-anatomy-part="2" className="flex items-center gap-2">Corte clásico {archived ? <Badge variant="neutral">Archivado</Badge> : <Badge variant="positive">En la reserva</Badge>}</span>}
        description="30 min · $35.000 · lo hacen Mateo, Daniela y Camilo"
        actions={
          <>
            <Button variant="outline" onClick={() => setArchived((value) => !value)}>{archived ? "Volver a la reserva" : "Archivar"}</Button>
            <Button><ThemaIcon name="edit" />Editar</Button>
          </>
        }
        meta={
          <>
            <span data-anatomy-part="5" className="flex items-center gap-1.5"><ThemaIcon name="calendar" size="xs" />128 citas este mes</span>
            <span data-anatomy-part="5" className="flex items-center gap-1.5"><ThemaIcon name="star" size="xs" />4,8 de 5</span>
          </>
        }
      />
    </div>
  );
}

export const pageHeaderVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La cabecera de cada pantalla: crece con lo que la pantalla necesita, de un título solo a la ficha completa.",
    items: [
      { id: "title", label: "Solo título", note: "Pantallas de un vistazo: el inicio, un tablero.", code: '<PageHeader title="Hoy" description="Martes 17 de diciembre" />', render: () => <PageHeader className="w-full" extras={null} title="Hoy" description="Martes 17 de diciembre · 14 citas" /> },
      { id: "actions", label: "Con acciones", note: "La acción de la pantalla a la derecha.", code: '<PageHeader title="Clientes" description="…" actions={<Button>Agregar cliente</Button>} />', render: () => <PageHeader className="w-full" extras={null} title="Clientes" description="412 clientes · 38 nuevos este mes" actions={<Button><ThemaIcon name="userAdd" />Agregar cliente</Button>} /> },
      { id: "breadcrumbs", label: "Con migas", note: "En una ficha: de dónde viene.", code: '<PageHeader breadcrumbs={<Breadcrumbs items={["Clientes", "Santiago Pérez"]} />} title="Santiago Pérez" />', render: () => <PageHeader className="w-full" extras={null} breadcrumbs={<Breadcrumbs items={["Clientes", "Santiago Pérez"]} />} title="Santiago Pérez" description="Cliente desde marzo de 2024 · siempre con Mateo" /> },
      { id: "meta", label: "Con meta", note: "Datos cortos bajo el título.", code: '<PageHeader title="Nómina" meta={<span>Semana 51</span>} />', render: () => <PageHeader className="w-full" extras={null} title="Nómina" description="Calculada sobre las citas cobradas" meta={<><span>Semana 51</span><span>6 barberos</span></>} /> },
    ],
  },
  anatomy: {
    lead: "Título a la izquierda, acciones a la derecha; lo demás, opcional y en su fila.",
    render: () => <ServicesHeaderScene />,
    marks: ["breadcrumbs: la ruta, arriba.", "title: el h1 de la pantalla; acepta un nodo (con su Badge).", "description: una línea; si no cabe, se corta con «…» y tooltip.", "actions (y extras del layout): se parten en líneas antes que salirse.", "meta: datos cortos, abajo."],
    parts: [null, null, '[data-slot="page-description"]', "div:has(> h1) + div", null],
  },
  inAction: { lead: "La ficha de un servicio: archívalo y la insignia cambia junto al título.", hint: "Toca «Archivar»", render: () => <ServicesHeaderScene /> },
  rules: [
    {
      title: "Una acción principal",
      bad: { note: "Tres botones primarios: ninguno es la acción de la pantalla.", render: () => <div className="w-[340px]"><PageHeader extras={null} title="Clientes" description="412 clientes" actions={<><Button size="sm">Exportar</Button><Button size="sm">Importar</Button><Button size="sm">Agregar cliente</Button></>} /></div> },
      good: { note: "Una primaria; lo demás, en outline o en un menú.", render: () => <div className="w-[340px]"><PageHeader extras={null} title="Clientes" description="412 clientes" actions={<><Button size="sm" variant="outline">Exportar</Button><Button size="sm"><ThemaIcon name="userAdd" />Agregar cliente</Button></>} /></div> },
    },
    {
      title: "La descripción cabe en una línea",
      // voz-ignora: ejemplo de lo que no va
      bad: { note: "Un párrafo de descripción: se corta y lo importante queda en el tooltip.", render: () => <div className="w-[340px]"><PageHeader extras={null} title="Nómina" description="Calculada sobre las citas cobradas de la semana, con la comisión de cada barbero, la renta de silla y los ajustes manuales que haya hecho el administrador" /></div> },
      good: { note: "Una línea; el detalle va en la pantalla.", render: () => <div className="w-[340px]"><PageHeader extras={null} title="Nómina" description="Semana 51 · sobre citas cobradas" /></div> },
    },
    {
      title: "Acciones de la pantalla, no de la fila",
      bad: { note: "«Borrar seleccionados» arriba: opera filas y no hay ninguna marcada.", render: () => <div className="w-[340px]"><PageHeader extras={null} title="Clientes" description="412 clientes" actions={<Button size="sm" variant="destructive">Borrar seleccionados</Button>} /></div> },
      good: { note: "Arriba lo de la pantalla; lo de las filas, en la barra flotante.", render: () => <div className="w-[340px]"><PageHeader extras={null} title="Clientes" description="412 clientes" actions={<Button size="sm"><ThemaIcon name="userAdd" />Agregar cliente</Button>} /></div> },
    },
  ],
  checks: [
    { id: "h1", title: "Un solo h1 por pantalla", detail: "PageHeader pinta el h1; las secciones usan SectionHeader.", code: '<PageHeader title="Clientes" />' },
    { id: "width", title: "El ancho es del marco", detail: "No le pongas max-w-: el AdminShell aplica contentWidth.", code: "config.contentWidth" },
    { id: "one-line", title: "La descripción cabe en una línea", detail: "Se corta con «…»; lo largo va en la pantalla, no aquí.", code: 'description="412 clientes · 38 nuevos este mes"' },
    { id: "actions", title: "Acciones de la pantalla, no de la fila", detail: "Lo que opera registros va en la barra flotante o en la lista.", code: "actions={<Button>Agregar cliente</Button>}" },
    { id: "extras", title: "extras viene del layout", detail: "No lo dupliques; null solo para quitarlo a propósito.", code: "extras={null}" },
  ],
  history: [{ date: "23 dic 2026", title: "Llega `phoneDescription`", body: "En el teléfono, la descripción puede ser otra o no salir." }, { date: "23 dic 2026", title: "Descripción entera en el teléfono", body: "Bajo 1024 px la descripción salta de línea en vez de cortarse." }, BASE_HISTORY, { date: "20 sep 2026", title: "Nace PageHeader", body: "Título, migas, acciones y meta en la cabecera de cada pantalla." }],
};

/* ── SectionHeader ─────────────────────────────────────────────────────────────────────── */

export const sectionHeaderVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El encabezado de una parte de la pantalla, con su línea debajo.",
    items: [
      { id: "plain", label: "Título", note: "Lo mínimo: nombra la sección.", code: '<SectionHeader title="Horario de la semana" />', render: () => <SectionHeader className="w-full" title="Horario de la semana" /> },
      { id: "description", label: "Con descripción", note: "Una línea que dice qué hay debajo.", code: '<SectionHeader title="Servicios" description="…" />', render: () => <SectionHeader className="w-full" title="Servicios que hace" description="Lo que Camilo puede atender en la reserva." /> },
      { id: "eyebrow", label: "Con antetítulo", note: "eyebrow para agrupar varias secciones de un mismo tema.", code: '<SectionHeader eyebrow="Reserva en línea" title="Apariencia" />', render: () => <SectionHeader className="w-full" eyebrow="Reserva en línea" title="Apariencia" description="Colores, logo e idioma de la página de reserva." /> },
      { id: "actions", label: "Con acciones", note: "Lo que opera solo esa sección.", code: '<SectionHeader title="Equipo" actions={<Button size="sm">Invitar</Button>} />', render: () => <SectionHeader className="w-full" title="Equipo" description="6 barberos en esta sucursal" actions={<Button size="sm" variant="outline"><ThemaIcon name="userAdd" />Invitar</Button>} /> },
    ],
  },
  anatomy: {
    lead: "Texto a la izquierda, acciones a la derecha, alineados por abajo sobre su línea.",
    render: () => <SectionHeader className="w-full max-w-xl" eyebrow="Configuración" title="Horario de trabajo" description="Cuándo atiende cada barbero." actions={<Button size="sm" variant="outline"><ThemaIcon name="edit" />Editar</Button>} />,
    marks: ["eyebrow: el tema, en pequeño.", "title: un h3.", "description: qué hay debajo.", "actions: los botones de la sección.", "La línea inferior que la separa del contenido."],
    parts: ["div:has(> h3) > p:first-child", "h3", "h3 + p", "div:has(> h3) + div", null],
  },
  inAction: {
    lead: "Partes de la ficha de un barbero, cada una con su encabezado.",
    render: () => (
      <div className="w-full max-w-xl space-y-6">
        <section className="space-y-3">
          <SectionHeader title="Servicios que hace" actions={<Button size="sm" variant="ghost">Cambiar</Button>} />
          <div className="flex flex-wrap gap-1.5">{["Corte clásico", "Fade", "Barba", "Corte niño"].map((name) => <Tag key={name} label={name} />)}</div>
        </section>
        <section className="space-y-3">
          <SectionHeader title="Esta semana" description="32 citas · 4 huecos libres" />
          <p className="text-sm text-text-secondary">Martes y jueves hasta las 8:00 p. m.</p>
        </section>
      </div>
    ),
  },
  rules: [
    {
      title: "Botones pequeños y de la sección",
      bad: { note: "Un primario grande en la sección compite con la cabecera de la pantalla.", render: () => <div className="w-[300px]"><SectionHeader title="Equipo" description="6 barberos en esta sucursal" actions={<Button><ThemaIcon name="userAdd" />Invitar barbero</Button>} /></div> },
      good: { note: "size=\"sm\" y outline: se ve, pero no manda.", render: () => <div className="w-[300px]"><SectionHeader title="Equipo" description="6 barberos en esta sucursal" actions={<Button size="sm" variant="outline"><ThemaIcon name="userAdd" />Invitar</Button>} /></div> },
    },
    {
      title: "El antetítulo no es el título",
      bad: { note: "El tema arriba en pequeño y «Ajustes» de título: no dice qué hay debajo.", render: () => <div className="w-[300px]"><SectionHeader eyebrow="Apariencia de la reserva" title="Ajustes" /></div> },
      good: { note: "eyebrow agrupa; el título nombra la sección.", render: () => <div className="w-[300px]"><SectionHeader eyebrow="Reserva en línea" title="Apariencia" description="Colores, logo e idioma." /></div> },
    },
    {
      title: "Una línea de descripción",
      // voz-ignora: ejemplo de lo que no va
      bad: { note: "Un párrafo bajo el título: la sección empieza por leer.", render: () => <div className="w-[300px]"><SectionHeader title="Servicios que hace" description="Aquí se eligen los servicios que Camilo puede atender en la reserva en línea, en el kiosco y en la agenda, con su duración y su precio propios si los tiene." /></div> },
      good: { note: "Una frase que dice qué hay debajo.", render: () => <div className="w-[300px]"><SectionHeader title="Servicios que hace" description="Lo que Camilo atiende en la reserva." /></div> },
    },
  ],
  checks: [
    { id: "level", title: "El nivel encaja", detail: "Pinta un h3: úsalo bajo el h1 de PageHeader, no como título de pantalla.", code: '<SectionHeader title="Equipo" />' },
    { id: "scoped", title: "Acciones de la sección", detail: "Solo lo que opera esa parte; lo de la pantalla va arriba.", code: 'actions={<Button size="sm">Invitar</Button>}' },
    { id: "small", title: "Botones pequeños", detail: "size=\"sm\" para no competir con la cabecera de la pantalla.", code: 'size="sm"' },
    { id: "eyebrow", title: "El antetítulo no es el título", detail: "eyebrow agrupa; el título sigue diciendo qué es.", code: 'eyebrow="Reserva en línea" title="Apariencia"' },
  ],
  history: [{ date: "23 dic 2026", title: "La descripción, a lo ancho", body: "Bajo 1024 px va debajo del título y del botón, no en una columna estrecha." }, BASE_HISTORY, { date: "20 sep 2026", title: "Nace SectionHeader", body: "Encabezado de sección con antetítulo, descripción y acciones." }],
};

/* ── Tag ───────────────────────────────────────────────────────────────────────────────── */

function TagsScene() {
  const [tags, setTags] = React.useState<readonly string[]>(["Prefiere a Mateo", "Barba siempre", "Alérgico al talco", "Paga con tarjeta"]);
  const remove = (label: string) => setTags((current) => current.filter((tag) => tag !== label));
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Santiago Pérez</p>
      <p className="mb-3 text-xs text-text-muted">Lo que conviene saber antes de atenderlo</p>
      <div className="flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <Tag key={tag} label={tag} tone={tag.startsWith("Alérgico") ? "danger" : "neutral"} removable onRemove={() => remove(tag)} />
        ))}
        {tags.length === 0 && <p className="text-xs text-text-muted">Sin etiquetas.</p>}
      </div>
    </div>
  );
}

export const tagVisual: DocVisual = {
  variants: {
    lead: "Una etiqueta corta para clasificar; no dice el estado de nada (eso es StatusBadge).",
    items: [
      { id: "neutral", label: "neutral", note: "Lo habitual: una preferencia, una categoría.", code: '<Tag label="Prefiere a Mateo" />', render: () => <Tag label="Prefiere a Mateo" /> },
      { id: "info", label: "info", note: "Un dato para saber.", code: '<Tag tone="info" label="Viene con su hijo" />', render: () => <Tag tone="info" label="Viene con su hijo" /> },
      { id: "success", label: "success", note: "Algo a favor.", code: '<Tag tone="success" label="Cliente fiel" />', render: () => <Tag tone="success" label="Cliente fiel" /> },
      { id: "warning", label: "warning", note: "Ojo al atender.", code: '<Tag tone="warning" label="Llega tarde" />', render: () => <Tag tone="warning" label="Llega tarde" /> },
      { id: "danger", label: "danger", note: "Lo que no se puede pasar por alto.", code: '<Tag tone="danger" label="Alérgico al talco" />', render: () => <Tag tone="danger" label="Alérgico al talco" /> },
    ],
  },
  anatomy: {
    lead: "Texto en un rectángulo de radio pequeño y, si se puede quitar, su botón.",
    render: () => <Tag data-anatomy-part="1" label="Barba siempre" removable />,
    marks: ["El tono: fondo al 10 % y borde al 20 %.", "label: dos o tres palabras.", "El botón de quitar (removable), con aria-label «Borrar …»."],
    parts: [null, "div > span:first-child", 'button[aria-label^="Eliminar"]'],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "static", label: "Fija", note: "Solo se lee.", render: () => <Tag label="Prefiere a Mateo" /> },
      { id: "removable", label: "Se puede quitar", note: "removable y onRemove.", render: () => <Tag label="Prefiere a Mateo" removable /> },
      { id: "group", label: "En grupo", note: "Varias en fila con gap-1.5.", render: () => <div className="flex flex-wrap gap-1.5"><Tag label="Corte clásico" /><Tag label="Fade" /><Tag label="Barba" /></div> },
    ],
  },
  inAction: { lead: "Las notas rápidas de un cliente: quita las que ya no aplican.", hint: "Toca la x de una etiqueta", render: () => <TagsScene /> },
  rules: [
    {
      title: "No es un estado",
      bad: { note: "«Cobrada» como Tag verde: se confunde con una nota del cliente.", render: () => <div className="flex items-center gap-2"><span className="text-sm text-text-primary">Fade bajo · $38.000</span><Tag tone="success" label="Cobrada" /></div> },
      good: { note: "El estado de la cita es un StatusBadge.", render: () => <div className="flex items-center gap-2"><span className="text-sm text-text-primary">Fade bajo · $38.000</span><StatusBadge status="completed" label="Cobrada" /></div> },
    },
    {
      title: "Dos o tres palabras",
      bad: { note: "Una frase en una etiqueta: se parte y deja de ser etiqueta.", render: () => <div className="w-[260px]"><Tag label="Prefiere que lo atienda Mateo porque le hace bien el fade" /></div> },
      good: { note: "Corta; lo largo va en las notas.", render: () => <div className="flex w-[260px] flex-wrap gap-1.5"><Tag label="Prefiere a Mateo" /><Tag label="Fade bajo" /></div> },
    },
    {
      title: "El color no es lo único",
      bad: { note: "Rojo y «Ojo»: ¿ojo a qué?", render: () => <Tag tone="danger" label="Ojo" /> },
      good: { note: "El texto dice el peligro; el rojo lo refuerza.", render: () => <Tag tone="danger" label="Alérgico al talco" /> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "llega al botón de quitar de cada etiqueta (la etiqueta en sí no es un control)" },
    { key: "Enter / Espacio", does: "quita la etiqueta" },
  ],
  checks: [
    { id: "not-status", title: "No es un estado", detail: "«Cobrada» o «Cancelada» son StatusBadge; Tag clasifica.", code: '<StatusBadge status="completed" />' },
    { id: "short", title: "Dos o tres palabras", detail: "Si necesita una frase, es una nota.", code: 'label="Barba siempre"' },
    { id: "remove-name", title: "El botón de quitar se nombra", detail: "Ya lleva «Eliminar {label}»: que el label sea único en el grupo.", code: 'aria-label="Eliminar Barba siempre"' },
    { id: "focus-after", title: "El foco no se pierde al quitar", detail: "Tras onRemove, lleva el foco a la siguiente etiqueta o al campo.", code: "nextRef.current?.focus()" },
    { id: "tone", title: "El color no es lo único", detail: "danger debe decirlo también en el texto.", code: 'label="Alérgico al talco"' },
  ],
  history: [{ date: "23 dic 2026", title: "Texto con más contraste", body: "Los tonos usan el color de texto de su estado, legible en claro y en oscuro." }, BASE_HISTORY, { date: "20 sep 2026", title: "Nace Tag", body: "Etiqueta compacta en cinco tonos, con opción de quitarla." }],
};
