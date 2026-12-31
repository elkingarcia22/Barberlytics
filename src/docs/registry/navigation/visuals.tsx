import * as React from "react";
import { useAnatomyActive } from "../../components/anatomyActive";
import { ThemaIcon } from "@/icons";
import {
  Breadcrumbs,
  PaginationShell,
  Scrollspy,
  Stepper,
  TabsNav,
  ThemaMobileTabBar,
  ThemaProductHeader,
  ThemaTabs,
  type NavigationItem,
  type ScrollspySection,
  type StepperStep,
  type TabItem,
} from "@/components/navigation";
import { GlobalSearch, type SearchNavigateItem, type SearchObjectItem } from "@/components/search";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../types";

/**
 * Los bloques visuales de la navegación: migas, búsqueda general, paginación, índice de la
 * página, pasos, pestañas, barra del celular y cabecera de producto. La búsqueda abre un diálogo
 * y cada instancia escucha ⌘K, así que sus tipos se pintan quietos (MiniSearch) y la de verdad
 * es la de Pruébalo.
 */

const CARD = "w-full max-w-md rounded-3xl border border-border/60 bg-surface p-5 shadow-premium";
const HISTORY_MOLD = { date: "17 dic 2026", title: "Ficha con el molde de Botón", body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad." };

/** Una marca numerada que se enciende por turnos para señalar una parte. */
function Mark({ n, active }: { n: number; active: boolean }) {
  return (
    <span aria-hidden="true" className={cn("flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground transition-[transform,opacity] duration-500 ease-out-expo motion-reduce:transition-none", active ? "scale-110 opacity-100" : "scale-90 opacity-50")}>
      {n}
    </span>
  );
}

function useCycle(count: number, delay = 1600): number {
  const reduced = useReducedMotion();
  const [index, setIndex] = React.useState(0);
  React.useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % count), delay);
    return () => window.clearInterval(timer);
  }, [reduced, count, delay]);
  // Dentro de la Anatomía manda la parte elegida en la lista, no el reloj.
  const chosen = useAnatomyActive();
  if (chosen !== null) return chosen;
  return reduced ? -1 : index;
}

/** Fila de marcas con su leyenda, encima o debajo de la pieza. */
function MarkRow({ from, count, active, legend }: { from: number; count: number; active: number; legend: string }) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: count }, (_, offset) => <Mark key={offset} n={from + offset} active={active === -1 || active === from + offset - 1} />)}
      <span className="text-[11px] text-text-muted">{legend}</span>
    </div>
  );
}

const NOOP = () => undefined;

/* ── Breadcrumbs ───────────────────────────────────────────────────────────────────────── */

const CRUMBS_LINKED = [
  { label: "Clientes", onClick: NOOP },
  { label: "Santiago Pérez", onClick: NOOP },
  "Historial de visitas",
];

function BreadcrumbsAnatomy() {
  const active = useCycle(3);
  return (
    <div className="flex flex-col items-start gap-3">
      <MarkRow from={1} count={2} active={active} legend="tramo con destino · separador" />
      <Breadcrumbs items={CRUMBS_LINKED} className="text-sm" />
      <MarkRow from={3} count={1} active={active} legend="la página actual, sin enlace" />
    </div>
  );
}

function BreadcrumbsScene() {
  const [path, setPath] = React.useState<string[]>(["Clientes", "Santiago Pérez", "Historial de visitas"]);
  const items = path.map((label, index) => (index === path.length - 1 ? label : { label, onClick: () => setPath(path.slice(0, index + 1)) }));
  return (
    <div className={CARD}>
      <Breadcrumbs items={items} />
      <p key={path.length} className="dos-rise mt-4 font-heading text-lg font-bold text-text-primary">{path[path.length - 1]}</p>
      <p className="text-sm text-text-secondary">{path.length === 1 ? "La lista de clientes." : path.length === 2 ? "La ficha del cliente." : "Siete visitas desde marzo."}</p>
      {path.length < 3 && <Button variant="link" size="sm" className="mt-2 px-0" onClick={() => setPath(["Clientes", "Santiago Pérez", "Historial de visitas"])}>Volver al historial</Button>}
    </div>
  );
}

/** Las migas encima del título de la página, como van en una pantalla. */
function CrumbPage({ items, title }: { items: readonly (string | { label: string; onClick: () => void })[]; title: string }) {
  return (
    <div className="flex w-[260px] flex-col gap-1.5">
      <Breadcrumbs items={items} />
      <p className="font-heading text-lg font-bold text-text-primary">{title}</p>
    </div>
  );
}

export const breadcrumbsVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Dónde se está, de la raíz a la página. Toca uno.",
    items: [
      { id: "linked", label: "Con destino", note: "Los tramos con onClick vuelven atrás; el último no.", code: '<Breadcrumbs items={[{ label: "Clientes", onClick: irAClientes }, "Santiago Pérez"]} />', render: () => <Breadcrumbs items={CRUMBS_LINKED} /> },
      { id: "context", label: "Solo contexto", note: "Strings sueltos: secciones sin pantalla propia.", code: '<Breadcrumbs items={["Configuración", "Reserva online", "Apariencia"]} />', render: () => <Breadcrumbs items={["Configuración", "Reserva online", "Apariencia"]} /> },
      { id: "long", label: "Nombre largo", note: "La página actual se recorta; los tramos de antes no.", code: '<Breadcrumbs items={["Servicios", "Corte clásico con degradado…"]} className="max-w-[260px]" />', render: () => <Breadcrumbs items={[{ label: "Servicios", onClick: NOOP }, "Corte clásico con degradado bajo y perfilado de barba"]} className="max-w-[260px]" /> },
    ],
  },
  anatomy: {
    lead: "Un <nav> con tramos de texto o botón y un chevrón entre ellos.",
    render: () => <BreadcrumbsAnatomy />,
    marks: [
      "Un tramo con destino: un botón que vuelve a esa pantalla.",
      "El separador, decorativo; en el celular se esconde con los tramos de antes.",
      "La página actual: texto en negrita, nunca enlace, recortado si no cabe.",
    ],
  },
  inAction: { lead: "Subir desde el historial de un cliente a su ficha o a la lista, un tramo a la vez.", hint: "Toca un tramo", render: () => <BreadcrumbsScene /> },
  rules: [
    {
      title: "Desde dos niveles",
      bad: { note: "Una miga sola repite el título y no lleva a ningún sitio.", render: () => <CrumbPage items={["Clientes"]} title="Clientes" /> },
      good: { note: "Con dos niveles ya ubica: de dónde viene y cómo volver.", render: () => <CrumbPage items={[{ label: "Clientes", onClick: NOOP }, "Santiago Pérez"]} title="Santiago Pérez" /> },
    },
    {
      title: "Cinco niveles como mucho",
      bad: { note: "Siete tramos: la ruta entera pesa más que la página.", render: () => <CrumbPage items={[{ label: "Configuración", onClick: NOOP }, { label: "Sede Centro", onClick: NOOP }, { label: "Reserva online", onClick: NOOP }, { label: "Apariencia", onClick: NOOP }, { label: "Colores", onClick: NOOP }, { label: "Botones", onClick: NOOP }, "Primario"]} title="Primario" /> },
      good: { note: "Los intermedios se colapsan en «…»: queda la raíz y lo cercano.", render: () => <CrumbPage items={[{ label: "Configuración", onClick: NOOP }, "…", { label: "Botones", onClick: NOOP }, "Primario"]} title="Primario" /> },
    },
    {
      title: "Etiquetas cortas",
      bad: { note: "Frases enteras en cada tramo: la miga se vuelve un párrafo.", render: () => <CrumbPage items={[{ label: "Listado de todos los clientes", onClick: NOOP }, "Ficha completa de Santiago Pérez"]} title="Santiago Pérez" /> },
      good: { note: "El nombre de cada pantalla, tal como sale en el menú.", render: () => <CrumbPage items={[{ label: "Clientes", onClick: NOOP }, "Santiago Pérez"]} title="Santiago Pérez" /> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "pasa por los tramos con destino; los de solo contexto y el actual no se enfocan" },
    { key: "Enter / Espacio", does: "va a la pantalla del tramo" },
  ],
  checks: [
    { id: "current", title: "La última es donde se está", detail: "Nunca enlace: aunque traiga onClick, no se puede tocar.", code: '"Historial de visitas"' },
    { id: "nav", title: "Un nav con nombre", detail: "El componente ya pone aria-label; no lo envuelvas en otro nav.", code: 'aria-label={t("common.breadcrumb")} // «Dónde estás»' },
    { id: "real", title: "Tramos que existen", detail: "Solo con onClick los que tienen pantalla; los demás, string.", code: '{ label: "Clientes", onClick }' },
    { id: "mobile", title: "En el celular, un título", detail: "Por debajo de 1024 px, dentro del marco, son el título de la cabecera con «Atrás».", code: "resize_window 375" },
  ],
  history: [HISTORY_MOLD],
};

/* ── GlobalSearch ──────────────────────────────────────────────────────────────────────── */

function MiniTrigger({ label = "Buscar o preguntar" }: { label?: string }) {
  return (
    <span className="flex h-8 w-[240px] items-center gap-2 rounded-md border border-border/70 bg-surface px-2.5 text-[13px] text-text-muted">
      <ThemaIcon name="search" className="size-3.5" />
      <span>{label}</span>
      <Kbd size="sm" className="ml-auto">⌘K</Kbd>
    </span>
  );
}

/** La búsqueda abierta, pintada quieta: la forma del diálogo sin portal ni velo. */
function MiniSearch({ query, scopes, rows, footer }: { query?: string; scopes?: boolean; rows: { group: string; items: { title: string; meta?: string; action: string; active?: boolean }[] }[]; footer?: string }) {
  return (
    <div className="w-[300px] overflow-hidden rounded-xl bg-popover text-sm shadow-premium ring-1 ring-foreground/10">
      <div data-anatomy-part="1" className="flex items-center gap-2.5 border-b border-border/60 px-3 py-2.5">
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><ThemaIcon name="search" className="size-4" /></span>
        <span className={cn("flex-1 truncate", query ? "text-text-primary" : "text-text-muted")}>{query ?? "Busca un cliente, una pantalla…"}</span>
        <Kbd size="sm">esc</Kbd>
      </div>
      {scopes && (
        <div data-anatomy-part="2" className="flex items-center gap-1 border-b border-border/60 px-3 py-2 text-[12px]">
          <span className="rounded-md bg-primary px-2 py-0.5 font-medium text-primary-foreground">Todo</span>
          <span className="px-2 py-0.5 text-text-secondary">Registros</span>
          <span className="px-2 py-0.5 text-text-secondary">Pantallas</span>
          <span className="ml-auto text-[11px] text-text-muted">3 resultados</span>
        </div>
      )}
      <div className="flex flex-col gap-0.5 p-1.5">
        {rows.map((section) => (
          <React.Fragment key={section.group}>
            <p data-anatomy-part="3" className="px-2 pb-1 pt-2 text-[10.5px] font-semibold uppercase tracking-wider text-text-muted">{section.group}</p>
            {section.items.map((item) => (
              <span key={item.title} className={cn("flex items-center gap-2 rounded-lg px-2 py-1.5", item.active && "bg-accent")}>
                <span data-anatomy-part="3" className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-text-primary">{item.title}</span>
                  {item.meta && <span className="truncate text-[11px] text-text-muted">{item.meta}</span>}
                </span>
                <span data-anatomy-part="4" className="text-[11px] text-text-muted">{item.action}</span>
              </span>
            ))}
          </React.Fragment>
        ))}
      </div>
      {footer && <p className="border-t border-border/60 px-3 py-2 text-[11px] text-text-muted">{footer}</p>}
    </div>
  );
}

/** Una lista con su propio campo: lo que se filtra en la pantalla, sin abrir la búsqueda general. */
function TableWithSearch({ global }: { global: boolean }) {
  return (
    <div className="flex w-[260px] flex-col gap-2">
      {global ? <MiniTrigger label="Buscar en esta tabla" /> : <Input aria-label="Buscar cliente" placeholder="Buscar cliente…" className="h-8" />}
      <ul className="flex flex-col divide-y divide-border/60 rounded-xl border border-border/60 bg-surface px-3 text-sm">
        {["Santiago Pérez", "Mateo Rojas", "Julián Torres"].map((name) => <li key={name} className="py-1.5 text-text-primary">{name}</li>)}
      </ul>
    </div>
  );
}

/** La búsqueda de verdad en la cabecera de la agenda: lo que se elige se cuenta debajo. */
function AgendaSearchScene() {
  const [done, setDone] = React.useState<string | null>(null);
  const objects = React.useMemo<SearchObjectItem[]>(
    () => [
      { id: "santiago", title: "Santiago Pérez", meta: ["cliente", "14 visitas", "Sede Centro"], keywords: ["300 123 4567"], onSelect: () => setDone("Se abrió la ficha de Santiago Pérez.") },
      { id: "mateo-r", title: "Mateo Rojas", meta: ["cliente", "6 visitas"], keywords: ["311 222 3344"], onSelect: () => setDone("Se abrió la ficha de Mateo Rojas.") },
      { id: "mateo", title: "Mateo Ruiz", meta: ["barbero", "Sede Centro", "6 citas hoy"], onSelect: () => setDone("Se abrió la agenda de Mateo Ruiz.") },
      { id: "fade", title: "Fade bajo", meta: ["servicio", "40 min", "$38.000"], keywords: ["degradado"], onSelect: () => setDone("Se abrió el servicio Fade bajo en el catálogo.") },
    ],
    []
  );
  const navigate = React.useMemo<SearchNavigateItem[]>(
    () => [
      { id: "caja", path: ["Dinero", "Caja"], onSelect: () => setDone("Fuiste a Dinero › Caja.") },
      { id: "retencion", path: ["Clientes", "Retención"], onSelect: () => setDone("Fuiste a Clientes › Retención.") },
      { id: "horario", path: ["Configuración", "Horario de trabajo"], onSelect: () => setDone("Fuiste a Configuración › Horario de trabajo.") },
    ],
    []
  );
  return (
    <div className={CARD}>
      <div className="flex items-center justify-between gap-3">
        <span className="flex flex-col"><span className="text-sm font-semibold text-text-primary">Agenda</span><span className="text-xs text-text-muted">Sede Centro · hoy, 18 citas</span></span>
        <GlobalSearch
          objects={objects}
          navigate={navigate}
          scope="Sede Centro"
          contextLabel="Calendario"
          recentsKey={null}
          placeholder="Busca un cliente, un servicio o una pantalla"
          onAsk={(question) => setDone(`Clipper responde en su panel: «${question}».`)}
          askHint="Se responde en el panel de Clipper"
        />
      </div>
      <p key={done ?? "none"} className="dos-rise mt-4 flex min-h-5 items-center gap-2 text-sm text-text-secondary">
        <ThemaIcon name={done ? "check" : "search"} className="size-4 text-text-muted" />
        {done ?? "Ábrela y escribe «mateo» o el celular «4567»."}
      </p>
    </div>
  );
}

export const globalSearchVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El disparador vive en la cabecera; lo que se abre cambia con lo escrito. Pintados quietos: la de verdad está en Pruébalo.",
    items: [
      { id: "trigger", label: "Disparador", note: "En la cabecera, con el atajo a la vista.", code: '<GlobalSearch objects={clients} navigate={screens} triggerLabel="Buscar o preguntar" />', render: () => <MiniTrigger /> },
      { id: "home", label: "Al abrir", note: "Sin escribir: las acciones de la pantalla y lo último buscado.", code: 'contextLabel="Calendario" recentsKey="busqueda"', render: () => <MiniSearch rows={[{ group: "En Calendario", items: [{ title: "Nueva cita", action: "N", active: true }, { title: "Ir a hoy", action: "T" }] }, { group: "Recientes", items: [{ title: "Santiago Pérez", meta: "cliente · Sede Centro", action: "Abrir" }] }]} /> },
      { id: "results", label: "Con resultados", note: "Registros y pantallas, con pestañas de alcance y recuento.", code: "objects={clients} navigate={screens}", render: () => <MiniSearch query="mateo" scopes rows={[{ group: "Registros", items: [{ title: "Mateo Rojas", meta: "cliente · 12 visitas", action: "Abrir", active: true }, { title: "Mateo", meta: "barbero · Sede Centro", action: "Abrir" }] }, { group: "Pantallas", items: [{ title: "Equipo › Mateo", action: "Navegar" }] }]} /> },
      { id: "ask", label: "Preguntar", note: "Con onAsk, lo escrito se puede preguntar al agente.", code: 'onAsk={preguntar} askHint="Se responde en el panel de Clipper"', render: () => <MiniSearch query="¿quién no vuelve hace 2 meses?" rows={[{ group: "Preguntar", items: [{ title: "¿Quién no vuelve hace 2 meses?", meta: "Clipper responde en su panel", action: "Preguntar", active: true }] }]} footer="Tab cambia de alcance · ↵ abre" /> },
    ],
  },
  anatomy: {
    lead: "Un campo para tres cosas: abrir un registro, ir a una pantalla o preguntar.",
    render: () => <MiniSearch query="mateo" scopes rows={[{ group: "Registros", items: [{ title: "Mateo Rojas", meta: "cliente · 12 visitas", action: "Abrir", active: true }] }, { group: "Pantallas", items: [{ title: "Equipo › Mateo", action: "Navegar" }] }]} />,
    marks: [
      "El campo, con la marca de lo que busca (la chispa si pregunta al agente).",
      "Las pestañas de alcance y el recuento de resultados.",
      "Los grupos: registros con su contexto, pantallas con su ruta.",
      "La acción de cada fila a la derecha: Abrir, Navegar o Preguntar.",
    ],
  },
  rules: [
    {
      title: "Contexto en cada fila",
      bad: { note: "Dos «Mateo» sin más: ¿el cliente o el barbero?", render: () => <MiniSearch query="mateo" rows={[{ group: "Registros", items: [{ title: "Mateo", action: "Abrir", active: true }, { title: "Mateo", action: "Abrir" }] }]} /> },
      good: { note: "meta dice qué es cada uno y con qué cifra.", render: () => <MiniSearch query="mateo" rows={[{ group: "Registros", items: [{ title: "Mateo Rojas", meta: "cliente · 12 visitas", action: "Abrir", active: true }, { title: "Mateo", meta: "barbero · Sede Centro", action: "Abrir" }] }]} /> },
    },
    {
      title: "Al abrir, habla la pantalla",
      bad: { note: "Sin escribir nada sale el índice entero en orden alfabético.", render: () => <MiniSearch rows={[{ group: "Todo", items: [{ title: "Andrés Gómez", action: "Abrir", active: true }, { title: "Ajustes", action: "Navegar" }, { title: "Barberos", action: "Navegar" }, { title: "Carlos Rojas", action: "Abrir" }] }]} /> },
      good: { note: "Las acciones de esta pantalla y lo último que se abrió.", render: () => <MiniSearch rows={[{ group: "En Calendario", items: [{ title: "Nueva cita", action: "N", active: true }, { title: "Ir a hoy", action: "T" }] }, { group: "Recientes", items: [{ title: "Santiago Pérez", meta: "cliente · Sede Centro", action: "Abrir" }] }]} /> },
    },
    {
      title: "No es el filtro de una tabla",
      bad: { note: "Para filtrar la lista se abre la búsqueda de todo el producto.", render: () => <TableWithSearch global /> },
      good: { note: "La tabla trae su campo; ⌘K queda para ir a cualquier sitio.", render: () => <TableWithSearch global={false} /> },
    },
  ],
  inAction: { lead: "Desde la agenda, abrir a un cliente por su celular, ir a la caja o preguntarle a Clipper, sin dejar la pantalla.", hint: "Abre la búsqueda y escribe «mateo»", render: () => <AgendaSearchScene /> },
  keyboard: [
    { key: "⌘K / Ctrl K", does: "abre y cierra la búsqueda desde cualquier sitio" },
    { key: "↑ / ↓", does: "recorren los resultados (dan la vuelta al final)" },
    { key: "Enter", does: "abre, navega o pregunta con la fila marcada" },
    { key: "Tab / Shift + Tab", does: "cambia de alcance sin salir del campo" },
    { key: "Escape", does: "cierra y devuelve el foco al disparador" },
  ],
  checks: [
    { id: "one", title: "Una por pantalla", detail: "Cada instancia escucha ⌘K: el shell ya trae la suya; no montes otra.", code: "<AdminShell />" },
    { id: "keywords", title: "Encuentra por lo que se escribe", detail: "Celular, correo o alias en keywords, sin enseñarlos.", code: 'keywords: ["300 123 4567"]' },
    { id: "meta", title: "Contexto en cada fila", detail: "meta dice qué es: «cliente · Sucursal Centro».", code: 'meta: ["cliente", "Sucursal Centro"]' },
    { id: "ask", title: "Preguntar dice dónde responde", detail: "askHint explica que la respuesta sale en el panel del agente.", code: 'askHint="Se responde en el panel de Clipper"' },
    { id: "title", title: "El diálogo tiene título", detail: "Ya trae un DialogTitle oculto: no lo quites al personalizar.", code: '<DialogTitle className="sr-only">' },
  ],
  history: [
    { date: "28 dic 2026", title: "También en la página", body: "Con `variant=\"inline\"` se escribe en un campo grande y los resultados salen debajo, sin ventana. La estrena el Inicio de la documentación." },
    { date: "28 dic 2026", title: "La aplicación busca con motor propio", body: "Encuentra también clientes, equipo, servicios y productos, solo los que tu rol puede ver. Entiende sinónimos y errores al escribir. Las pantallas van primero y la ayuda, al final." },
    { date: "28 dic 2026", title: "Enter abre lo primero", body: "Con un motor queda marcado siempre el primer resultado. Preguntar a Clipper va al final, salvo que lo escrito sea una pregunta. Una persona puede llevar su foto con `media`." },
    { date: "24 dic 2026", title: "Sin su botón", body: "Con `hideTrigger` la abre un botón propio de la pantalla, con `openGlobalSearch()`." },
    { date: "24 dic 2026", title: "Se puede decir que no sirvió", body: "Con un motor que recibe avisos, bajo la respuesta sale «No me sirvió». Lo que no tuvo respuesta también le llega." },
    { date: "24 dic 2026", title: "La ventana también está en inglés", body: "Pestañas, avisos y botones salen en el idioma de la app. Antes solo cambiaba el campo." },
    { date: "24 dic 2026", title: "La respuesta trae su código", body: "Con `engine`, una respuesta puede llevar `code`: se ve debajo del texto y «Copiar código» lo copia sin cerrar la búsqueda." },
    { date: "23 dic 2026", title: "Una respuesta sola también se enseña", body: "Con `engine`, si lo único que hay es la respuesta directa, sale en su tarjeta y cuenta como resultado. Antes decía «Nada»." },
    { date: "22 dic 2026", title: "Admite un motor propio y llena la pantalla en el teléfono", body: "Con `engine`, la búsqueda responde preguntas, enseña la frase donde aparece lo buscado y corrige lo mal escrito. Por debajo de 1024 px ocupa la pantalla entera y se cierra con «Cancelar»." },
    HISTORY_MOLD,
  ],
};

/* ── PaginationShell ───────────────────────────────────────────────────────────────────── */

function Pager({ initial, pageCount, totalItems, pageSize, showSummary }: { initial: number; pageCount: number; totalItems?: number; pageSize?: number; showSummary?: boolean }) {
  const [page, setPage] = React.useState(initial);
  return <PaginationShell page={page} pageCount={pageCount} totalItems={totalItems} pageSize={pageSize} onPageChange={setPage} showSummary={showSummary} className="w-full py-0" />;
}

const CLIENT_NAMES = ["Santiago Pérez", "Mateo Rojas", "Andrés Gómez", "Julián Torres", "Carlos Rojas", "Felipe Díaz", "Sebastián Ruiz", "Tomás Herrera", "Nicolás Vargas", "David Cárdenas", "Juan Pablo Ríos", "Esteban Mejía"];

function PaginationScene() {
  const [page, setPage] = React.useState(1);
  const size = 4;
  const rows = CLIENT_NAMES.slice((page - 1) * size, page * size);
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Clientes de la sucursal</p>
      <ul key={page} className="mt-3 flex flex-col divide-y divide-border/60">
        {rows.map((name) => <li key={name} className="dos-rise py-2 text-sm text-text-primary">{name}</li>)}
      </ul>
      <PaginationShell page={page} pageCount={Math.ceil(CLIENT_NAMES.length / size)} totalItems={CLIENT_NAMES.length} pageSize={size} onPageChange={setPage} className="pb-0" />
    </div>
  );
}

/** Una lista filtrada con su paginación quieta: qué se ve y en qué página se quedó. */
function FilteredPage({ page, pageCount, rows }: { page: number; pageCount: number; rows: string[] }) {
  return (
    <div className="flex w-[300px] flex-col gap-2">
      <span className="w-fit rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">Sede Norte</span>
      {rows.length ? (
        <ul className="flex flex-col divide-y divide-border/60 text-sm">{rows.map((name) => <li key={name} className="py-1.5 text-text-primary">{name}</li>)}</ul>
      ) : (
        <p className="py-3 text-center text-sm text-text-muted">Sin filas en esta página</p>
      )}
      <PaginationShell page={page} pageCount={pageCount} onPageChange={NOOP} showSummary={false} className="w-full py-0" />
    </div>
  );
}

export const paginationShellVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Resumen a un lado, páginas al otro. Toca uno.",
    items: [
      { id: "summary", label: "Con resumen", note: "«Mostrando 1–20 de 248» con totalItems y pageSize.", code: "<PaginationShell page={page} pageCount={13} totalItems={248} pageSize={20} onPageChange={setPage} />", render: () => <Pager initial={1} pageCount={13} totalItems={248} pageSize={20} /> },
      { id: "pages", label: "Solo páginas", note: "Sin total conocido: «Página 3 de 8».", code: "<PaginationShell page={3} pageCount={8} onPageChange={setPage} />", render: () => <Pager initial={3} pageCount={8} /> },
      { id: "bare", label: "Sin resumen", note: "showSummary={false} cuando la tabla ya dice cuántos hay.", code: "<PaginationShell showSummary={false} … />", render: () => <Pager initial={2} pageCount={5} showSummary={false} /> },
    ],
  },
  anatomy: {
    lead: "Un resumen de dónde se está y una fila de páginas que no crece con el total.",
    render: () => <Pager initial={6} pageCount={13} totalItems={248} pageSize={20} />,
    marks: [
      "El resumen: qué filas se ven de cuántas.",
      "Anterior y Siguiente, apagados en los extremos.",
      "La primera y la última siempre a mano, con … cuando hay salto.",
      "La actual y sus vecinas; la actual marcada con aria-current.",
    ],
    parts: [
      ':has(> [data-slot="pagination"]) > div:first-child',
      '[aria-label="Go to previous page"]',
      '[data-slot="pagination-content"] > [data-slot="pagination-item"]:nth-child(2)',
      '[data-slot="pagination-link"][aria-current="page"]',
    ],
  },
  states: {
    items: [
      { id: "first", label: "Primera página", note: "«Anterior» apagado.", render: () => <Pager initial={1} pageCount={8} totalItems={160} pageSize={20} /> },
      { id: "middle", label: "En medio", render: () => <Pager initial={4} pageCount={8} totalItems={160} pageSize={20} /> },
      { id: "last", label: "Última página", note: "«Siguiente» apagado y el resumen acaba en el total.", render: () => <Pager initial={8} pageCount={8} totalItems={153} pageSize={20} /> },
    ],
  },
  inAction: { lead: "Recorrer la lista de clientes de cuatro en cuatro.", hint: "Pasa de página", render: () => <PaginationScene /> },
  rules: [
    {
      title: "El rango orienta más que la página",
      bad: { note: "«Página 3 de 13» no dice cuántos clientes hay ni cuáles se ven.", render: () => <div className="w-[300px]"><Pager initial={3} pageCount={13} /></div> },
      good: { note: "Con totalItems y pageSize: «41–60 de 248».", render: () => <div className="w-[300px]"><Pager initial={3} pageCount={13} totalItems={248} pageSize={20} /></div> },
    },
    {
      title: "Volver a la 1 al filtrar",
      bad: { note: "Se filtró por Sucursal Norte en la página 9: la lista queda vacía.", render: () => <FilteredPage page={9} pageCount={13} rows={[]} /> },
      good: { note: "Un filtro nuevo vuelve a la primera página.", render: () => <FilteredPage page={1} pageCount={2} rows={["Mateo Rojas", "Felipe Díaz", "Tomás Herrera"]} /> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "recorre Anterior, cada página y Siguiente" },
    { key: "Enter", does: "va a esa página" },
  ],
  checks: [
    { id: "summary", title: "El total a la vista", detail: "Con totalItems y pageSize, el resumen dice qué filas se ven.", code: "totalItems={248} pageSize={20}" },
    { id: "edges", title: "Extremos apagados", detail: "En la primera no hay Anterior: aria-disabled y sin puntero.", code: "aria-disabled={page <= 1}" },
    { id: "current", title: "La actual anunciada", detail: "aria-current=page en la página activa.", code: "isActive" },
    { id: "reset", title: "Volver a la 1 al filtrar", detail: "Un filtro nuevo con la página 9 deja la lista vacía.", code: "setPage(1)" },
  ],
  history: [HISTORY_MOLD],
};

/* ── Scrollspy ─────────────────────────────────────────────────────────────────────────── */

const SETTINGS_SECTIONS: ScrollspySection[] = [
  { id: "spy-v-sede", label: "Sede" },
  { id: "spy-v-horario", label: "Horario" },
  { id: "spy-v-festivos", label: "Festivos", level: 2 },
  { id: "spy-v-reserva", label: "Reserva online" },
  { id: "spy-v-pagos", label: "Pagos" },
];

function withPrefix(prefix: string): ScrollspySection[] {
  return SETTINGS_SECTIONS.map((section) => ({ ...section, id: section.id.replace("spy-v", prefix) }));
}

const SECTION_COPY: Record<string, string> = {
  Sede: "Nombre, dirección y teléfono que ve el cliente.",
  Horario: "De martes a sábado, 9:00 a 19:00.",
  Festivos: "Cerrado el 25 de diciembre y el 1 de enero.",
  "Reserva online": "Hasta 30 días antes; cancelar con 2 horas.",
  Pagos: "Efectivo, tarjeta y saldo a favor.",
};

function ScrollspyScene() {
  const container = React.useRef<HTMLDivElement>(null);
  const sections = withPrefix("spy-scene");
  return (
    <div className={cn(CARD, "flex max-w-lg gap-4")}>
      <Scrollspy sections={sections} scrollContainer={container} updateHash={false} title="Configuración" className="w-36 shrink-0" />
      <div ref={container} tabIndex={0} className="h-56 flex-1 overflow-y-auto pr-1">
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="flex min-h-40 flex-col gap-1 border-b border-border/60 py-3">
            <h3 className="text-sm font-semibold text-text-primary">{section.label}</h3>
            <p className="text-sm text-text-secondary">{SECTION_COPY[section.label]}</p>
          </section>
        ))}
      </div>
    </div>
  );
}

const FLAT_SECTIONS = ["Sede", "Horario", "Festivos", "Cierres", "Reserva online", "Cancelaciones", "Pagos"];

export const scrollspyVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Un índice que marca la sección que se está leyendo. Toca uno.",
    items: [
      { id: "vertical", label: "vertical", note: "A un lado de una página larga, con subsecciones indentadas.", code: '<Scrollspy sections={sections} title="En esta página" />', render: () => <Scrollspy sections={withPrefix("spy-t-v")} updateHash={false} title="En esta página" className="w-44" /> },
      { id: "horizontal", label: "horizontal", note: "Encima del contenido cuando no hay sitio al lado.", code: '<Scrollspy sections={sections} orientation="horizontal" />', render: () => <Scrollspy sections={withPrefix("spy-t-h").filter((s) => s.level !== 2)} orientation="horizontal" updateHash={false} className="max-w-sm" /> },
    ],
  },
  anatomy: {
    lead: "Un nav con su rótulo y una lista de enlaces a los id de la página.",
    render: () => <Scrollspy sections={withPrefix("spy-a")} updateHash={false} title="Configuración" className="w-44" />,
    marks: [
      "El rótulo, que también nombra al nav.",
      "La sección activa: fondo, color y la barra a la izquierda; aria-current=location.",
      "Las subsecciones (level 2), indentadas y más pequeñas.",
    ],
    parts: ['nav[data-orientation] > p', 'a[aria-current="location"]', 'a[href$="-festivos"]'],
  },
  inAction: { lead: "Recorrer la configuración de la sucursal: el índice sigue al scroll y lleva a cada sección.", hint: "Desplaza el texto o toca una sección", render: () => <ScrollspyScene /> },
  rules: [
    {
      title: "Las subsecciones, indentadas",
      bad: { note: "Todo al mismo nivel: Festivos parece tan importante como Horario.", render: () => <Scrollspy sections={FLAT_SECTIONS.map((label, index) => ({ id: `spy-r-flat-${index}`, label }))} updateHash={false} title="Configuración" className="w-48" /> },
      good: { note: "level 2 en lo que cuelga de otra sección: el índice se lee como un árbol.", render: () => <Scrollspy sections={FLAT_SECTIONS.map((label, index) => ({ id: `spy-r-tree-${index}`, label, level: [2, 3, 5].includes(index) ? 2 : 1 }))} updateHash={false} title="Configuración" className="w-48" /> },
    },
    {
      title: "Nombres de sección, no frases",
      bad: { note: "Frases largas: el índice se parte en renglones y no se ojea.", render: () => <Scrollspy sections={[{ id: "spy-r-long-1", label: "Datos de la sucursal que ve el cliente" }, { id: "spy-r-long-2", label: "Horario de atención de lunes a sábado" }, { id: "spy-r-long-3", label: "Cómo se paga en la barbería" }]} updateHash={false} title="Configuración" className="w-48" /> },
      good: { note: "El título de cada sección, tal cual: una o dos palabras.", render: () => <Scrollspy sections={[{ id: "spy-r-short-1", label: "Sede" }, { id: "spy-r-short-2", label: "Horario" }, { id: "spy-r-short-3", label: "Pagos" }]} updateHash={false} title="Configuración" className="w-48" /> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "recorre las secciones del índice" },
    { key: "Enter", does: "lleva a la sección y la marca como activa" },
  ],
  checks: [
    { id: "ids", title: "Cada entrada apunta a un id real", detail: "Sin el id en la página, el enlace no lleva a ningún sitio.", code: '<section id="horario">' },
    { id: "hash", title: "updateHash apagado con router por hash", detail: "En la doc y en rutas con #, el hash es la ruta.", code: "updateHash={false}" },
    { id: "offset", title: "Descuenta la cabecera fija", detail: "offset con lo que tapa la cabecera, o el título queda debajo.", code: "offset={64}" },
    { id: "container", title: "Su contenedor de scroll", detail: "Si scrollea un panel y no la ventana, pásalo en scrollContainer.", code: "scrollContainer={ref}" },
    { id: "short", title: "Solo en páginas largas", detail: "Con tres secciones cortas, el índice sobra.", code: "sections.length >= 4" },
  ],
  history: [HISTORY_MOLD],
};

/* ── Stepper ───────────────────────────────────────────────────────────────────────────── */

const BOOKING_STEPS: StepperStep[] = [
  { id: "service", label: "Servicio", description: "Corte + barba" },
  { id: "barber", label: "Barbero", description: "Mateo" },
  { id: "time", label: "Hora", description: "Sáb 10:30" },
  { id: "data", label: "Tus datos" },
  { id: "pay", label: "Pago" },
];

function BookingScene() {
  const [current, setCurrent] = React.useState(2);
  return (
    <div className={cn(CARD, "max-w-xl")}>
      <Stepper steps={BOOKING_STEPS} current={current} onStepClick={setCurrent} size="sm" />
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-border/60 pt-4">
        <p key={current} className="dos-rise text-sm text-text-secondary">Paso {current + 1} de {BOOKING_STEPS.length}: <span className="font-semibold text-text-primary">{BOOKING_STEPS[current].label}</span></p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={current === 0} onClick={() => setCurrent((v) => v - 1)}>Atrás</Button>
          <Button size="sm" disabled={current === BOOKING_STEPS.length - 1} onClick={() => setCurrent((v) => v + 1)}>Seguir</Button>
        </div>
      </div>
    </div>
  );
}

export const stepperVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Los pasos de un flujo y dónde se va. Toca uno.",
    items: [
      { id: "horizontal", label: "horizontal", note: "Encima del formulario, con pocos pasos cortos.", code: "<Stepper steps={steps} current={2} />", render: () => <Stepper steps={BOOKING_STEPS.slice(0, 4)} current={2} className="w-full max-w-md" /> },
      { id: "vertical", label: "vertical", note: "A un lado, con la descripción de lo ya elegido.", code: '<Stepper steps={steps} current={2} orientation="vertical" />', render: () => <Stepper steps={BOOKING_STEPS.slice(0, 3)} current={1} orientation="vertical" /> },
      { id: "clickable", label: "Para volver", note: "onStepClick: los pasos hechos se tocan para corregir.", code: "<Stepper steps={steps} current={current} onStepClick={setCurrent} />", render: () => <Stepper steps={BOOKING_STEPS.slice(0, 4)} current={3} onStepClick={NOOP} className="w-full max-w-md" /> },
    ],
  },
  anatomy: {
    lead: "Cada paso es una marca, un nombre y, si hace falta, lo que se eligió.",
    render: () => <Stepper steps={BOOKING_STEPS} current={2} orientation="vertical" />,
    marks: [
      "Paso hecho: la marca con el check.",
      "Paso actual: resaltado y con aria-current=step.",
      "Paso pendiente: atenuado; con onStepClick queda deshabilitado.",
      "La descripción: lo que se eligió en ese paso.",
    ],
    parts: [
      'li[data-status="complete"] > span',
      'li[aria-current="step"] > span',
      'li[data-status="upcoming"] > span',
      'li[data-status="complete"] > span > span:last-child > span:nth-child(2)',
    ],
  },
  sizes: {
    items: [
      { id: "sm", label: "sm", note: "Paneles y la reserva en el celular", render: () => <Stepper steps={BOOKING_STEPS.slice(0, 3)} current={1} size="sm" className="w-[280px]" /> },
      { id: "default", label: "default", note: "Formularios de pantalla", render: () => <Stepper steps={BOOKING_STEPS.slice(0, 3)} current={1} className="w-[280px]" /> },
    ],
  },
  states: {
    items: [
      { id: "start", label: "Empezando", render: () => <Stepper steps={BOOKING_STEPS.slice(0, 4)} current={0} className="w-full max-w-md" /> },
      { id: "middle", label: "A mitad", render: () => <Stepper steps={BOOKING_STEPS.slice(0, 4)} current={2} className="w-full max-w-md" /> },
      { id: "error", label: "Con error", note: "status=\"error\" en el paso que falló: el pago no pasó.", render: () => <Stepper steps={[...BOOKING_STEPS.slice(0, 3), { id: "pay", label: "Pago", status: "error", description: "Tarjeta rechazada" }]} current={3} className="w-full max-w-md" /> },
      { id: "done", label: "Completo", render: () => <Stepper steps={BOOKING_STEPS.slice(0, 4)} current={4} className="w-full max-w-md" /> },
    ],
  },
  inAction: { lead: "La reserva online paso a paso: seguir, volver o saltar a un paso ya hecho.", hint: "Toca un paso hecho o Seguir", render: () => <BookingScene /> },
  rules: [
    {
      title: "De tres a seis pasos",
      bad: { note: "Ocho pasos: las marcas se aprietan y nadie sabe cuánto falta.", render: () => <Stepper steps={["Sede", "Servicio", "Barbero", "Día", "Hora", "Datos", "Pago", "Listo"].map((label) => ({ id: label, label }))} current={3} size="sm" className="w-[300px]" /> },
      good: { note: "Cuatro pasos: lo pequeño (día y hora) va junto.", render: () => <Stepper steps={BOOKING_STEPS.slice(1, 5)} current={1} size="sm" className="w-[300px]" /> },
    },
    {
      title: "Un sustantivo por paso",
      bad: { note: "Instrucciones en vez de nombres: no caben y se cortan.", render: () => <Stepper steps={[{ id: "a", label: "Elige el servicio que quieres" }, { id: "b", label: "Escoge a tu barbero" }, { id: "c", label: "Busca una hora libre" }]} current={1} size="sm" className="w-[300px]" /> },
      good: { note: "«Servicio», «Barbero», «Hora»: se leen de un vistazo.", render: () => <Stepper steps={BOOKING_STEPS.slice(0, 3)} current={1} size="sm" className="w-[300px]" /> },
    },
    {
      title: "Error solo en lo intentado",
      bad: { note: "El pago aún no se intentó y ya sale en rojo.", render: () => <Stepper steps={[...BOOKING_STEPS.slice(0, 3), { id: "data", label: "Tus datos" }, { id: "pay", label: "Pago", status: "error" }]} current={2} size="sm" className="w-[300px]" /> },
      good: { note: "El error va en el paso que falló, con qué pasó.", render: () => <Stepper steps={[...BOOKING_STEPS.slice(0, 3), { id: "pay", label: "Pago", status: "error", description: "Tarjeta rechazada" }]} current={3} size="sm" className="w-[300px]" /> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "con onStepClick, recorre los pasos hechos y el actual" },
    { key: "Enter / Espacio", does: "vuelve a ese paso" },
  ],
  checks: [
    { id: "count", title: "De tres a seis pasos", detail: "Con más, agrúpalos; con dos, no hace falta.", code: "steps.length <= 6" },
    { id: "labels", title: "Nombres cortos", detail: "Una o dos palabras: «Servicio», «Tus datos».", code: 'label: "Tus datos"' },
    { id: "current", title: "El actual anunciado", detail: "aria-current=step lo pone el componente; no lo marques solo con color.", code: 'aria-current="step"' },
    { id: "error", title: "El error dice qué pasó", detail: "status=error y una descripción: «Tarjeta rechazada».", code: 'status: "error"' },
    { id: "pending", title: "Lo pendiente no se salta", detail: "Con onStepClick, los pasos sin hacer quedan deshabilitados.", code: "onStepClick={setCurrent}" },
  ],
  history: [{ date: "23 dic 2026", title: "En pantalla chica, «Paso 2 de 4» y una barra", body: "Los círculos en fila se cortaban. En vertical sigue igual." }, HISTORY_MOLD],
};

/* ── TabsNav ───────────────────────────────────────────────────────────────────────────── */

const CLIENT_TABS = [
  { id: "summary", label: "Resumen" },
  { id: "visits", label: "Visitas" },
  { id: "payments", label: "Pagos" },
];

function Tabs({ tabs, initial }: { tabs: { id: string; label: string }[]; initial: string }) {
  const [active, setActive] = React.useState(initial);
  return <TabsNav tabs={tabs} activeTabId={active} onTabChange={setActive} className="w-auto bg-transparent px-0 py-0" />;
}

const CLIENT_TAB_CONTENT: Record<string, { lead: string; rows: { label: string; value: string }[] }> = {
  summary: { lead: "Viene cada 3 semanas; le toca el sábado.", rows: [{ label: "Visitas", value: "14" }, { label: "Su barbero", value: "Mateo" }, { label: "Gasta en promedio", value: "$42.000" }] },
  visits: { lead: "Las tres últimas, de la más nueva a la más vieja.", rows: [{ label: "28 nov · Fade bajo", value: "Mateo" }, { label: "7 nov · Corte + barba", value: "Mateo" }, { label: "16 oct · Fade bajo", value: "Camilo" }] },
  payments: { lead: "Todo pagado; tiene saldo a favor.", rows: [{ label: "28 nov · tarjeta", value: "$38.000" }, { label: "7 nov · efectivo", value: "$45.000" }, { label: "Saldo a favor", value: "$20.000" }] },
};

/** La ficha de un cliente con sus secciones: la pastilla cambia lo de abajo. */
function ClientTabsScene() {
  const [tab, setTab] = React.useState("summary");
  const content = CLIENT_TAB_CONTENT[tab];
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Santiago Pérez</p>
      <p className="text-xs text-text-muted">Cliente desde marzo · Sede Centro</p>
      <TabsNav tabs={CLIENT_TABS} activeTabId={tab} onTabChange={setTab} className="mt-3 w-auto bg-transparent px-0 py-0" />
      <div key={tab} className="dos-rise mt-4 flex flex-col gap-2">
        <p className="text-sm text-text-secondary">{content.lead}</p>
        <ul className="flex flex-col divide-y divide-border/60 text-sm">
          {content.rows.map((row) => <li key={row.label} className="flex justify-between gap-3 py-1.5"><span className="text-text-secondary">{row.label}</span><span className="font-medium tabular-nums text-text-primary">{row.value}</span></li>)}
        </ul>
      </div>
    </div>
  );
}

/** La fila de pastillas y lo que cambia debajo, para señalar sus partes. */
function TabsNavAnatomy() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <TabsNav tabs={CLIENT_TABS} activeTabId="visits" onTabChange={NOOP} className="w-auto bg-transparent px-0 py-0" />
      <p data-anatomy-part="3" className="rounded-xl bg-surface px-3 py-2 text-sm text-text-secondary">Tres visitas este trimestre, todas con Mateo.</p>
    </div>
  );
}

export const tabsNavVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Pastillas para cambiar de sección dentro de una pantalla. Toca uno.",
    items: [
      { id: "few", label: "Pocas", note: "Dos o tres secciones de la ficha.", code: '<TabsNav tabs={tabs} activeTabId="summary" onTabChange={setTab} />', render: () => <Tabs tabs={CLIENT_TABS} initial="summary" /> },
      { id: "more", label: "Más secciones", note: "Hasta cinco; con más, ThemaTabs o un menú.", code: "<TabsNav tabs={tabs} … />", render: () => <Tabs tabs={[...CLIENT_TABS, { id: "notes", label: "Notas" }, { id: "attitude", label: "Actitud" }]} initial="visits" /> },
    ],
  },
  anatomy: {
    lead: "Una fila de botones sueltos: la activa se rellena y lo de abajo lo cambias tú.",
    render: () => <TabsNavAnatomy />,
    marks: [
      "La pastilla activa: relleno primario y aria-current=\"page\".",
      "Una pastilla en reposo: texto apagado; al pasar el puntero se ilumina.",
      "Lo que cambia debajo: TabsNav no lo pinta, lo eliges tú con activeTabId.",
    ],
    parts: ['button[aria-current="page"]', "button:not([aria-current])", null],
  },
  states: {
    items: [
      { id: "first", label: "Primera activa", render: () => <TabsNav tabs={CLIENT_TABS} activeTabId="summary" onTabChange={NOOP} className="w-auto bg-transparent px-0 py-0" /> },
      { id: "other", label: "Otra activa", note: "La activa en relleno primario; las demás en texto apagado.", render: () => <TabsNav tabs={CLIENT_TABS} activeTabId="payments" onTabChange={NOOP} className="w-auto bg-transparent px-0 py-0" /> },
    ],
  },
  rules: [
    {
      title: "Cinco como mucho",
      bad: { note: "Siete pastillas: se salen del ancho y la activa se pierde.", render: () => <div className="w-[300px] overflow-hidden"><Tabs tabs={["Hoy", "Ayer", "Semana", "Mes", "Trimestre", "Año", "Todo"].map((label) => ({ id: label, label }))} initial="Semana" /></div> },
      good: { note: "Tres periodos a la vista; el resto, en un selector de fechas.", render: () => <div className="w-[300px]"><Tabs tabs={[{ id: "day", label: "Hoy" }, { id: "week", label: "Semana" }, { id: "month", label: "Mes" }]} initial="week" /></div> },
    },
    {
      title: "Una palabra por pastilla",
      bad: { note: "Frases en las pastillas: el grupo se parte en dos renglones.", render: () => <div className="w-[300px]"><Tabs tabs={[{ id: "s", label: "Ver el resumen" }, { id: "v", label: "Historial de visitas" }, { id: "p", label: "Pagos hechos" }]} initial="v" /></div> },
      good: { note: "«Resumen», «Visitas», «Pagos»: caben y se distinguen.", render: () => <div className="w-[300px]"><Tabs tabs={CLIENT_TABS} initial="visits" /></div> },
    },
    {
      title: "Para filtros, no para la página",
      bad: { note: "Las secciones de la pantalla en pastillas sueltas: parece un filtro.", render: () => <div className="flex w-[360px] flex-col gap-2"><p className="font-heading text-lg font-bold text-text-primary">Fidelización</p><Tabs tabs={LOYALTY_TABS.slice(0, 3)} initial="satisfaction" /></div> },
      good: { note: "ThemaTabs page para las secciones; TabsNav para el periodo dentro.", render: () => <div className="flex w-[360px] flex-col gap-2"><ThemaTabs tabs={LOYALTY_TABS.slice(0, 3)} activeTabId="satisfaction" onTabChange={NOOP} variant="page" className="mb-0" /><Tabs tabs={[{ id: "day", label: "Hoy" }, { id: "week", label: "Semana" }]} initial="week" /></div> },
    },
  ],
  inAction: { lead: "La ficha de Santiago: Resumen, Visitas y Pagos cambian lo de abajo sin salir de la pantalla.", hint: "Cambia de sección", render: () => <ClientTabsScene /> },
  keyboard: [
    { key: "Tab", does: "recorre las pestañas una por una" },
    { key: "Enter / Espacio", does: "cambia a esa sección" },
  ],
  checks: [
    { id: "legacy", title: "Para lo nuevo, ThemaTabs", detail: "TabsNav son botones sueltos: sin flechas ni aria-selected. ThemaTabs sí los trae.", code: '<ThemaTabs variant="page" />' },
    { id: "focus", title: "Foco visible", detail: "Los botones quitan el outline: revisa que el foco se vea al tabular.", code: "focus-visible:ring-2" },
    { id: "labels", title: "Nombres de una palabra", detail: "«Visitas», no «Ver historial de visitas».", code: 'label: "Visitas"' },
    { id: "controlled", title: "Una activa siempre", detail: "activeTabId viene del estado o de la URL: nunca vacío.", code: "activeTabId={tab}" },
  ],
  history: [HISTORY_MOLD],
};

/* ── ThemaMobileTabBar ─────────────────────────────────────────────────────────────────── */

const MOBILE_ITEMS: NavigationItem[] = [
  { id: "agenda", label: "Agenda", icon: "calendar" },
  { id: "clients", label: "Clientes", icon: "users" },
  { id: "cash", label: "Caja", icon: "cashRegister" },
  { id: "alerts", label: "Avisos", icon: "notification", badge: { count: 3 } },
  { id: "more", label: "Más", icon: "more" },
];

function MobileBar({ items = MOBILE_ITEMS, initial = "agenda" }: { items?: NavigationItem[]; initial?: string }) {
  const [active, setActive] = React.useState(initial);
  return <ThemaMobileTabBar items={items} activeItemId={active} onItemSelect={setActive} className="w-[360px] max-w-full" />;
}

function MobileScene() {
  const [active, setActive] = React.useState("agenda");
  const copy: Record<string, string> = { agenda: "14 citas hoy · 3 huecos", clients: "Santiago Pérez volvió ayer", cash: "Caja abierta · $410.000", alerts: "3 avisos por leer", more: "Configuración y equipo" };
  return (
    <div className="flex w-[360px] max-w-full flex-col overflow-hidden rounded-3xl border border-border/60 bg-surface-subtle shadow-premium">
      <div key={active} className="dos-rise flex h-32 flex-col justify-center gap-1 px-5">
        <p className="font-heading text-lg font-bold capitalize text-text-primary">{MOBILE_ITEMS.find((item) => item.id === active)?.label}</p>
        <p className="text-sm text-text-secondary">{copy[active]}</p>
      </div>
      <ThemaMobileTabBar items={MOBILE_ITEMS} activeItemId={active} onItemSelect={setActive} />
    </div>
  );
}

export const themaMobileTabBarVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La navegación principal en el celular, abajo y al alcance del pulgar. Toca uno.",
    items: [
      { id: "five", label: "Cinco destinos", note: "El tope: a partir del sexto no se pinta.", code: "<ThemaMobileTabBar items={items} activeItemId={active} onItemSelect={setActive} />", render: () => <MobileBar /> },
      { id: "four", label: "Cuatro", note: "Con menos destinos, cada uno gana ancho.", code: "items={items.slice(0, 4)}", render: () => <MobileBar items={MOBILE_ITEMS.slice(0, 4)} /> },
      { id: "dot", label: "Con punto", note: "badge.dot: hay algo nuevo, sin contar cuánto.", code: '{ id: "alerts", badge: { dot: true } }', render: () => <MobileBar items={MOBILE_ITEMS.map((item) => (item.id === "alerts" ? { ...item, badge: { dot: true } } : item))} initial="clients" /> },
    ],
  },
  anatomy: {
    lead: "Botones de icono y etiqueta que ocupan todo el alto de la barra.",
    render: () => <MobileBar initial="cash" />,
    marks: [
      "El destino activo: icono y etiqueta en primario, con aria-current=page.",
      "Los demás, en texto apagado.",
      "El contador sobre el icono: cuántos avisos esperan.",
    ],
    parts: [
      'nav[data-slot="mobile-tab-bar"] > button[aria-current="page"]',
      'nav[data-slot="mobile-tab-bar"] > button:not([aria-current])',
      'button[aria-label="Avisos"] div.relative > span',
    ],
  },
  states: {
    items: [
      { id: "active", label: "Activo", render: () => <ThemaMobileTabBar items={MOBILE_ITEMS} activeItemId="agenda" className="w-[360px] max-w-full" /> },
      { id: "badge", label: "Con avisos", render: () => <ThemaMobileTabBar items={MOBILE_ITEMS} activeItemId="clients" className="w-[360px] max-w-full" /> },
      { id: "disabled", label: "Uno deshabilitado", note: "La caja cerrada: se ve, pero no se toca.", render: () => <ThemaMobileTabBar items={MOBILE_ITEMS.map((item) => (item.id === "cash" ? { ...item, disabled: true } : item))} activeItemId="agenda" className="w-[360px] max-w-full" /> },
    ],
  },
  inAction: { lead: "Moverse por la app desde el celular del barbero.", hint: "Toca un destino", render: () => <MobileScene /> },
  rules: [
    {
      title: "Destinos, no comandos",
      bad: { note: "«Nueva cita» en la barra: un botón de crear disfrazado de destino.", render: () => <ThemaMobileTabBar items={[MOBILE_ITEMS[0], MOBILE_ITEMS[1], { id: "new", label: "Nueva cita", icon: "calendarAdd" }, MOBILE_ITEMS[2], MOBILE_ITEMS[4]]} activeItemId="agenda" className="w-[300px]" /> },
      good: { note: "Solo sitios a los que se va; crear vive dentro de cada uno.", render: () => <ThemaMobileTabBar items={MOBILE_ITEMS} activeItemId="agenda" className="w-[300px]" /> },
    },
    {
      title: "Una palabra por destino",
      bad: { note: "Etiquetas largas: se pisan entre sí bajo los iconos.", render: () => <ThemaMobileTabBar items={[{ ...MOBILE_ITEMS[0], label: "Agenda del día" }, { ...MOBILE_ITEMS[1], label: "Clientes frecuentes" }, { ...MOBILE_ITEMS[2], label: "Caja registradora" }, { ...MOBILE_ITEMS[3], label: "Avisos nuevos" }]} activeItemId="agenda" className="w-[300px]" /> },
      good: { note: "«Agenda», «Clientes», «Caja»: se leen con el pulgar encima.", render: () => <ThemaMobileTabBar items={MOBILE_ITEMS.slice(0, 4)} activeItemId="agenda" className="w-[300px]" /> },
    },
    {
      title: "Contador solo si el número importa",
      bad: { note: "Cifras en todo: ninguna llama la atención.", render: () => <ThemaMobileTabBar items={MOBILE_ITEMS.map((item, index) => ({ ...item, badge: { count: [14, 48, 7, 3, 2][index] } }))} activeItemId="agenda" className="w-[300px]" /> },
      good: { note: "Un contador donde hay que actuar; un punto si solo hay novedad.", render: () => <ThemaMobileTabBar items={MOBILE_ITEMS.map((item) => (item.id === "clients" ? { ...item, badge: { dot: true } } : item))} activeItemId="agenda" className="w-[300px]" /> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "recorre los destinos" },
    { key: "Enter / Espacio", does: "va al destino" },
  ],
  checks: [
    { id: "max", title: "Cinco como mucho", detail: "Del sexto en adelante no se pinta: lo demás va en «Más».", code: "items.slice(0, 5)" },
    { id: "labels", title: "Siempre con etiqueta", detail: "Icono solo no basta: una palabra corta debajo.", code: 'label: "Caja"' },
    { id: "target", title: "Toques de 44 px o más", detail: "La barra mide 64 px de alto y cada botón la ocupa entera.", code: "h-16" },
    { id: "safe", title: "Respeta el borde del teléfono", detail: "pb-safe deja libre la barra de gestos del sistema.", code: "pb-safe" },
    { id: "badge", title: "El contador también se lee", detail: "Di cuántos en la etiqueta o en un texto oculto, no solo en el globo.", code: "badge: { count: 3 }" },
  ],
  history: [
    { date: "22 dic 2026", title: "Clipper, al centro", body: "Cada rol lleva a Clipper en la pestaña del medio, con un punto si hay una respuesta sin leer. La etiqueta sube a 11 px." },
    { date: "21 dic 2026", title: "En la app por debajo de 1024 px", body: "El marco la pinta abajo con las pestañas del rol (`mobileTabsFor`), las mismas que la app de iOS y Android. «Más» abre el menú entero. Se activa con `config.mobileTabs`." },
    HISTORY_MOLD,
  ],
};

/* ── ThemaProductHeader ────────────────────────────────────────────────────────────────── */

const BRAND = (
  <div className="flex items-center gap-3 border-r border-border pr-4 text-text-primary">
    <BarberlyticsLogo variant="mark" height={24} />
  </div>
);

function HeaderActions() {
  return (
    <>
      <Button variant="ghost" size="icon" aria-label="Avisos"><ThemaIcon name="notification" /></Button>
      <Button size="sm"><ThemaIcon name="calendarAdd" />Nueva cita</Button>
    </>
  );
}

function HeaderAnatomy() {
  const active = useCycle(3);
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex justify-between px-4"><MarkRow from={1} count={2} active={active} legend="marca · título" /><MarkRow from={3} count={1} active={active} legend="acciones" /></div>
      <ThemaProductHeader title="Agenda" logo={BRAND}><HeaderActions /></ThemaProductHeader>
    </div>
  );
}

const HEADER_RULE = "w-[300px] px-3";

function IconAction({ icon, label }: { icon: "search" | "notification" | "settings" | "help" | "share"; label: string }) {
  return <Button variant="ghost" size="icon-sm" aria-label={label}><ThemaIcon name={icon} /></Button>;
}

const TODAY = [
  { client: "Santiago Pérez", detail: "Fade bajo · Mateo", time: "9:00" },
  { client: "Andrés Gómez", detail: "Corte + barba · Camilo", time: "10:30" },
  { client: "Julián Torres", detail: "Corte clásico · Mateo", time: "11:15" },
] as const;

const WALK_INS = [
  { client: "Tomás Herrera", detail: "Corte clásico · Camilo", time: "12:00" },
  { client: "Felipe Díaz", detail: "Arreglo de barba · Mateo", time: "12:45" },
] as const;

/** La cabecera de la agenda con su acción y sus avisos: lo que se hace arriba se ve abajo. */
function AgendaHeaderScene() {
  const [added, setAdded] = React.useState(0);
  const [unread, setUnread] = React.useState(2);
  const rows = [...TODAY, ...WALK_INS.slice(0, added)];
  return (
    <div className="w-full max-w-xl overflow-hidden rounded-xl bg-surface-subtle ring-1 ring-border/60">
      <ThemaProductHeader title="Agenda" logo={BRAND}>
        <Button variant="ghost" size="icon" aria-label={unread ? `Avisos (${unread} sin leer)` : "Avisos"} className="relative" onClick={() => setUnread(0)}>
          <ThemaIcon name="notification" />
          {unread > 0 && <span aria-hidden="true" className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-text-inverse">{unread}</span>}
        </Button>
        <Button size="sm" disabled={added >= WALK_INS.length} onClick={() => setAdded((count) => count + 1)}><ThemaIcon name="calendarAdd" />Nueva cita</Button>
      </ThemaProductHeader>
      <ul className="flex flex-col divide-y divide-border/60 px-5 py-2 text-sm">
        {rows.map((row) => (
          <li key={row.client} className="dos-rise flex items-center justify-between gap-3 py-2">
            <span className="flex min-w-0 flex-col"><span className="truncate font-medium text-text-primary">{row.client}</span><span className="truncate text-xs text-text-muted">{row.detail}</span></span>
            <span className="shrink-0 tabular-nums text-text-secondary">{row.time}</span>
          </li>
        ))}
      </ul>
      <p className="px-5 pb-4 text-xs text-text-muted">{unread ? "Dos clientes confirmaron por SMS: toca la campana." : "Avisos leídos."}</p>
    </div>
  );
}

export const themaProductHeaderVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La franja de arriba de un producto: marca, título y acciones. Toca uno.",
    items: [
      { id: "actions", label: "Con acciones", note: "Lo que se hace en esta pantalla, a la derecha.", code: '<ThemaProductHeader title="Agenda" logo={<Logo />}>…</ThemaProductHeader>', render: () => <ThemaProductHeader title="Agenda" logo={BRAND}><HeaderActions /></ThemaProductHeader> },
      { id: "plain", label: "Solo título", note: "Sin hijos: la marca y el nombre de la pantalla.", code: '<ThemaProductHeader title="Clientes" logo={<Logo />} />', render: () => <ThemaProductHeader title="Clientes" logo={BRAND} /> },
    ],
  },
  anatomy: {
    lead: "Un <header> con la marca y el título a la izquierda y lo demás a la derecha.",
    render: () => <HeaderAnatomy />,
    marks: [
      "La marca: pasa siempre logo; sin él sale el de ejemplo.",
      "El título, un h1 con el nombre de la pantalla.",
      "Los hijos: acciones y avisos, alineados a la derecha.",
    ],
  },
  rules: [
    {
      title: "Dos o tres acciones",
      bad: { note: "Cinco iconos y un botón: la cabecera se vuelve barra de herramientas.", render: () => <ThemaProductHeader title="Agenda" logo={BRAND} className={HEADER_RULE}><span className="flex gap-0.5"><IconAction icon="search" label="Buscar" /><IconAction icon="notification" label="Avisos" /><IconAction icon="settings" label="Ajustes" /><IconAction icon="help" label="Ayuda" /><IconAction icon="share" label="Compartir" /></span></ThemaProductHeader> },
      good: { note: "Avisos y la acción de la pantalla; lo demás, al menú.", render: () => <ThemaProductHeader title="Agenda" logo={BRAND} className={HEADER_RULE}><IconAction icon="notification" label="Avisos" /><Button size="sm"><ThemaIcon name="calendarAdd" />Nueva cita</Button></ThemaProductHeader> },
    },
    {
      title: "Una sola principal",
      bad: { note: "Dos botones llenos: ninguno es el principal.", render: () => <ThemaProductHeader title="Caja" logo={BRAND} className={HEADER_RULE}><span className="flex gap-1.5"><Button size="sm">Cobrar</Button><Button size="sm">Cerrar caja</Button></span></ThemaProductHeader> },
      good: { note: "La del día en primario; la otra, en contorno.", render: () => <ThemaProductHeader title="Caja" logo={BRAND} className={HEADER_RULE}><span className="flex gap-1.5"><Button size="sm" variant="outline">Cerrar caja</Button><Button size="sm">Cobrar</Button></span></ThemaProductHeader> },
    },
    {
      title: "Título corto",
      bad: { note: "Una frase de título empuja las acciones fuera.", render: () => <ThemaProductHeader title="Agenda de citas de la Sucursal Centro" logo={BRAND} className={HEADER_RULE}><IconAction icon="notification" label="Avisos" /></ThemaProductHeader> },
      good: { note: "El nombre de la pantalla; la sede va en el selector.", render: () => <ThemaProductHeader title="Agenda" logo={BRAND} className={HEADER_RULE}><IconAction icon="notification" label="Avisos" /></ThemaProductHeader> },
    },
  ],
  inAction: { lead: "La cabecera de la agenda: «Nueva cita» suma un cliente que llegó sin turno y la campana deja los avisos leídos.", hint: "Toca «Nueva cita» o la campana", render: () => <AgendaHeaderScene /> },
  checks: [
    { id: "logo", title: "Siempre con logo", detail: "Sin logo pinta el de Barberlytics; en la app cada barbería pasa su isologo.", code: "logo={<BarberlyticsLogo variant=\"mark\" />}" },
    { id: "h1", title: "Un solo h1", detail: "El título ya es h1: la página no lleva otro.", code: 'title="Agenda"' },
    { id: "icons", title: "Botones de icono con nombre", detail: "Avisos, ajustes: aria-label en cada uno.", code: 'aria-label="Avisos"' },
    { id: "few", title: "Dos o tres acciones", detail: "Lo demás va al menú o a la barra flotante.", code: "<Button size=\"sm\">Nueva cita</Button>" },
  ],
  history: [HISTORY_MOLD],
};

/* ── ThemaTabs ─────────────────────────────────────────────────────────────────────────── */

const LOYALTY_TABS: TabItem[] = [
  { id: "satisfaction", label: "Satisfacción" },
  { id: "moments", label: "Momentos", badge: 4 },
  { id: "campaigns", label: "Campañas" },
  { id: "metrics", label: "Métricas" },
];

function Strip({ tabs = LOYALTY_TABS, initial = "satisfaction", variant, fitContent }: { tabs?: TabItem[]; initial?: string; variant?: "view" | "page"; fitContent?: boolean }) {
  const [active, setActive] = React.useState(initial);
  // Ancho fijo de panel: estiradas al ancho de una tarjeta pequeña, los nombres se pisan.
  return (
    <div className={fitContent ? "shrink-0" : "w-[420px] shrink-0"}>
      <ThemaTabs tabs={tabs} activeTabId={active} onTabChange={setActive} variant={variant} fitContent={fitContent} className="mb-0" />
    </div>
  );
}

const TONED_TABS: TabItem[] = [
  { id: "due", label: "Por llamar", badge: 6, badgeTone: "warning" },
  { id: "lost", label: "Se fueron", badge: 2, badgeTone: "negative" },
  { id: "back", label: "Volvieron", badge: 9, badgeTone: "positive" },
];

const TAB_COPY: Record<string, string> = {
  satisfaction: "4,6 de 5 en las últimas 120 visitas.",
  moments: "4 cumpleaños esta semana.",
  campaigns: "«Vuelve en diciembre» enviada a 86 clientes.",
  metrics: "Retención del 68 % a 90 días.",
};

function LoyaltyScene() {
  const [active, setActive] = React.useState("satisfaction");
  return (
    <div className={cn(CARD, "max-w-lg")}>
      <ThemaTabs tabs={LOYALTY_TABS} activeTabId={active} onTabChange={setActive} variant="page" className="mb-0" />
      <p key={active} className="dos-rise mt-4 text-sm text-text-secondary">{TAB_COPY[active]}</p>
    </div>
  );
}

export const themaTabsVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Dos niveles: lo que muestra la pantalla entera o un panel dentro. Toca uno.",
    items: [
      { id: "view", label: "view", note: "Por defecto: riel hundido y el segmento activo en relieve, para un panel.", code: "<ThemaTabs tabs={tabs} activeTabId={tab} onTabChange={setTab} />", render: () => <Strip /> },
      { id: "page", label: "page", note: "Pastilla llena: cambia lo que enseña toda la pantalla.", code: '<ThemaTabs variant="page" … />', render: () => <Strip variant="page" /> },
      { id: "fit", label: "fitContent", note: "Con dos o tres, se ajusta a sus nombres en vez de estirarse.", code: "<ThemaTabs fitContent … />", render: () => <Strip tabs={LOYALTY_TABS.slice(0, 2)} fitContent /> },
      { id: "toned", label: "Contadores con tono", note: "badgeTone cuando cada pestaña es un estado.", code: '{ label: "Por llamar", badge: 6, badgeTone: "warning" }', render: () => <Strip tabs={TONED_TABS} initial="due" /> },
    ],
  },
  anatomy: {
    lead: "Sobre las Tabs de Radix: una lista con su activa y un contador opcional.",
    render: () => <Strip variant="page" initial="moments" />,
    marks: [
      "La lista (role=tablist): reparte el ancho o se ajusta con fitContent.",
      "La pestaña activa: aria-selected y el relleno del nivel.",
      "El contador: cuántos esperan dentro; un 0 no se pinta.",
    ],
    parts: ['[role="tablist"]', '[role="tab"][aria-selected="true"]', '[role="tab"] span.rounded-full'],
  },
  states: {
    items: [
      { id: "first", label: "Primera activa", render: () => <ThemaTabs tabs={LOYALTY_TABS} activeTabId="satisfaction" onTabChange={NOOP} className="mb-0 max-w-md" /> },
      { id: "badge", label: "Activa con contador", render: () => <ThemaTabs tabs={LOYALTY_TABS} activeTabId="moments" onTabChange={NOOP} className="mb-0 max-w-md" /> },
      { id: "zero", label: "Contador en 0", note: "Se omite: un cero es ruido.", render: () => <ThemaTabs tabs={LOYALTY_TABS.map((tab) => ({ ...tab, badge: 0 }))} activeTabId="campaigns" onTabChange={NOOP} className="mb-0 max-w-md" /> },
    ],
  },
  inAction: { lead: "Las secciones de Fidelización: cada pestaña cambia lo que cuenta la pantalla.", hint: "Cambia de pestaña o usa las flechas", render: () => <LoyaltyScene /> },
  rules: [
    {
      title: "Una sola tira page",
      bad: { note: "Dos pastillas llenas apiladas: compiten por ser lo principal.", render: () => <div className="flex w-[360px] flex-col gap-2"><ThemaTabs tabs={LOYALTY_TABS.slice(0, 3)} activeTabId="moments" onTabChange={NOOP} variant="page" className="mb-0" /><ThemaTabs tabs={[{ id: "week", label: "Semana" }, { id: "month", label: "Mes" }]} activeTabId="week" onTabChange={NOOP} variant="page" className="mb-0" /></div> },
      good: { note: "page arriba para la pantalla; view dentro para el panel.", render: () => <div className="flex w-[360px] flex-col gap-2"><ThemaTabs tabs={LOYALTY_TABS.slice(0, 3)} activeTabId="moments" onTabChange={NOOP} variant="page" className="mb-0" /><ThemaTabs tabs={[{ id: "week", label: "Semana" }, { id: "month", label: "Mes" }]} activeTabId="week" onTabChange={NOOP} className="mb-0" /></div> },
    },
    {
      title: "Tono solo si son estados",
      bad: { note: "Colores en contadores normales: parece que algo va mal.", render: () => <ThemaTabs tabs={[{ id: "a", label: "Satisfacción", badge: 12, badgeTone: "positive" }, { id: "b", label: "Momentos", badge: 4, badgeTone: "negative" }, { id: "c", label: "Campañas", badge: 2, badgeTone: "warning" }]} activeTabId="a" onTabChange={NOOP} className="mb-0 w-[360px]" /> },
      good: { note: "Cantidades en neutro; el tono, cuando la pestaña es un estado.", render: () => <ThemaTabs tabs={[{ id: "a", label: "Satisfacción", badge: 12 }, { id: "b", label: "Momentos", badge: 4 }, { id: "c", label: "Campañas", badge: 2 }]} activeTabId="a" onTabChange={NOOP} className="mb-0 w-[360px]" /> },
    },
    {
      title: "Con dos o tres, fitContent",
      bad: { note: "Dos pestañas estiradas a todo el ancho: botones enormes.", render: () => <div className="w-[300px]"><ThemaTabs tabs={LOYALTY_TABS.slice(0, 2)} activeTabId="satisfaction" onTabChange={NOOP} className="mb-0" /></div> },
      good: { note: "Se ajustan a sus nombres y dejan aire al lado.", render: () => <div className="w-[300px]"><ThemaTabs tabs={LOYALTY_TABS.slice(0, 2)} activeTabId="satisfaction" onTabChange={NOOP} fitContent className="mb-0" /></div> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "entra a la pestaña activa; otro Tab sale de la tira" },
    { key: "← / →", does: "pasan a la pestaña vecina y la activan" },
    { key: "Home / End", does: "van a la primera o a la última" },
  ],
  checks: [
    { id: "tier", title: "El nivel que toca", detail: "page solo arriba de la pantalla; dentro de un panel, view.", code: 'variant="page"' },
    { id: "one", title: "Una sola tira page por pantalla", detail: "Dos pastillas llenas compiten por ser lo principal.", code: '<ThemaTabs variant="page" />' },
    { id: "tone", title: "Tono solo si son estados", detail: "Un contador normal es una cantidad: sin badgeTone.", code: 'badgeTone="warning"' },
    { id: "url", title: "La activa en la URL", detail: "Al recargar o compartir, se vuelve a la misma pestaña.", code: "?seccion=momentos" },
  ],
  history: [
    { date: "24 dic 2026", title: "Se nota que hay más pestañas", body: "Cuando la tira no cabe, se desvanece por el lado en que sigue." },
    { date: "24 dic 2026", title: "Los nombres ya no se montan", body: "En una caja angosta, cada pestaña conserva el ancho de su nombre y la tira se desliza. Antes pasaba solo en pantalla chica." },
    { date: "23 dic 2026", title: "En pantalla chica la tira se desliza", body: "Con contadores, los nombres se montaban unos sobre otros." },
    { date: "18 dic 2026", title: "Cabe en un teléfono", body: "Con `fitContent`, si las pestañas no caben la tira se desplaza por dentro en vez de empujar la página." },
    HISTORY_MOLD,
  ],
};
