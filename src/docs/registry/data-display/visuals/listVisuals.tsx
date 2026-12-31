import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconTile } from "@/components/utility/IconTile";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { Timeline, TimelineItem } from "@/components/data-display/Timeline";
import { Tree, type TreeNode } from "@/components/data-display/Tree";
import { Sortable, SortableItem } from "@/components/data-display/Sortable";
import { Kanban, type KanbanColumn, type KanbanItem } from "@/components/data-display/Kanban";
import { TEAM_PHOTOS } from "@/mocks/media";
import type { DocVisual } from "../../types";

/**
 * Los bloques visuales de las piezas de lista del grupo Datos (ListItem, Timeline, Tree, Sortable y
 * Kanban), con escenas de la barbería y el mismo molde que la ficha de Botón.
 */

const CARD = "w-full max-w-md rounded-3xl border border-border/60 bg-surface p-5 shadow-premium";
const BASE_HISTORY = { date: "17 dic 2026", title: "Ficha con el molde de Botón", body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad." };
const BORN_0922 = (name: string, body: string) => ({ date: "22 sep 2026", title: `Nace ${name}`, body });

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

function Person({ name, photo }: { name: string; photo?: string }) {
  return (
    <Avatar className="size-9">
      {photo && <AvatarImage src={photo} alt="" />}
      <AvatarFallback>{initials(name)}</AvatarFallback>
    </Avatar>
  );
}

/* ── ListItem ──────────────────────────────────────────────────────────────────────────── */

const CLIENTS = [
  { id: "c1", name: "Santiago Pérez", detail: "Corte y barba · cada 3 semanas", meta: "hace 12 días" },
  { id: "c2", name: "Mateo Rojas", detail: "Fade · siempre con Camilo", meta: "hace 20 días" },
  { id: "c3", name: "Andrés Gómez", detail: "Corte clásico", meta: "hace 34 días" },
] as const;

const MORE = (name: string) => (
  <Button variant="ghost" size="icon-sm" aria-label={`Más acciones de ${name}`}>
    <ThemaIcon name="more" size="sm" />
  </Button>
);

function ClientsScene() {
  const [selected, setSelected] = React.useState<string>("c1");
  const current = CLIENTS.find((client) => client.id === selected);
  return (
    <div className="grid w-full max-w-2xl gap-4 md:grid-cols-[1fr_200px]">
      <ListItemGroup aria-label="Clientes">
        {CLIENTS.map((client) => (
          <ListItem key={client.id} leading={<Person name={client.name} />} title={client.name} description={client.detail} meta={client.meta} selected={selected === client.id} onClick={() => setSelected(client.id)} actions={MORE(client.name)} />
        ))}
      </ListItemGroup>
      <div key={selected} className="dos-rise space-y-1 text-sm">
        <p className="font-semibold text-text-primary">{current?.name}</p>
        <p className="text-text-secondary">{current?.detail}</p>
        <p className="text-xs text-text-muted">Última visita {current?.meta}</p>
      </div>
    </div>
  );
}

export const listItemVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Una fila por registro; en grupo, cada fila es su propia tarjeta.",
    items: [
      { id: "group", label: "En grupo", note: "ListItemGroup: tarjetas separadas por espacio, role=\"list\".", code: "<ListItemGroup><ListItem leading={…} title=\"Santiago Pérez\" description=\"…\" meta=\"hace 12 días\" /></ListItemGroup>", render: () => <ListItemGroup className="w-full max-w-md">{CLIENTS.slice(0, 2).map((client) => <ListItem key={client.id} leading={<Person name={client.name} />} title={client.name} description={client.detail} meta={client.meta} />)}</ListItemGroup> },
      { id: "clickable", label: "Pulsable", note: "onClick o href: la fila entera abre, sin anidar controles.", code: '<ListItem onClick={open} title="Corte clásico" … />', render: () => <ListItemGroup className="w-full max-w-md"><ListItem leading={<IconTile icon={<ThemaIcon name="scissors" />} />} title="Corte clásico" description="30 min · $35.000" meta="128 este mes" onClick={() => undefined} /></ListItemGroup> },
      { id: "actions", label: "Con acciones", note: "actions queda por encima del área clicable.", code: '<ListItem … actions={<Button size="icon-sm" aria-label="Más acciones">…</Button>} />', render: () => <ListItemGroup className="w-full max-w-md"><ListItem leading={<Person name="Julián Torres" />} title="Julián Torres" description="Mañana 9:00 a. m. · con Daniela" actions={MORE("Julián Torres")} onClick={() => undefined} /></ListItemGroup> },
      { id: "plain", label: "Suelta", note: "Fuera de un grupo no lleva borde: para paneles y menús.", code: '<ListItem title="Daniela Osorio" description="Barbera · sede Centro" />', render: () => <ListItem className="w-full max-w-md" leading={<Person name="Daniela Osorio" photo={TEAM_PHOTOS["team-02"]} />} title="Daniela Osorio" description="Barbera · sede Centro" /> },
    ],
  },
  anatomy: {
    lead: "Cinco huecos en una fila; solo el título es obligatorio.",
    render: () => <ListItemGroup className="w-full max-w-md"><ListItem leading={<Person name="Santiago Pérez" />} title={<span data-anatomy-part="2">Santiago Pérez</span>} description={<span data-anatomy-part="3">Corte y barba · cada 3 semanas</span>} meta={<span data-anatomy-part="4">hace 12 días</span>} actions={MORE("Santiago Pérez")} onClick={() => undefined} /></ListItemGroup>,
    marks: ["leading: avatar, icono o IconTile.", "title: lo que identifica el registro.", "description: una línea, se corta con «…».", "meta: un dato corto alineado a la derecha.", "actions: botones fuera del área clicable."],
    parts: ['[data-slot="list-item-trigger"] > :first-child', null, null, null, 'button[aria-label^="Más acciones"]'],
  },
  sizes: {
    lead: "Dos densidades. Pasa por encima para medirlas.",
    items: [
      { id: "sm", label: "sm", note: "Paneles y listas largas", render: () => <ListItemGroup className="w-72"><ListItem size="sm" title="Mateo Rojas" description="Fade" meta="10:45" /></ListItemGroup> },
      { id: "default", label: "default", note: "Listas de pantalla", render: () => <ListItemGroup className="w-72"><ListItem title="Mateo Rojas" description="Fade" meta="10:45" /></ListItemGroup> },
    ],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "rest", label: "Reposo", note: "Superficie y borde suave.", render: () => <ListItemGroup className="w-full max-w-md"><ListItem leading={<Person name="Andrés Gómez" />} title="Andrés Gómez" description="Corte clásico" onClick={() => undefined} /></ListItemGroup> },
      { id: "hover", label: "Al pasar", note: "Fondo sutil y borde completo.", render: () => <ListItemGroup className="w-full max-w-md"><ListItem className="border-border bg-surface-subtle" leading={<Person name="Andrés Gómez" />} title="Andrés Gómez" description="Corte clásico" onClick={() => undefined} /></ListItemGroup> },
      { id: "focus", label: "Foco", note: "Anillo por dentro de la tarjeta.", render: () => <ListItemGroup className="w-full max-w-md"><ListItem className="ring-2 ring-inset ring-ring/50" leading={<Person name="Andrés Gómez" />} title="Andrés Gómez" description="Corte clásico" onClick={() => undefined} /></ListItemGroup> },
      { id: "selected", label: "Elegida", note: "selected: tinte primario y filete a la izquierda (aria-pressed / aria-current).", render: () => <ListItemGroup className="w-full max-w-md"><ListItem selected leading={<Person name="Andrés Gómez" />} title="Andrés Gómez" description="Corte clásico" onClick={() => undefined} /></ListItemGroup> },
    ],
  },
  inAction: { lead: "Elegir a un cliente en la lista y ver su resumen al lado.", hint: "Toca una fila", render: () => <ClientsScene /> },
  keyboard: [
    { key: "Tab", does: "llega a la fila (si es pulsable) y luego a sus acciones" },
    { key: "Enter", does: "abre la fila (enlace o botón)" },
    { key: "Espacio", does: "activa la fila cuando es botón (onClick)" },
  ],
  checks: [
    { id: "group", title: "En grupo, ListItemGroup", detail: "Da role=\"list\" y las tarjetas; no envuelvas en otra caja.", code: "<ListItemGroup>…</ListItemGroup>" },
    { id: "nested", title: "Nada de botones dentro del área", detail: "Los controles van en actions, que queda por encima del enlace.", code: "actions={<Button size=\"icon-sm\" aria-label=\"…\" />}" },
    { id: "selected", title: "La elegida se anuncia", detail: "selected pone aria-pressed o aria-current según sea botón o enlace.", code: "selected={id === current}" },
    { id: "icon-name", title: "Acciones de icono con nombre", detail: "aria-label con la acción y la fila.", code: 'aria-label="Más acciones de Santiago Pérez"' },
    { id: "truncate", title: "Título y descripción cortos", detail: "Se cortan con «…»: lo importante, al principio.", code: 'description="Corte y barba · cada 3 semanas"' },
  ],
  rules: [
    {
      title: "Un mismo leading por lista",
      bad: { note: "Avatar, icono y nada: la columna izquierda baila y la lista no se escanea.", render: () => <MixedLeadingList /> },
      good: { note: "Todos avatares: los nombres empiezan a la misma altura.", render: () => <ListItemGroup className="w-[270px]">{CLIENTS.slice(0, 3).map((client) => <ListItem key={client.id} size="sm" leading={<Person name={client.name} />} title={client.name} meta={client.meta} />)}</ListItemGroup> },
    },
    {
      title: "Dos acciones como mucho",
      bad: { note: "Cuatro iconos se comen el nombre y nadie sabe cuál es cuál.", render: () => <ListItemGroup className="w-[270px]"><ListItem leading={<Person name="Julián Torres" />} title="Julián Torres" description="Mañana 9:00 a. m." actions={<ManyActions />} /></ListItemGroup> },
      good: { note: "Un «⋮» con nombre; el resto, dentro del menú.", render: () => <ListItemGroup className="w-[270px]"><ListItem leading={<Person name="Julián Torres" />} title="Julián Torres" description="Mañana 9:00 a. m." actions={MORE("Julián Torres")} /></ListItemGroup> },
    },
    {
      title: "Lo importante, al principio",
      bad: { note: "Lo que se lee primero es la antigüedad; el servicio se corta.", render: () => <ListItemGroup className="w-[270px]"><ListItem leading={<Person name="Santiago Pérez" />} title="Santiago Pérez" description="Cliente desde 2021 · prefiere a Camilo · Fade bajo" /></ListItemGroup> },
      good: { note: "Servicio y ritmo primero: si se corta, se corta lo que sobra.", render: () => <ListItemGroup className="w-[270px]"><ListItem leading={<Person name="Santiago Pérez" />} title="Santiago Pérez" description="Fade bajo · cada 3 semanas · con Camilo" /></ListItemGroup> },
    },
  ],
  history: [{ date: "30 dic 2026", title: "La descripción sube a 13 px", body: "Debajo del nombre se leía pequeño y apagado. El gris también se acerca al color principal." }, { date: "29 dic 2026", title: "Registros en tarjetas", body: "`ListItemGroup records` da a cada fila su tarjeta en el teléfono: el nombre arriba, el estado al pie y, enfrente, `footer`. Los menús y selectores siguen en un bloque." }, { date: "22 dic 2026", title: "Un bloque en pantalla chica", body: "Por debajo de 1024 px, `ListItemGroup` junta sus filas en un bloque con líneas. Llega `badge`: el estado va con la cifra en escritorio y baja a la línea del detalle en el teléfono. Con `plain`, el grupo deja las filas sin borde en escritorio." }, BASE_HISTORY, BORN_0922("ListItem", "Fila con leading, título, descripción, meta y acciones; enlace estirado sin anidar controles.")],
};

/* ── Timeline ──────────────────────────────────────────────────────────────────────────── */

const VISIT = (
  <>
    <TimelineItem tone="primary" icon={<ThemaIcon name="calendarAdd" />} title="Reservó en línea" time="9:12 a. m." description="Corte y barba con Mateo, para hoy a las 4:30 p. m." />
    <TimelineItem tone="default" icon={<ThemaIcon name="notification" />} title="Recordatorio por SMS" time="2:30 p. m." />
    <TimelineItem tone="positive" icon={<ThemaIcon name="check" />} title="Llegó a tiempo" time="4:27 p. m." />
    <TimelineItem tone="positive" icon={<ThemaIcon name="cashRegister" />} title="Pagó $45.000" time="5:20 p. m." description="Tarjeta · propina de $5.000" />
  </>
);

export const timelineVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Eventos en orden sobre una línea continua.",
    items: [
      { id: "left", label: "A la izquierda", note: "Lo habitual: el historial de una cita o un cliente.", code: '<Timeline><TimelineItem tone="primary" icon={…} title="Reservó en línea" time="9:12 a. m." /></Timeline>', render: () => <Timeline className="w-full max-w-md"><TimelineItem tone="primary" icon={<ThemaIcon name="calendarAdd" />} title="Reservó en línea" time="9:12 a. m." /><TimelineItem tone="default" icon={<ThemaIcon name="notification" />} title="Recordatorio por SMS" time="2:30 p. m." /><TimelineItem tone="positive" icon={<ThemaIcon name="check" />} title="Llegó a tiempo" time="4:27 p. m." /></Timeline> },
      { id: "alternate", label: "Alterna", note: "align=\"alternate\": a ambos lados, para recorridos largos con espacio.", code: '<Timeline align="alternate">…</Timeline>', render: () => <Timeline align="alternate" className="w-full max-w-lg"><TimelineItem tone="primary" title="Primera visita" time="mar 2024" /><TimelineItem tone="warning" title="Se alejó" time="feb 2025" /><TimelineItem tone="positive" title="Volvió" time="abr 2025" /></Timeline> },
      { id: "dots", label: "Sin iconos", note: "Sin icon, un punto sólido del tono.", code: '<TimelineItem tone="positive" title="Pagó" />', render: () => <Timeline className="w-full max-w-md"><TimelineItem tone="primary" title="Cita creada" time="9:12" /><TimelineItem tone="negative" title="Cancelada por el cliente" time="11:40" description="Avisó con 5 horas" /></Timeline> },
    ],
  },
  anatomy: {
    lead: "Cada item dibuja su tramo de línea; el último se corta solo.",
    render: () => <Timeline className="w-full max-w-md"><TimelineItem tone="positive" icon={<ThemaIcon name="cashRegister" />} title={<span data-anatomy-part="2">Pagó $45.000</span>} time={<span data-anatomy-part="2">5:20 p. m.</span>} description={<span data-anatomy-part="3">Tarjeta · propina de $5.000</span>}><Badge variant="positive" data-anatomy-part="4">Recibo enviado</Badge></TimelineItem><TimelineItem title="Pidió reseña" time="mañana" /></Timeline>,
    marks: ["El punto en el tono del evento, con su icono de 12 px.", "title y time: qué pasó y cuándo.", "description: el detalle en una línea.", "children: un cuerpo extra (una insignia, una nota).", "El tramo de línea hasta el siguiente."],
    // El tramo es un ::before del item: se señala el primer evento, que lo contiene de arriba abajo.
    parts: ["li > span.rounded-full", null, null, null, "li:first-child"],
  },
  states: {
    lead: "El tono de cada evento dice cómo fue. Se recorren solos.",
    items: [
      { id: "primary", label: "primary", note: "Lo que inició algo.", render: () => <Timeline><TimelineItem tone="primary" icon={<ThemaIcon name="calendarAdd" />} title="Reservó en línea" time="9:12" /></Timeline> },
      { id: "positive", label: "positive", note: "Lo que salió bien.", render: () => <Timeline><TimelineItem tone="positive" icon={<ThemaIcon name="check" />} title="Llegó a tiempo" time="4:27" /></Timeline> },
      { id: "warning", label: "warning", note: "Ojo: un retraso, un cambio.", render: () => <Timeline><TimelineItem tone="warning" icon={<ThemaIcon name="clock" />} title="Llegó 15 minutos tarde" time="4:45" /></Timeline> },
      { id: "negative", label: "negative", note: "Lo que se perdió.", render: () => <Timeline><TimelineItem tone="negative" icon={<ThemaIcon name="close" />} title="No vino" time="4:30" /></Timeline> },
    ],
  },
  inAction: { lead: "El día de una cita, de la reserva al pago, en la ficha del cliente.", render: () => <div className={CARD}><p className="mb-4 text-sm font-semibold text-text-primary">Santiago Pérez · hoy</p><Timeline>{VISIT}</Timeline></div> },
  checks: [
    { id: "order", title: "En orden", detail: "Es un <ol>: pasa los eventos en el orden en que pasaron.", code: "<Timeline>{events.map(…)}</Timeline>" },
    { id: "time", title: "Cada evento con su hora", detail: "time en el formato de la pantalla (hora en el día, fecha en el historial).", code: 'time="4:27 p. m."' },
    { id: "tone", title: "El tono no es la única señal", detail: "El título dice «No vino»; el rojo lo acompaña.", code: 'tone="negative" title="No vino"' },
    { id: "icon", title: "Iconos decorativos", detail: "El punto es aria-hidden: lo que cuenta va en el título.", code: 'icon={<ThemaIcon name="check" />}' },
  ],
  rules: [
    {
      title: "El tono no es la única señal",
      bad: { note: "Un punto rojo que dice «Cita»: ¿se canceló, no vino, no pagó?", render: () => <Timeline className="w-[250px]"><TimelineItem tone="primary" title="Reservó en línea" time="9:12 a. m." /><TimelineItem tone="negative" title="Cita" time="4:30 p. m." /></Timeline> },
      good: { note: "El título dice lo que pasó; el rojo lo acompaña.", render: () => <Timeline className="w-[250px]"><TimelineItem tone="primary" title="Reservó en línea" time="9:12 a. m." /><TimelineItem tone="negative" icon={<ThemaIcon name="close" />} title="No vino" time="4:30 p. m." description="No avisó · cobra la multa" /></Timeline> },
    },
    {
      title: "En el orden en que pasó",
      bad: { note: "El pago antes de la reserva: la historia no se entiende.", render: () => <Timeline className="w-[250px]"><TimelineItem tone="positive" title="Pagó $45.000" time="5:20 p. m." /><TimelineItem tone="primary" title="Reservó en línea" time="9:12 a. m." /><TimelineItem tone="positive" title="Llegó a tiempo" time="4:27 p. m." /></Timeline> },
      good: { note: "De la reserva al pago, como se vivió.", render: () => <Timeline className="w-[250px]"><TimelineItem tone="primary" title="Reservó en línea" time="9:12 a. m." /><TimelineItem tone="positive" title="Llegó a tiempo" time="4:27 p. m." /><TimelineItem tone="positive" title="Pagó $45.000" time="5:20 p. m." /></Timeline> },
    },
  ],
  history: [{ date: "23 dic 2026", title: "A un solo lado en el teléfono", body: 'align="alternate" pasa a la izquierda bajo 1024 px: las fechas se salían de la pantalla.' }, BASE_HISTORY, BORN_0922("Timeline", "Lista ordenada sobre una línea vertical, a la izquierda o alterna.")],
};

/* ── Tree ──────────────────────────────────────────────────────────────────────────────── */

const SEDES: TreeNode[] = [
  {
    id: "centro",
    label: "Sede Centro",
    icon: <ThemaIcon name="building" size="sm" />,
    count: 4,
    children: [
      { id: "mateo", label: "Mateo", icon: <ThemaIcon name="barberChair" size="sm" /> },
      { id: "daniela", label: "Daniela", icon: <ThemaIcon name="barberChair" size="sm" /> },
      { id: "camilo", label: "Camilo", icon: <ThemaIcon name="barberChair" size="sm" /> },
      { id: "recepcion", label: "Recepción", icon: <ThemaIcon name="users" size="sm" /> },
    ],
  },
  {
    id: "norte",
    label: "Sede Norte",
    icon: <ThemaIcon name="building" size="sm" />,
    count: 3,
    children: [
      { id: "felipe", label: "Felipe", icon: <ThemaIcon name="barberChair" size="sm" /> },
      { id: "nicolas", label: "Nicolás", icon: <ThemaIcon name="barberChair" size="sm" /> },
      { id: "sergio", label: "Sergio (de vacaciones)", icon: <ThemaIcon name="barberChair" size="sm" />, disabled: true },
    ],
  },
];

/** Para las tarjetas pequeñas de Tipos: una sede abierta con dos personas y otra cerrada. */
const SEDES_SMALL: TreeNode[] = [{ ...SEDES[1], count: 2, children: SEDES[1].children?.slice(0, 2) }, SEDES[0]];

function PayrollTreeScene() {
  const [selected, setSelected] = React.useState<string[]>(["mateo", "daniela"]);
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">¿A quién le liquidas la nómina?</p>
      <p className="mb-3 text-xs text-text-muted">{selected.length} {selected.length === 1 ? "persona elegida" : "personas elegidas"}</p>
      <Tree aria-label="Sedes y equipo" nodes={SEDES} selectable="multiple" defaultExpandedIds={["centro", "norte"]} selectedIds={selected} onSelectedChange={setSelected} />
    </div>
  );
}

export const treeVisual: DocVisual = {
  variants: {
    lead: "Datos que cuelgan unos de otros: sucursales y su equipo, categorías y servicios.",
    items: [
      { id: "none", label: "Solo navegar", note: "selectable=\"none\": abrir y cerrar ramas.", code: '<Tree nodes={sedes} defaultExpandedIds={["centro"]} />', render: () => <Tree className="w-64" size="sm" aria-label="Sedes" nodes={SEDES_SMALL} defaultExpandedIds={["norte"]} /> },
      { id: "single", label: "Una opción", note: "selectable=\"single\": elegir una sede o una persona.", code: '<Tree selectable="single" … />', render: () => <Tree className="w-64" size="sm" aria-label="Sedes" nodes={SEDES_SMALL} selectable="single" defaultExpandedIds={["norte"]} defaultSelectedIds={["nicolas"]} /> },
      { id: "multiple", label: "Varias", note: "selectable=\"multiple\": casillas con indeterminado y propagación.", code: '<Tree selectable="multiple" … />', render: () => <Tree className="w-64" size="sm" aria-label="Sedes" nodes={SEDES_SMALL} selectable="multiple" defaultExpandedIds={["norte"]} defaultSelectedIds={["felipe"]} /> },
    ],
  },
  anatomy: {
    lead: "Nodos con sangría por nivel: flecha, (casilla), icono, etiqueta y contador.",
    render: () => <Tree className="w-72" aria-label="Sedes" nodes={SEDES} selectable="multiple" defaultExpandedIds={["norte"]} defaultSelectedIds={["felipe"]} />,
    marks: ["La flecha abre o cierra la rama.", "La casilla (multiple), indeterminada si solo algunos hijos están marcados.", "El icono de 16 px y la etiqueta.", "count: cuántos cuelgan del nodo.", "Un nodo disabled no se elige ni se enfoca."],
    parts: [
      '[role="treeitem"][aria-expanded="true"] > [data-tree-row] > button',
      '[data-slot="checkbox"][data-state="indeterminate"]',
      "[data-tree-row] > span[id]",
      "[data-tree-row] > .tabular-nums",
      '[role="treeitem"][aria-disabled="true"] > [data-tree-row]',
    ],
  },
  sizes: {
    lead: "Dos densidades. Pasa por encima para medirlas.",
    items: [
      { id: "sm", label: "sm", note: "Paneles y filtros", render: () => <Tree className="w-56" size="sm" aria-label="Sedes" nodes={SEDES.slice(0, 1)} /> },
      { id: "default", label: "default", note: "Pantallas", render: () => <Tree className="w-56" aria-label="Sedes" nodes={SEDES.slice(0, 1)} /> },
    ],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "collapsed", label: "Cerrado", note: "Solo las ramas de arriba.", render: () => <Tree className="w-64" aria-label="Sedes" nodes={SEDES} /> },
      { id: "expanded", label: "Abierto", note: "Una rama a la vista.", render: () => <Tree className="w-64" aria-label="Sedes" nodes={SEDES} defaultExpandedIds={["norte"]} /> },
      { id: "partial", label: "Parcial", note: "Algunos hijos marcados: el padre queda indeterminado.", render: () => <Tree className="w-64" aria-label="Sedes" nodes={SEDES} selectable="multiple" defaultExpandedIds={["centro"]} defaultSelectedIds={["mateo"]} /> },
      { id: "empty", label: "Vacío", note: "emptyLabel cuando no hay nodos.", render: () => <Tree className="w-64" aria-label="Sucursales" nodes={[]} emptyLabel="Aún no hay sucursales" /> },
    ],
  },
  inAction: { lead: "Elegir a quién se le liquida la nómina, por sucursal.", hint: "Marca una sucursal entera o una persona", render: () => <PayrollTreeScene /> },
  keyboard: [
    { key: "↑ / ↓", does: "pasa al nodo visible anterior o siguiente" },
    { key: "→", does: "abre la rama; si ya está abierta, baja al primer hijo" },
    { key: "←", does: "cierra la rama; si está cerrada, sube al padre" },
    { key: "Home / End", does: "va al primer o al último nodo visible" },
    { key: "Enter / Espacio", does: "elige el nodo; sin selección, abre o cierra la rama" },
  ],
  checks: [
    { id: "label", title: "El árbol tiene nombre", detail: "aria-label con lo que contiene.", code: 'aria-label="Sedes y equipo"' },
    { id: "disabled", title: "Lo que no se puede, dice por qué", detail: "Un nodo disabled explica el motivo en su etiqueta.", code: 'label="Sergio (de vacaciones)"' },
    { id: "count", title: "El contador es el total real", detail: "count de lo que cuelga, no de lo marcado.", code: "count={4}" },
    { id: "controlled", title: "Controlado si guardas lo marcado", detail: "selectedIds + onSelectedChange cuando la selección sale del árbol.", code: "selectedIds={ids} onSelectedChange={setIds}" },
    { id: "depth", title: "Dos o tres niveles", detail: "Más hondo se pierde: parte en pasos o usa un buscador.", code: "children: […]" },
  ],
  rules: [
    {
      title: "Dos o tres niveles",
      bad: { note: "Cinco niveles de sangría: el último nombre queda arrinconado.", render: () => <Tree className="w-[260px]" size="sm" aria-label="Sedes" nodes={DEEP_TREE} defaultExpandedIds={["d-centro", "d-equipo", "d-mateo", "d-servicios"]} /> },
      good: { note: "Sucursal y persona: lo demás, en la ficha de cada uno.", render: () => <Tree className="w-[260px]" size="sm" aria-label="Sucursales" nodes={SEDES_SMALL} defaultExpandedIds={["norte"]} /> },
    },
    {
      title: "Lo apagado dice por qué",
      bad: { note: "Sergio no se puede elegir y nadie sabe la razón.", render: () => <Tree className="w-[260px]" size="sm" aria-label="Sedes" nodes={[{ ...SEDES[1], children: SEDES[1].children?.map((node) => (node.id === "sergio" ? { ...node, label: "Sergio" } : node)) }]} selectable="multiple" defaultExpandedIds={["norte"]} /> },
      good: { note: "La etiqueta lo explica: está de vacaciones.", render: () => <Tree className="w-[260px]" size="sm" aria-label="Sedes" nodes={[SEDES[1]]} selectable="multiple" defaultExpandedIds={["norte"]} /> },
    },
  ],
  history: [{ date: "23 dic 2026", title: "Llega a la app", body: "En el teléfono las ramas se abren como acordeones anidados." }, BASE_HISTORY, BORN_0922("Tree", "Árbol con selección simple o múltiple, indeterminado y teclado completo.")],
};

/* ── Sortable ──────────────────────────────────────────────────────────────────────────── */

interface Step {
  id: string;
  label: string;
  minutes: number;
}

const STEPS: Step[] = [
  { id: "lavado", label: "Lavado", minutes: 5 },
  { id: "corte", label: "Corte", minutes: 25 },
  { id: "barba", label: "Perfilado de barba", minutes: 15 },
  { id: "toalla", label: "Toalla caliente", minutes: 5 },
];

function StepList({ handle = true, disabled = false, orientation = "vertical", count = STEPS.length }: { handle?: boolean; disabled?: boolean; orientation?: "vertical" | "horizontal"; count?: number }) {
  const [items, setItems] = React.useState(() => STEPS.slice(0, count));
  return (
    <Sortable
      className={orientation === "horizontal" ? "flex-wrap" : "w-full max-w-xs"}
      aria-label="Pasos del servicio"
      items={items}
      getId={(item) => item.id}
      getLabel={(item) => item.label}
      onReorder={setItems}
      handle={handle}
      disabled={disabled}
      orientation={orientation}
      renderItem={(item, state) => (
        <span className="flex flex-1 items-center justify-between gap-3 text-sm">
          <span className="text-text-primary">{state.index + 1}. {item.label}</span>
          {orientation === "vertical" && <span className="tabular-nums text-text-muted">{item.minutes} min</span>}
        </span>
      )}
    />
  );
}

function ComboScene() {
  const [items, setItems] = React.useState(STEPS);
  const START = 16 * 60 + 30;
  const times = items.map((_, index) => {
    const start = START + items.slice(0, index).reduce((sum, item) => sum + item.minutes, 0);
    return `${Math.floor(start / 60) - 12}:${String(start % 60).padStart(2, "0")}`;
  });
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Combo Premium · Mateo Rojas</p>
      <p className="mb-3 text-xs text-text-muted">Ordena los pasos: las horas se recalculan</p>
      <Sortable aria-label="Pasos del combo" items={items} getId={(item) => item.id} getLabel={(item) => item.label} onReorder={setItems}>
        {items.map((item, index) => (
          <SortableItem key={item.id} id={item.id}>
            <span className="flex flex-1 items-center justify-between gap-3 text-sm">
              <span className="text-text-primary">{item.label}</span>
              <span className="tabular-nums text-text-muted">{times[index]} p. m.</span>
            </span>
          </SortableItem>
        ))}
      </Sortable>
    </div>
  );
}

export const sortableVisual: DocVisual = {
  variants: {
    lead: "Reordenar con el puntero o con el teclado; nunca muta la lista original.",
    items: [
      { id: "handle", label: "Con agarre", note: "handle: solo el agarre arrastra; el resto de la fila queda libre.", code: "<Sortable items={steps} getId={…} getLabel={…} onReorder={setSteps} renderItem={…} />", render: () => <StepList count={2} /> },
      { id: "row", label: "Fila entera", note: "handle={false}: la fila es el agarre, para listas sin otros controles.", code: "<Sortable handle={false} … />", render: () => <StepList handle={false} count={2} /> },
      { id: "horizontal", label: "Horizontal", note: "orientation=\"horizontal\": las flechas ← → mueven.", code: '<Sortable orientation="horizontal" … />', render: () => <StepList orientation="horizontal" count={2} /> },
    ],
  },
  anatomy: {
    lead: "Cada fila: el agarre, el contenido y, mientras se mueve, el anuncio para el lector.",
    render: () => <StepList />,
    marks: ["El agarre (GripVertical), un botón que se enfoca y levanta la fila.", "El contenido de la fila (renderItem o SortableItem).", "La fila destino se resalta con borde primario al pasar por encima."],
    // La fila destino solo existe al arrastrar: se señala la segunda fila, adonde caería la primera.
    parts: ['button[aria-label^="Reordenar"]', 'button[aria-label^="Reordenar"] + span', "ul > li:nth-child(2)"],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "rest", label: "Reposo", note: "Lista lista para mover.", render: () => <StepList /> },
      { id: "disabled", label: "Deshabilitada", note: "disabled: el orden se ve pero no se cambia.", render: () => <StepList disabled /> },
    ],
  },
  inAction: { lead: "Ordenar los pasos de un combo: la hora de cada uno se recalcula.", hint: "Arrastra o usa Espacio y las flechas", render: () => <ComboScene /> },
  keyboard: [
    { key: "Tab", does: "va de un agarre al siguiente" },
    { key: "Espacio / Enter", does: "levanta la fila; otra vez, la suelta" },
    { key: "↑ / ↓", does: "con la fila levantada, la mueve; sin levantar, cambia de agarre (← → en horizontal)" },
    { key: "Escape", does: "cancela el movimiento y la devuelve a su sitio" },
  ],
  checks: [
    { id: "label", title: "Cada fila con nombre", detail: "getLabel da el texto de los anuncios («Corte movido a la posición 2 de 4»).", code: "getLabel={(step) => step.label}" },
    { id: "immutable", title: "onReorder recibe la lista nueva", detail: "Guárdala tal cual; no muta la original.", code: "onReorder={setSteps}" },
    { id: "handle", title: "Con controles, agarre", detail: "Si la fila tiene botones o campos, deja handle encendido.", code: "handle" },
    { id: "keyboard", title: "Se puede sin ratón", detail: "Pruébalo: Espacio, flechas y Escape.", code: "Espacio · ↑ ↓ · Escape" },
    { id: "list-name", title: "La lista tiene nombre", detail: "aria-label con lo que se ordena.", code: 'aria-label="Pasos del combo"' },
  ],
  rules: [
    {
      title: "Con botones en la fila, agarre",
      bad: { note: "Sin agarre, tocar «Quitar» y arrastrar compiten en la misma fila.", render: () => <RemovableSteps handle={false} /> },
      good: { note: "El agarre arrastra; el resto de la fila queda para sus botones.", render: () => <RemovableSteps handle /> },
    },
    {
      title: "Horizontal solo con ancho",
      bad: { note: "En una columna estrecha los chips se parten en filas y ← → no se entienden.", render: () => <div className="w-40"><StepList orientation="horizontal" /></div> },
      good: { note: "En vertical: ↑ ↓ mueven y cada paso cabe con su tiempo.", render: () => <div className="w-[240px]"><StepList count={3} /></div> },
    },
  ],
  history: [{ date: "24 dic 2026", title: "Se traduce con la app", body: "Los textos que trae de fábrica salen de `useT`: en inglés ya no aparecen en español. Si pasas los tuyos, ganan igual que antes." }, BASE_HISTORY, BORN_0922("Sortable", "Listas reordenables con puntero y teclado, con anuncios para lectores de pantalla.")],
};

/* ── Kanban ────────────────────────────────────────────────────────────────────────────── */

const COLUMNS: KanbanColumn[] = [
  { id: "todo", title: "Por llamar", tone: "default", description: "Se están alejando" },
  { id: "doing", title: "Llamados", tone: "primary", limit: 3 },
  { id: "done", title: "Agendados", tone: "positive" },
];

const ITEMS: KanbanItem[] = [
  { id: "k1", columnId: "todo", title: "Santiago Pérez", description: "Hace 42 días · venía cada 3 semanas", meta: "Mateo", badges: <Badge variant="negative">Urgente</Badge> },
  { id: "k2", columnId: "todo", title: "Andrés Gómez", description: "Hace 30 días", meta: "Camilo" },
  { id: "k3", columnId: "doing", title: "Julián Torres", description: "No contestó · volver a llamar", meta: "Daniela" },
  { id: "k4", columnId: "done", title: "Mateo Rojas", description: "Jueves 10:00 a. m.", meta: "Camilo", badges: <Badge variant="positive">Volvió</Badge> },
];

function moveItem(items: readonly KanbanItem[], itemId: string, toColumnId: string, toIndex: number): KanbanItem[] {
  const moving = items.find((item) => item.id === itemId);
  if (!moving) return [...items];
  const rest = items.filter((item) => item.id !== itemId);
  const inTarget = rest.filter((item) => item.columnId === toColumnId);
  const anchor = inTarget[toIndex];
  const at = anchor ? rest.indexOf(anchor) : rest.length;
  return [...rest.slice(0, at), { ...moving, columnId: toColumnId }, ...rest.slice(at)];
}

function FollowUpBoard({ columns = COLUMNS, initial = ITEMS, width = 220 }: { columns?: KanbanColumn[]; initial?: KanbanItem[]; width?: number }) {
  const [items, setItems] = React.useState(initial);
  return <Kanban aria-label="Seguimiento de clientes" columns={columns} items={items} columnWidth={width} onItemMove={(id, to, index) => setItems((current) => moveItem(current, id, to, index))} />;
}

export const kanbanVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Columnas por etapa y tarjetas que se mueven entre ellas, con puntero o teclado.",
    items: [
      { id: "column", label: "Columna", note: "Cada etapa es una columna con su tono y su cuenta.", code: '<Kanban columns={[{ id: "todo", title: "Por llamar" }]} items={items} onItemMove={move} />', render: () => <div className="origin-center scale-[0.85]"><FollowUpBoard width={200} columns={[COLUMNS[0]]} initial={[{ id: "k2", columnId: "todo", title: "Andrés Gómez", meta: "Camilo" }]} /></div> },
      { id: "limit", label: "Con límite", note: "limit avisa cuando la columna pasa de lo que se puede atender.", code: '{ id: "doing", title: "Llamados", limit: 1 }', render: () => <div className="origin-center scale-[0.85]"><FollowUpBoard width={200} columns={[{ ...COLUMNS[1], limit: 1 }]} initial={[{ id: "k3", columnId: "doing", title: "Julián Torres" }, { id: "k2", columnId: "doing", title: "Andrés Gómez" }]} /></div> },
      { id: "empty", label: "Columna vacía", note: "emptyColumnLabel en la que no tiene tarjetas.", code: '<Kanban emptyColumnLabel="Nadie por aquí" … />', render: () => <div className="origin-center scale-[0.85]"><FollowUpBoard width={200} columns={[COLUMNS[2]]} initial={[]} /></div> },
    ],
  },
  anatomy: {
    lead: "Columnas con cabecera y tarjetas que se arrastran enteras.",
    render: () => <FollowUpBoard />,
    marks: ["La cabecera: título, tono, cuántas tiene y el límite si lo hay.", "La tarjeta: título, descripción, badges y meta.", "El hueco donde cae al soltar.", "Con el teclado, la tarjeta levantada se resalta y se anuncia."],
    // El hueco y la tarjeta levantada solo existen al mover: se señalan la lista de «Agendados» y una tarjeta de «Llamados».
    parts: [
      "section > header",
      '[aria-roledescription="tarjeta reordenable"]',
      'section[aria-label="Agendados"] > ul',
      'section[aria-label="Llamados"] [aria-roledescription="tarjeta reordenable"]',
    ],
  },
  inAction: { lead: "El seguimiento de la semana: mueve a cada cliente según la llamada.", hint: "Arrastra una tarjeta o usa Espacio y las flechas", render: () => <FollowUpBoard width={240} /> },
  keyboard: [
    { key: "Tab", does: "va de una tarjeta a la siguiente" },
    { key: "Espacio / Enter", does: "levanta la tarjeta; otra vez, la suelta" },
    { key: "↑ / ↓", does: "con la tarjeta levantada, la sube o baja en su columna" },
    { key: "← / →", does: "con la tarjeta levantada, la pasa a la columna vecina" },
    { key: "Escape", does: "cancela y la devuelve a donde estaba" },
  ],
  checks: [
    { id: "move", title: "onItemMove guarda el cambio", detail: "Sin él el tablero solo se mira; toIndex ya excluye la tarjeta movida.", code: "onItemMove={(id, to, index) => …}" },
    { id: "few", title: "Pocas columnas", detail: "Tres a cinco etapas; más y no cabe sin scroll lateral.", code: "columns={[todo, doing, done]}" },
    { id: "limit", title: "El límite es real", detail: "limit solo donde la etapa tiene un tope que se pueda atender.", code: "limit: 3" },
    { id: "keyboard", title: "Se puede sin ratón", detail: "Levanta con Espacio y muévela con flechas; pruébalo.", code: "Espacio · ← → ↑ ↓ · Escape" },
    { id: "label", title: "El tablero tiene nombre", detail: "aria-label con lo que se sigue.", code: 'aria-label="Seguimiento de clientes"' },
  ],
  rules: [
    {
      title: "Dos columnas o más",
      bad: { note: "Un tablero de una columna es una lista con más ruido.", render: () => <FollowUpBoard width={200} columns={[COLUMNS[0]]} initial={ITEMS.filter((item) => item.columnId === "todo").map((item) => ({ ...item, badges: undefined }))} /> },
      good: { note: "Con una sola etapa, Sortable: se ordena igual y ocupa menos.", render: () => <div className="w-[240px]"><StepList count={3} /></div> },
    },
    {
      title: "Límite solo donde importa",
      bad: { note: "Todas con límite: el aviso se vuelve decoración.", render: () => <FollowUpBoard width={140} columns={COLUMNS.slice(0, 2).map((column) => ({ ...column, limit: 2, description: undefined }))} initial={SHORT_ITEMS} /> },
      good: { note: "limit en «Llamados», que es la que tiene un tope real.", render: () => <FollowUpBoard width={140} columns={COLUMNS.slice(0, 2).map((column) => ({ ...column, description: undefined }))} initial={SHORT_ITEMS} /> },
    },
  ],
  history: [{ date: "24 dic 2026", title: "Se traduce con la app", body: "Los textos que trae de fábrica salen de `useT`: en inglés ya no aparecen en español. Si pasas los tuyos, ganan igual que antes." }, BASE_HISTORY, BORN_0922("Kanban", "Tablero de columnas con arrastre, límite por columna y teclado.")],
};

/* ── Haz y evita ───────────────────────────────────────────────────────────────────────── */

function MixedLeadingList() {
  return (
    <ListItemGroup className="w-[270px]">
      <ListItem size="sm" leading={<Person name="Santiago Pérez" />} title="Santiago Pérez" meta="hace 12 días" />
      <ListItem size="sm" leading={<IconTile icon={<ThemaIcon name="scissors" />} />} title="Mateo Rojas" meta="hace 20 días" />
      <ListItem size="sm" title="Andrés Gómez" meta="hace 34 días" />
    </ListItemGroup>
  );
}

function ManyActions() {
  return (
    <span className="flex">
      {([["phone", "Llamar"], ["chat", "Escribir"], ["calendar", "Reagendar"], ["edit", "Editar"]] as const).map(([icon, verb]) => (
        <Button key={icon} variant="ghost" size="icon-sm" aria-label={`${verb} a Julián Torres`}>
          <ThemaIcon name={icon} size="sm" />
        </Button>
      ))}
    </span>
  );
}

const DEEP_TREE: TreeNode[] = [
  {
    id: "d-centro",
    label: "Sede Centro",
    icon: <ThemaIcon name="building" size="sm" />,
    children: [
      {
        id: "d-equipo",
        label: "Equipo",
        icon: <ThemaIcon name="users" size="sm" />,
        children: [
          {
            id: "d-mateo",
            label: "Mateo",
            icon: <ThemaIcon name="barberChair" size="sm" />,
            children: [{ id: "d-servicios", label: "Servicios", icon: <ThemaIcon name="scissors" size="sm" />, children: [{ id: "d-fade", label: "Fade bajo · $38.000" }] }],
          },
        ],
      },
    ],
  },
];

/** Pasos del servicio con un botón «Quitar» en cada fila. */
function RemovableSteps({ handle }: { handle: boolean }) {
  const [items, setItems] = React.useState(() => STEPS.slice(0, 3));
  return (
    <Sortable
      className="w-[250px]"
      aria-label="Pasos del servicio"
      items={items}
      getId={(item) => item.id}
      getLabel={(item) => item.label}
      onReorder={setItems}
      handle={handle}
      renderItem={(item) => (
        <span className="flex flex-1 items-center justify-between gap-2 text-sm">
          <span className="text-text-primary">{item.label}</span>
          <Button size="xs" variant="ghost" onClick={() => setItems((current) => current.filter((step) => step.id !== item.id))}>Quitar</Button>
        </span>
      )}
    />
  );
}

const SHORT_ITEMS: KanbanItem[] = [
  { id: "s1", columnId: "todo", title: "Santiago Pérez", meta: "Mateo" },
  { id: "s2", columnId: "doing", title: "Julián Torres", meta: "Daniela" },
];
