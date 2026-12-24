import { CommentLayer, CommentPin, CommentsPanel, CommentsProvider, CommentsToggle, useComments, type CommentThread } from "@/components/comments";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import type { DocVisual } from "../types";
import { MOLD_HISTORY, Pinned, Thumb } from "../ai/visuals/kit";

/**
 * Los bloques visuales de los comentarios sobre una pantalla (CommentLayer, CommentsPanel y
 * CommentsToggle), con el equipo de la barbería comentando la agenda.
 */

const ME = { id: "mateo", name: "Mateo Rojas" };
const DANIELA = { id: "daniela", name: "Daniela Osorio" };
const CAMILO = { id: "camilo", name: "Camilo Herrera" };
const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

const THREADS: CommentThread[] = [
  {
    id: "t-1",
    x: 30,
    y: 38,
    resolved: false,
    unread: true,
    location: { module: "Calendario", section: "Agenda de hoy", element: "Cita de Santiago Pérez" },
    messages: [
      { id: "m-1", author: DANIELA, body: "Esta cita se ve igual que las cobradas: ¿le ponemos el color de pendiente?", createdAt: ago(40) },
      { id: "m-2", author: ME, body: "Sí, que salte más. Lo reviso hoy.", createdAt: ago(12) },
    ],
  },
  {
    id: "t-2",
    x: 72,
    y: 62,
    resolved: false,
    unread: false,
    location: { module: "Calendario", element: "Botón «Cobrar»" },
    messages: [{ id: "m-3", author: CAMILO, body: "En el celular el botón de cobrar queda muy abajo.", createdAt: ago(180) }],
  },
  {
    id: "t-3",
    x: 55,
    y: 22,
    resolved: true,
    unread: false,
    messages: [{ id: "m-4", author: DANIELA, body: "Faltaba la hora de cierre del sábado. Ya está.", createdAt: ago(60 * 26) }],
  },
];
const RESOLVED_ONLY: CommentThread[] = THREADS.map((thread) => ({ ...thread, resolved: true, unread: false }));

/** La pantalla que se comenta: la agenda de hoy en pequeño. */
function AgendaSurface() {
  return (
    <div className="flex h-full flex-col gap-2 p-4">
      <p className="text-sm font-semibold text-text-primary">Agenda de hoy · Chapinero</p>
      {["9:00 · Santiago Pérez · Fade", "9:45 · Andrés Gómez · Barba", "10:30 · Julián Torres · Corte clásico"].map((row) => (
        <div key={row} className="rounded-xl border border-border/60 bg-surface px-3 py-2 text-xs text-text-secondary">{row}</div>
      ))}
      <Button size="sm" className="mt-auto self-end">Cobrar</Button>
    </div>
  );
}

/** El botón «Comentar» de la propia superficie, para entrar al modo sin el panel. */
function ModeButton() {
  const { mode, setMode, open, setOpen } = useComments();
  const commenting = open && mode === "comment";
  return (
    <Button
      type="button"
      size="sm"
      variant={commenting ? "secondary" : "outline"}
      aria-pressed={commenting}
      onClick={() => {
        setOpen(true);
        setMode(commenting ? "browse" : "comment");
      }}
    >
      <ThemaIcon name="chat" size="xs" />
      {commenting ? "Navegar" : "Comentar"}
    </Button>
  );
}

interface ScreenProps {
  threads?: CommentThread[];
  open?: boolean;
  panel?: boolean;
  modeButton?: boolean;
  shortcuts?: boolean;
  height?: string;
}

function CommentedScreen({ threads = THREADS, open = true, panel = false, modeButton = false, shortcuts = false, height = "h-[340px]" }: ScreenProps) {
  return (
    <CommentsProvider currentUser={ME} defaultThreads={threads} defaultOpen={open} shortcuts={shortcuts}>
      {/* En el celular el panel es `fixed`: con `transform-gpu` ocupa el marco y no la ventana. */}
      <div className={`flex w-full transform-gpu overflow-hidden rounded-2xl border border-border/60 bg-background ${height}`}>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3">
            <span className="text-xs font-semibold text-text-primary">Calendario</span>
            <div className="flex items-center gap-2">
              {modeButton && <ModeButton />}
              <CommentsToggle iconOnly />
            </div>
          </header>
          <CommentLayer className="flex-1">
            <AgendaSurface />
          </CommentLayer>
        </div>
        {panel && <CommentsPanel className="max-w-full max-md:!bg-background" />}
      </div>
    </CommentsProvider>
  );
}

/** Un pin suelto sobre un trozo de superficie, para ver sus estados uno a uno. */
function PinSpot({ unread, resolved, selected, pending, author = DANIELA }: { unread?: boolean; resolved?: boolean; selected?: boolean; pending?: boolean; author?: { id: string; name: string } }) {
  return (
    <div className="relative h-24 w-40 rounded-xl border border-dashed border-border/70">
      <CommentPin author={author} x={30} y={70} unread={unread} resolved={resolved} selected={selected} pending={pending} label={`${author.name}: comentario`} />
    </div>
  );
}

/* ── CommentLayer ──────────────────────────────────────────────────────────────────────── */

export const commentLayerVisual: DocVisual = {
  variants: {
    layout: "wide",
    title: "Modos",
    lead: "La capa envuelve la pantalla; lo que pinta depende de si el panel está abierto y del modo. Toca uno.",
    items: [
      { id: "closed", label: "Cerrada", note: "Con el panel cerrado no pinta nada: la pantalla se usa normal.", code: "<CommentLayer>{pantalla}</CommentLayer>", render: () => <Thumb width={520} height={340} scale={0.42}><CommentedScreen open={false} /></Thumb> },
      { id: "browse", label: "Navegar", note: "Abierta: los pins de la vista encima; el contenido sigue respondiendo.", code: "<CommentsProvider defaultOpen>…<CommentLayer>…</CommentLayer></CommentsProvider>", render: () => <Thumb width={520} height={340} scale={0.42}><CommentedScreen /></Thumb> },
      { id: "comment", label: "Comentar", note: "Un clic deja un pin en borrador con su caja; pruébalo en En acción.", code: 'setMode("comment")', render: () => <Thumb width={520} height={340} scale={0.42}><CommentedScreen modeButton /></Thumb> },
    ],
  },
  anatomy: {
    lead: "Una capa encima de la pantalla, en porcentajes para que el pin no se mueva al cambiar el ancho.",
    render: () => (
      <Pinned pins={["top-14 left-4", "top-[40%] left-[28%]", "bottom-4 left-1/2"]} className="w-full">
        <CommentedScreen />
      </Pinned>
    ),
    marks: ["La superficie: tu pantalla, sin cambios.", "Los pins: la punta en el punto exacto del clic, con el avatar de quien abrió el hilo.", "En modo comentar, la pastilla «Haz clic donde quieras comentar · Navegar»."],
  },
  states: {
    lead: "Cada pin cuenta el estado de su hilo. Se recorren solos.",
    items: [
      { id: "read", label: "Leído", note: "La gota con el avatar.", render: () => <PinSpot /> },
      { id: "unread", label: "Sin leer", note: "unread: un punto primario arriba.", render: () => <PinSpot unread /> },
      { id: "selected", label: "Elegido", note: "El hilo abierto en el panel: borde primario y un poco más grande.", render: () => <PinSpot selected /> },
      { id: "pending", label: "Borrador", note: "pending: late hasta que se escribe el comentario.", render: () => <PinSpot pending author={ME} /> },
      { id: "resolved", label: "Resuelto", note: "Se apaga, pero no desaparece si el filtro lo deja.", render: () => <PinSpot resolved /> },
    ],
  },
  inAction: { lead: "Comentar la agenda: entra a Comentar, toca donde quieras y escribe.", hint: "Pulsa «Comentar» y toca la agenda", render: () => <CommentedScreen modeButton panel height="h-[460px]" /> },
  keyboard: [
    { key: "C", does: "entra o sale del modo comentar (si no estás escribiendo)" },
    { key: "Escape", does: "suelta lo que haya: el borrador, luego el modo, luego el hilo elegido" },
    { key: "Enter", does: "en la caja del borrador, envía; Shift + Enter baja de línea" },
    { key: "Tab", does: "recorre los pins: cada uno es un botón con quién y qué dijo" },
  ],
  checks: [
    { id: "label", title: "El pin dice qué hay", detail: "Su nombre es «autor: comentario»: un lector de pantalla lo recorre sin abrirlo.", code: "label={`${author}: ${body}`}" },
    { id: "percent", title: "Posición en porcentaje", detail: "x e y van de 0 a 100: revisa la pantalla a 375 y a 1440 px.", code: "x={30} y={38}" },
    { id: "context", title: "Una vista, sus pins", detail: "Con varias vistas (tablet, monitor) pasa context para pintar solo los de la activa.", code: 'context="tablet"' },
    { id: "locate", title: "Dónde se dejó", detail: "locate guarda módulo, sección y elemento junto al comentario.", code: "locate={locateFromPoint}" },
    { id: "shortcuts", title: "Un atajo por página", detail: "Con dos proveedores en la misma página, apaga los atajos de uno.", code: "shortcuts={false}" },
  ],
  rules: [
    {
      title: "Un hilo, un pin",
      bad: { note: "Cinco pins sobre «Cobrar»: nadie sabe cuál abrir primero.", render: () => <PinBoard pins={CROWDED_PINS} /> },
      good: { note: "Se responde en el hilo: un pin con su conversación dentro.", render: () => <PinBoard pins={[{ id: "one", author: DANIELA, x: 72, y: 78, unread: true }]} /> },
    },
    {
      title: "El pin cuenta su estado",
      bad: { note: "Todos iguales: no se ve qué es nuevo ni qué ya se resolvió.", render: () => <PinBoard pins={PLAIN_PINS} /> },
      good: { note: "unread marca lo nuevo y resolved apaga lo cerrado.", render: () => <PinBoard pins={STATUS_PINS} /> },
    },
  ],
  history: [MOLD_HISTORY, { date: "21 oct 2026", title: "En toda la plataforma", body: "Se comenta desde la cabecera y cada comentario guarda dónde se dejó." }, { date: "16 oct 2026", title: "Nace la familia de comentarios", body: "Pins al estilo de Figma sobre la vista previa de la reserva." }],
};

/* ── CommentsPanel ─────────────────────────────────────────────────────────────────────── */

export const commentsPanelVisual: DocVisual = {
  variants: {
    layout: "wide",
    title: "Qué lista",
    lead: "El panel lista los hilos que pasan el filtro. Toca uno.",
    items: [
      { id: "list", label: "Con pendientes", note: "Del más reciente al más viejo; los no leídos con su punto.", code: "<CommentsPanel />", render: () => <Thumb width={760} height={420} scale={0.33}><CommentedScreen panel height="h-[420px]" /></Thumb> },
      { id: "resolved", label: "Todo resuelto", note: "El filtro «Pendientes» se queda vacío: cambia a «Resueltos».", code: "<CommentsPanel />", render: () => <Thumb width={760} height={420} scale={0.33}><CommentedScreen panel threads={RESOLVED_ONLY} height="h-[420px]" /></Thumb> },
      { id: "empty", label: "Sin comentarios", note: "El vacío invita a pulsar «Comentar».", code: "<CommentsPanel />", render: () => <Thumb width={760} height={420} scale={0.33}><CommentedScreen panel threads={[]} height="h-[420px]" /></Thumb> },
    ],
  },
  anatomy: {
    lead: "El panel lateral derecho, junto a la superficie (la empuja, no la tapa).",
    render: () => (
      <Pinned pins={["top-3 right-[30%]", "top-14 right-[30%]", "top-28 right-[30%]"]} >
        <Thumb width={760} height={420} scale={0.55}><CommentedScreen panel height="h-[420px]" /></Thumb>
      </Pinned>
    ),
    marks: ["La cabecera: «Comentar» o «Navegar» y cerrar.", "Los filtros: pendientes, resueltos o todos; leídos o no.", "La lista: cada hilo con su autor, cuándo, dónde y respuestas. Al tocarlo se abre la conversación."],
  },
  states: {
    lead: "Lo que enseña según los hilos que hay. Se recorren solos.",
    items: [
      { id: "unread", label: "Con sin leer", render: () => <Thumb width={760} height={420} scale={0.5}><CommentedScreen panel height="h-[420px]" /></Thumb> },
      { id: "all-resolved", label: "Todo resuelto", render: () => <Thumb width={760} height={420} scale={0.5}><CommentedScreen panel threads={RESOLVED_ONLY} height="h-[420px]" /></Thumb> },
      { id: "empty", label: "Vacío", render: () => <Thumb width={760} height={420} scale={0.5}><CommentedScreen panel threads={[]} height="h-[420px]" /></Thumb> },
    ],
  },
  inAction: { lead: "Revisar lo que dejó el equipo: abre un hilo, responde y resuélvelo.", hint: "Toca el comentario de Daniela", render: () => <CommentedScreen panel modeButton height="h-[480px]" /> },
  keyboard: [
    { key: "Tab", does: "recorre los filtros, los hilos y, abierto uno, la respuesta y sus acciones" },
    { key: "Enter", does: "abre el hilo; en la respuesta, envía" },
    { key: "Escape", does: "cierra el hilo elegido (con los atajos activos)" },
  ],
  checks: [
    { id: "aside", title: "Es una región con nombre", detail: "role=\"complementary\" con el título del panel: se llega por regiones.", code: 'aria-label="Comentarios"' },
    { id: "push", title: "Empuja, no tapa", detail: "Va al lado de la superficie en un flex; en el celular ocupa la pantalla.", code: '<div className="flex"><CommentLayer />…<CommentsPanel /></div>' },
    { id: "where", title: "Dice dónde", detail: "Pasa location (módulo, sección, elemento) para que el hilo se entienda fuera de contexto.", code: 'location={{ module: "Calendario" }}' },
    { id: "navigate", title: "Hilos de otra vista", detail: "onNavigate cambia de vista para que aparezca el pin.", code: "onNavigate={(thread) => setDevice(thread.context)}" },
  ],
  rules: [
    {
      title: "Cada hilo dice dónde",
      bad: { note: "Sin location, en la lista no se sabe de qué pantalla habla.", render: () => <PanelOnly threads={NO_LOCATION} /> },
      good: { note: "Módulo y elemento junto al comentario: se entiende sin el pin.", render: () => <PanelOnly threads={THREADS.slice(0, 2)} /> },
    },
    {
      title: "Empuja, no tapa",
      bad: { note: "Encima de la agenda tapa los pins que está listando.", render: () => <Thumb width={620} height={340} scale={0.45}><PanelLayout overlay /></Thumb> },
      good: { note: "Al lado, en un flex: la pantalla se encoge y los pins siguen a la vista.", render: () => <Thumb width={620} height={340} scale={0.45}><PanelLayout /></Thumb> },
    },
  ],
  history: [MOLD_HISTORY, { date: "21 oct 2026", title: "Dónde se dejó", body: "Cada hilo cuenta su módulo, sección y elemento." }, { date: "16 oct 2026", title: "Nace CommentsPanel", body: "Lista con filtros y conversación por hilo." }],
};

/* ── CommentsToggle ────────────────────────────────────────────────────────────────────── */

function Toggle({ threads = THREADS, open = false, iconOnly = false }: { threads?: CommentThread[]; open?: boolean; iconOnly?: boolean }) {
  return (
    <CommentsProvider currentUser={ME} defaultThreads={threads} defaultOpen={open} shortcuts={false}>
      <CommentsToggle iconOnly={iconOnly} />
    </CommentsProvider>
  );
}

const TWO_UNREAD: CommentThread[] = THREADS.map((thread, index) => (index < 2 ? { ...thread, unread: true } : thread));

export const commentsToggleVisual: DocVisual = {
  variants: {
    lead: "Con texto en la cabecera o solo el icono. Toca uno.",
    items: [
      { id: "label", label: "Con texto", note: "Desde md se lee «Comentarios»; debajo, solo el icono.", code: "<CommentsToggle />", render: () => <Toggle /> },
      { id: "icon", label: "iconOnly", note: "Para cabeceras apretadas: el contador va en la esquina.", code: "<CommentsToggle iconOnly />", render: () => <Toggle iconOnly /> },
    ],
  },
  anatomy: {
    lead: "Un Button que abre y cierra el panel.",
    render: () => (
      <Pinned pins={["-top-3 -left-3", "-top-3 left-1/3", "-top-3 -right-3"]}>
        <Toggle threads={TWO_UNREAD} />
      </Pinned>
    ),
    marks: ["El icono de conversación.", "El texto (desde md).", "El contador de hilos pendientes sin leer."],
  },
  states: {
    lead: "Se recorren solos.",
    items: [
      { id: "none", label: "Al día", note: "Sin pendientes sin leer: no hay contador.", render: () => <Toggle threads={RESOLVED_ONLY} /> },
      { id: "unread", label: "Con sin leer", note: "El número de hilos pendientes sin leer.", render: () => <Toggle threads={TWO_UNREAD} /> },
      { id: "open", label: "Panel abierto", note: "aria-pressed y la variante secondary.", render: () => <Toggle threads={TWO_UNREAD} open /> },
      { id: "icon-unread", label: "Solo icono", note: "El contador sale a la esquina.", render: () => <Toggle threads={TWO_UNREAD} iconOnly /> },
    ],
  },
  inAction: { lead: "En la cabecera del calendario: abre el panel y los pins aparecen.", hint: "Pulsa el botón de comentarios", render: () => <CommentedScreen open={false} panel height="h-[420px]" /> },
  keyboard: [
    { key: "Tab", does: "llega al botón" },
    { key: "Enter / Espacio", does: "abre o cierra el panel" },
  ],
  checks: [
    { id: "pressed", title: "Anuncia si está abierto", detail: "Lleva aria-pressed: no lo cambies por un botón normal.", code: "aria-pressed={open}" },
    { id: "icon-name", title: "Solo icono con nombre", detail: "Con iconOnly el nombre viene de labels.toggle; no lo dejes vacío.", code: '<CommentsProvider labels={{ toggle: "Comentarios" }}>' },
    { id: "count", title: "El contador se lee", detail: "El número tiene su propio aria-label («2 sin leer»).", code: "labels.unreadCount(n)" },
    { id: "provider", title: "Dentro del proveedor", detail: "Lee el estado de CommentsProvider: fuera de él falla.", code: "<CommentsProvider>…<CommentsToggle /></CommentsProvider>" },
  ],
  rules: [
    {
      title: "El contador ya viene dentro",
      bad: { note: "Un badge por fuera repite el número y se desincroniza.", render: () => <div className="flex items-center gap-2"><Toggle threads={TWO_UNREAD} /><Badge variant="negative">2 nuevos</Badge></div> },
      good: { note: "El toggle cuenta los pendientes sin leer por sí solo.", render: () => <Toggle threads={TWO_UNREAD} /> },
    },
    {
      title: "En la cabecera",
      bad: { note: "Perdido al pie del contenido: solo lo encuentra quien baja.", render: () => <ToggleHeader placement="bottom" /> },
      good: { note: "Junto al título de la pantalla, siempre a mano.", render: () => <ToggleHeader placement="header" /> },
    },
  ],
  history: [MOLD_HISTORY, { date: "16 oct 2026", title: "Nace CommentsToggle", body: "El botón de cabecera con el contador de no leídos." }],
};

/* ── Haz y evita ───────────────────────────────────────────────────────────────────────── */

interface BoardPin {
  id: string;
  author: { id: string; name: string };
  x: number;
  y: number;
  unread?: boolean;
  resolved?: boolean;
}

const CROWDED_PINS: BoardPin[] = [DANIELA, CAMILO, ME, DANIELA, CAMILO].map((author, index) => ({ id: `c-${index}`, author, x: 62 + index * 4, y: 76 + (index % 2) * 6 }));
const PLAIN_PINS: BoardPin[] = [
  { id: "p1", author: DANIELA, x: 28, y: 40 },
  { id: "p2", author: CAMILO, x: 72, y: 78 },
  { id: "p3", author: ME, x: 52, y: 22 },
];
const STATUS_PINS: BoardPin[] = [
  { ...PLAIN_PINS[0], unread: true },
  PLAIN_PINS[1],
  { ...PLAIN_PINS[2], resolved: true },
];
const NO_LOCATION: CommentThread[] = THREADS.slice(0, 2).map((thread) => ({ ...thread, location: undefined }));

/** La agenda en pequeño con pins sueltos encima. */
function PinBoard({ pins }: { pins: BoardPin[] }) {
  return (
    <div className="relative h-[190px] w-[260px] overflow-hidden rounded-2xl border border-border/60 bg-background">
      <AgendaSurface />
      {pins.map((pin) => (
        <CommentPin key={pin.id} author={pin.author} x={pin.x} y={pin.y} unread={pin.unread} resolved={pin.resolved} label={`${pin.author.name}: comentario`} />
      ))}
    </div>
  );
}

/** Solo el panel, abierto y quieto en su columna. */
function PanelOnly({ threads }: { threads: CommentThread[] }) {
  return (
    <Thumb width={384} height={360} scale={0.62}>
      <CommentsProvider currentUser={ME} defaultThreads={threads} defaultOpen shortcuts={false}>
        <div className="flex h-[360px] w-96 overflow-hidden rounded-2xl border border-border/60 bg-surface">
          <CommentsPanel className="static h-full w-96 border-l-0" />
        </div>
      </CommentsProvider>
    </Thumb>
  );
}

/** La pantalla con el panel al lado (bien) o flotando encima (mal). */
function PanelLayout({ overlay = false }: { overlay?: boolean }) {
  return (
    <CommentsProvider currentUser={ME} defaultThreads={THREADS} defaultOpen shortcuts={false}>
      <div className="relative flex h-[340px] w-[620px] overflow-hidden rounded-2xl border border-border/60 bg-background">
        <CommentLayer className="min-w-0 flex-1" hideHint>
          <AgendaSurface />
        </CommentLayer>
        <CommentsPanel className={overlay ? "absolute inset-y-0 right-24 h-full w-96 shadow-premium" : "static h-full w-96"} />
      </div>
    </CommentsProvider>
  );
}

/** Una pantalla con el toggle en la cabecera o perdido al pie. */
function ToggleHeader({ placement }: { placement: "header" | "bottom" }) {
  return (
    <div className="flex h-44 w-[260px] flex-col overflow-hidden rounded-2xl border border-border/60 bg-background">
      <header className="flex h-10 shrink-0 items-center justify-between border-b border-border/60 px-3">
        <span className="text-xs font-semibold text-text-primary">Calendario</span>
        {placement === "header" && <Toggle threads={TWO_UNREAD} iconOnly />}
      </header>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        {["9:00 · Santiago Pérez", "9:45 · Andrés Gómez"].map((row) => (
          <div key={row} className="rounded-lg border border-border/60 bg-surface px-2.5 py-1.5 text-xs text-text-secondary">{row}</div>
        ))}
        {placement === "bottom" && <div className="mt-auto self-start"><Toggle threads={TWO_UNREAD} iconOnly /></div>}
      </div>
    </div>
  );
}
