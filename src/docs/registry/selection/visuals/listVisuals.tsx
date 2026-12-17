import * as React from "react";
import { InlineList, PanelField } from "@/components/panel";
import { SegmentedControl, SelectMark, SelectableRow, type SelectionOption } from "@/components/selection";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { IconTile } from "@/components/utility/IconTile";
import { ThemaIcon, iconComponent } from "@/icons";
import { TEAM_PHOTOS } from "@/mocks/media";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";
import { HISTORY_MOLD, NumberedPart } from "./shared";

/**
 * Las fichas de lo que se elige en listas y controles: SegmentedControl, SelectMark,
 * SelectableRow, PanelField e InlineList.
 */

const CARD = "w-full max-w-md rounded-3xl border border-border/60 bg-surface p-5 shadow-premium";

/* ── SegmentedControl ──────────────────────────────────────────────────────────────────── */

const VIEWS: SelectionOption[] = [
  { value: "day", label: "Día", icon: iconComponent("calendar") },
  { value: "week", label: "Semana", icon: iconComponent("layers") },
  { value: "month", label: "Mes", icon: iconComponent("dashboard") },
];
const VIEWS_TEXT: SelectionOption[] = VIEWS.map((option) => ({ ...option, icon: undefined }));
const PERIODS: SelectionOption[] = [
  { value: "7d", label: "7 días" },
  { value: "30d", label: "30 días" },
  { value: "custom", label: "Elegir", disabled: true },
];

function Segmented(props: Omit<React.ComponentProps<typeof SegmentedControl>, "value" | "onChange"> & { initial: string }) {
  const { initial, ...rest } = props;
  const [value, setValue] = React.useState<string | undefined>(initial);
  return <SegmentedControl {...rest} value={value} onChange={setValue} />;
}

const VIEW_SUMMARY: Record<string, string> = {
  day: "Hoy: 14 citas con 4 barberos, 3 huecos libres.",
  week: "Esta semana: 82 citas; el sábado va lleno.",
  month: "Diciembre: 310 citas, 12 % más que noviembre.",
};

function AgendaScene() {
  const [view, setView] = React.useState<string | undefined>("day");
  return (
    <div className={CARD}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-text-primary">Agenda · Sede Chapinero</p>
        <SegmentedControl options={VIEWS_TEXT} value={view} onChange={setView} size="sm" ariaLabel="Vista de la agenda" />
      </div>
      <p key={view} className="dos-rise mt-4 text-sm text-text-secondary">{VIEW_SUMMARY[view ?? "day"]}</p>
    </div>
  );
}

export const segmentedControlVisual: DocVisual = {
  variants: {
    lead: "Tres pieles para la misma elección corta. Toca una.",
    items: [
      { id: "solid", label: "Sólido", note: "El activo se eleva sobre la pista: cambiar de vista.", code: "<SegmentedControl options={…} value={…} onChange={…} />", render: () => <Segmented options={VIEWS_TEXT} initial="day" ariaLabel="Vista" /> },
      { id: "outline", label: "Contorno", note: "variant=\"outline\" para periodos y filtros secundarios.", code: 'variant="outline"', render: () => <Segmented options={PERIODS} initial="7d" variant="outline" ariaLabel="Periodo" /> },
      { id: "underline", label: "Subrayado", note: "variant=\"underline\" cuando filtra una lista.", code: 'variant="underline"', render: () => <Segmented options={VIEWS_TEXT} initial="week" variant="underline" ariaLabel="Vista" /> },
      { id: "icons", label: "Con iconos", note: "icon en cada opción; el label sigue escrito.", code: "{ value, label, icon }", render: () => <Segmented options={VIEWS} initial="day" size="sm" ariaLabel="Vista" /> },
    ],
  },
  anatomy: {
    lead: "Un radiogroup de botones pegados sobre una pista.",
    render: () => (
      <div className="relative pt-4">
        <SegmentedControl options={VIEWS_TEXT} value="week" ariaLabel="Vista" />
        <NumberedPart n={1} className="-left-2 top-1" />
        <NumberedPart n={2} className="left-1/2 top-1 -translate-x-1/2" />
        <NumberedPart n={3} className="right-6 top-1" />
      </div>
    ),
    marks: ["La pista: role=\"radiogroup\" con ariaLabel o label.", "El segmento activo: aria-checked y la superficie elevada.", "Los demás segmentos, en reposo."],
  },
  sizes: {
    items: [
      { id: "sm", label: "sm", note: "Cabeceras y tarjetas", render: () => <SegmentedControl options={VIEWS_TEXT} value="day" size="sm" ariaLabel="Vista" /> },
      { id: "md", label: "md", note: "Lo de serie", render: () => <SegmentedControl options={VIEWS_TEXT} value="day" ariaLabel="Vista" /> },
    ],
  },
  states: {
    items: [
      { id: "default", label: "Normal", render: () => <SegmentedControl options={VIEWS_TEXT} value="day" ariaLabel="Vista" /> },
      { id: "option-disabled", label: "Una deshabilitada", note: "«Elegir» aún no está disponible.", render: () => <SegmentedControl options={PERIODS} value="30d" variant="outline" ariaLabel="Periodo" /> },
      { id: "disabled", label: "Todo deshabilitado", render: () => <SegmentedControl options={VIEWS_TEXT} value="day" disabled ariaLabel="Vista" /> },
      { id: "error", label: "Error", note: "El Field interno pone el mensaje.", render: () => <SegmentedControl options={PERIODS} label="Periodo" error="Elige un periodo." ariaLabel="Periodo" /> },
    ],
  },
  inAction: { lead: "La agenda cambia de Día a Semana y a Mes sin abrir un menú.", hint: "Cambia la vista", render: () => <AgendaScene /> },
  keyboard: [
    { key: "Tab", does: "pasa de un segmento al siguiente" },
    { key: "Enter / Espacio", does: "elige el segmento enfocado" },
  ],
  checks: [
    { id: "name", title: "El grupo tiene nombre", detail: "ariaLabel cuando no hay label visible.", code: 'ariaLabel="Vista de la agenda"' },
    { id: "short", title: "Labels cortos", detail: "De 2 a 5 opciones de una o dos palabras.", code: 'label: "Semana"' },
    { id: "not-nav", title: "No navega", detail: "Para ir a otra página, Tabs o enlaces.", code: "<Tabs />" },
    { id: "filters", title: "Filtros de lista con chips", detail: "Dentro de una pestaña no metas otro control de pestañas.", code: "<Chip selected count={3} />" },
    { id: "contrast", title: "Activo con contraste", detail: "El segmento elegido se distingue sin color solo.", code: "aria-checked" },
  ],
  history: [
    HISTORY_MOLD,
    { date: "20 sep 2026", title: "Nace SegmentedControl", body: "Tres variantes y dos tamaños para elecciones cortas y excluyentes." },
  ],
};

/* ── SelectMark ────────────────────────────────────────────────────────────────────────── */

const BARBERS = [
  { id: "mateo", name: "Mateo Ruiz", detail: "Fade y diseño", photo: TEAM_PHOTOS["team-04"] },
  { id: "daniela", name: "Daniela Osorio", detail: "Color y barba", photo: TEAM_PHOTOS["team-01"] },
  { id: "camilo", name: "Camilo Vargas", detail: "Corte clásico", photo: undefined },
] as const;

function BarberTiles() {
  const [picked, setPicked] = React.useState<string>("mateo");
  return (
    <div role="radiogroup" aria-label="Barbero" className="grid w-full max-w-lg grid-cols-3 gap-2">
      {BARBERS.map((barber) => {
        const checked = picked === barber.id;
        return (
          <button
            key={barber.id}
            type="button"
            role="radio"
            aria-checked={checked}
            onClick={() => setPicked(barber.id)}
            className={cn("group/row relative flex flex-col items-center gap-2 rounded-2xl border p-3 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", checked ? "border-primary bg-primary/10" : "border-border hover:bg-foreground/5")}
          >
            <SelectMark kind="radio" checked={checked} size="sm" className="absolute right-2 top-2" />
            <IconTile size="lg" shape="circle" src={barber.photo} icon={<ThemaIcon name="users" />} />
            <span className="text-sm font-medium text-text-primary">{barber.name.split(" ")[0]}</span>
            <span className="text-xs text-text-muted">{barber.detail}</span>
          </button>
        );
      })}
    </div>
  );
}

export const selectMarkVisual: DocVisual = {
  variants: {
    lead: "La forma dice si se elige una o varias. Toca una.",
    items: [
      { id: "radio", label: "Círculo", note: "kind=\"radio\": se elige una (sede, barbero).", code: '<SelectMark kind="radio" checked />', render: () => <span className="flex gap-3"><SelectMark kind="radio" /><SelectMark kind="radio" checked /></span> },
      { id: "checkbox", label: "Casilla", note: "kind=\"checkbox\": se pueden varias (servicios).", code: '<SelectMark kind="checkbox" checked />', render: () => <span className="flex gap-3"><SelectMark kind="checkbox" /><SelectMark kind="checkbox" checked /></span> },
    ],
  },
  sizes: {
    items: [
      { id: "sm", label: "sm", note: "20 px, en tarjetas", render: () => <SelectMark kind="radio" checked size="sm" /> },
      { id: "default", label: "default", note: "24 px, en filas", render: () => <SelectMark kind="radio" checked /> },
    ],
  },
  states: {
    lead: "Solo dibuja; el estado lo lleva el botón que la contiene.",
    items: [
      { id: "empty", label: "Vacía", render: () => <span className="flex gap-4"><SelectMark kind="radio" /><SelectMark kind="checkbox" /></span> },
      { id: "checked", label: "Elegida", render: () => <span className="flex gap-4"><SelectMark kind="radio" checked /><SelectMark kind="checkbox" checked /></span> },
    ],
  },
  inAction: { lead: "Tarjetas de barbero hechas a mano: el botón lleva role=\"radio\" y la marca solo enseña el estado.", hint: "Elige barbero", render: () => <BarberTiles /> },
  checks: [
    { id: "inside", title: "Dentro de un botón con rol", detail: "El botón lleva role y aria-checked; la marca es aria-hidden.", code: '<button role="radio" aria-checked={checked}><SelectMark checked={checked} /></button>' },
    { id: "kind", title: "La forma correcta", detail: "Círculo para una; casilla para varias.", code: 'kind="checkbox"' },
    { id: "hover", title: "La fila hace de grupo", detail: "group/row en el botón para el borde al pasar.", code: 'className="group/row"' },
    { id: "native", title: "Sin radio nativo al lado", detail: "La marca ya es el indicador.", code: "<SelectMark />" },
  ],
  history: [
    HISTORY_MOLD,
    { date: "15 oct 2026", title: "Nace SelectMark", body: "La marca común de tarjetas y filas de la reserva." },
  ],
};

/* ── SelectableRow ─────────────────────────────────────────────────────────────────────── */

const BRANCHES = [
  { id: "chapinero", name: "Sede Chapinero", address: "Cra. 13 # 63-40", hours: "Hoy 8:00 a. m. – 8:00 p. m." },
  { id: "usaquen", name: "Sede Usaquén", address: "Cl. 119 # 6-12", hours: "Hoy 9:00 a. m. – 7:00 p. m." },
] as const;

function BranchRow({ branch, checked, disabled, withAction, markPosition, size }: { branch: (typeof BRANCHES)[number]; checked: boolean; disabled?: boolean; withAction?: boolean; markPosition?: "start" | "end"; size?: "default" | "lg" }) {
  return (
    <SelectableRow
      role="radio"
      checked={checked}
      disabled={disabled}
      markPosition={markPosition}
      size={size}
      label={`${branch.name}, ${branch.address}`}
      leading={<IconTile size="md" icon={<ThemaIcon name="barbershop" />} />}
      onClick={() => undefined}
      action={withAction ? { label: "Ver en el mapa", ariaLabel: `Ver en el mapa: ${branch.name}`, onClick: () => undefined } : undefined}
    >
      <Text as="span" weight="medium" className="truncate">{branch.name}</Text>
      <Text as="span" size="xs" tone="muted" className="truncate">{branch.address}</Text>
    </SelectableRow>
  );
}

function BarberSheet() {
  const [picked, setPicked] = React.useState<string>("mateo");
  const barber = BARBERS.find((item) => item.id === picked);
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">¿Con quién se corta Santiago?</p>
      <div role="radiogroup" aria-label="Barbero" className="mt-3 flex flex-col gap-0.5">
        {BARBERS.map((item) => (
          <SelectableRow
            key={item.id}
            role="radio"
            checked={picked === item.id}
            label={`${item.name}, ${item.detail}`}
            leading={<IconTile size="md" shape="circle" src={item.photo} icon={<ThemaIcon name="users" />} />}
            onClick={() => setPicked(item.id)}
            action={{ label: "Ver perfil", ariaLabel: `Ver perfil: ${item.name}`, onClick: () => undefined }}
          >
            <Text as="span" weight="medium" className="truncate">{item.name}</Text>
            <Text as="span" size="xs" tone="muted" className="truncate">{item.detail}</Text>
          </SelectableRow>
        ))}
      </div>
      <Button className="mt-4 w-full">Seguir con {barber?.name.split(" ")[0]}</Button>
    </div>
  );
}

export const selectableRowVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La fila de las hojas de sede, servicio y barbero. Toca una.",
    items: [
      { id: "radio", label: "Una", note: "role=\"radio\": la marca es un círculo.", code: '<SelectableRow role="radio" checked … />', render: () => <div className="w-full"><BranchRow branch={BRANCHES[0]} checked /></div> },
      { id: "checkbox", label: "Varias", note: "role=\"checkbox\": la marca es una casilla.", code: '<SelectableRow role="checkbox" … />', render: () => <div className="w-full"><SelectableRow role="checkbox" checked label="Corte clásico" leading={<IconTile size="md" icon={<ThemaIcon name="scissors" />} />} onClick={() => undefined}><Text as="span" weight="medium">Corte clásico</Text><Text as="span" size="xs" tone="muted">30 min · $ 35.000</Text></SelectableRow></div> },
      { id: "action", label: "Con acción", note: "action pone un enlace aparte bajo el texto.", code: 'action={{ label: "Ver en el mapa", ariaLabel, onClick }}', render: () => <div className="w-full"><BranchRow branch={BRANCHES[1]} checked={false} withAction /></div> },
      { id: "start", label: "Marca delante", note: "markPosition=\"start\" en listas largas con «elegir todos».", code: 'markPosition="start"', render: () => <div className="w-full"><BranchRow branch={BRANCHES[0]} checked markPosition="start" /></div> },
    ],
  },
  anatomy: {
    lead: "La fila entera es el botón; la acción va al lado, no dentro.",
    render: () => (
      <div className="relative w-full max-w-sm pt-3">
        <BranchRow branch={BRANCHES[0]} checked withAction />
        <NumberedPart n={1} className="left-2 top-1" />
        <NumberedPart n={2} className="left-20 top-1" />
        <NumberedPart n={3} className="bottom-0 left-16" />
        <NumberedPart n={4} className="right-1 top-1" />
      </div>
    ),
    marks: ["leading: foto o IconTile; sin imagen cae a su icono.", "El texto en líneas (children).", "action: el enlace aparte («Ver en el mapa»).", "La marca de elegir (SelectMark), según el rol."],
  },
  sizes: {
    items: [
      { id: "default", label: "default", note: "Hojas y paneles", render: () => <div className="w-[260px]"><BranchRow branch={BRANCHES[0]} checked /></div> },
      { id: "lg", label: "lg", note: "Tablet y kiosco", render: () => <div className="w-[260px]"><BranchRow branch={BRANCHES[0]} checked size="lg" /></div> },
    ],
  },
  states: {
    items: [
      { id: "rest", label: "Sin elegir", render: () => <div className="w-full"><BranchRow branch={BRANCHES[0]} checked={false} /></div> },
      { id: "checked", label: "Elegida", note: "Fondo de marca en toda la fila.", render: () => <div className="w-full"><BranchRow branch={BRANCHES[0]} checked /></div> },
      { id: "disabled", label: "Deshabilitada", render: () => <div className="w-full"><BranchRow branch={BRANCHES[1]} checked={false} disabled /></div> },
    ],
  },
  inAction: { lead: "La hoja de barbero de la reserva: se elige uno y «Ver perfil» queda a mano sin elegirlo.", hint: "Elige barbero", render: () => <BarberSheet /> },
  keyboard: [
    { key: "Tab", does: "pasa de la fila a su «Ver…» y a la fila siguiente" },
    { key: "Enter / Espacio", does: "elige la fila enfocada o abre su acción" },
  ],
  checks: [
    { id: "group", title: "Rol de grupo en el contenedor", detail: "radiogroup para una; group para varias, con aria-label.", code: '<div role="radiogroup" aria-label="Barbero">' },
    { id: "label", title: "label completo", detail: "El nombre con su detalle, para el lector.", code: "label={`${name}, ${address}`}" },
    { id: "action", title: "Nada de botones en el texto", detail: "Lo que se hace aparte va en action.", code: "action={{ label, ariaLabel, onClick }}" },
    { id: "lg", title: "lg en pantallas táctiles", detail: "El kiosco y la tablet necesitan más alto.", code: 'size="lg"' },
    { id: "not-nav", title: "Elegir no navega", detail: "La fila marca; seguir es otro botón.", code: "<Button>Seguir</Button>" },
  ],
  history: [
    HISTORY_MOLD,
    { date: "15 oct 2026", title: "Nace SelectableRow", body: "La fila de las hojas de la reserva en línea, con SelectMark." },
  ],
};

/* ── PanelField ────────────────────────────────────────────────────────────────────────── */

function BarberField() {
  const [open, setOpen] = React.useState(false);
  const [picked, setPicked] = React.useState<string>("");
  const barber = BARBERS.find((item) => item.id === picked);
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <PanelField eyebrow="Servicio" value="Fade y barba" detail="45 min · $ 45.000" icon="scissors" />
      <PanelField eyebrow="Barbero" value={barber?.name ?? ""} placeholder="Elige el barbero" detail={barber ? barber.detail : undefined} imageUrl={barber?.photo} icon="users" round open={open} onOpen={() => setOpen((value) => !value)} />
      {open && (
        <InlineList title="¿Con quién?" description="Los barberos de la Sede Chapinero." onClose={() => setOpen(false)}>
          <div role="radiogroup" aria-label="Barbero" className="flex flex-col gap-1">
            {BARBERS.map((item) => (
              <SelectableRow key={item.id} role="radio" checked={picked === item.id} label={item.name} leading={<IconTile size="md" shape="circle" src={item.photo} icon={<ThemaIcon name="users" />} />} onClick={() => { setPicked(item.id); setOpen(false); }}>
                <Text as="span" weight="medium">{item.name}</Text>
                <Text as="span" size="xs" tone="muted">{item.detail}</Text>
              </SelectableRow>
            ))}
          </div>
        </InlineList>
      )}
    </div>
  );
}

const FIELD_WIDTH = "w-full max-w-[300px]";

export const panelFieldVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Un dato que se puede cambiar se ve así en todo el producto. Toca uno.",
    items: [
      { id: "value", label: "Con valor", note: "Nombre del campo, lo elegido y un detalle; el chevron dice que abre.", code: '<PanelField eyebrow="Barbero" value="Mateo Ruiz" onOpen={…} />', render: () => <div className={FIELD_WIDTH}><PanelField eyebrow="Barbero" value="Mateo Ruiz" detail="Su barbero de siempre" imageUrl={TEAM_PHOTOS["team-04"]} icon="users" round onOpen={() => undefined} /></div> },
      { id: "empty", label: "Vacío", note: "placeholder en gris y el icono neutro.", code: 'placeholder="Elige el servicio"', render: () => <div className={FIELD_WIDTH}><PanelField eyebrow="Servicio" value="" placeholder="Elige el servicio" icon="scissors" onOpen={() => undefined} /></div> },
      { id: "locked", label: "Bloqueado", note: "locked con candado y lockedHint con el porqué.", code: 'locked lockedHint="Es la columna de este barbero"', render: () => <div className={FIELD_WIDTH}><PanelField eyebrow="Barbero" value="Daniela Osorio" imageUrl={TEAM_PHOTOS["team-01"]} icon="users" round locked lockedHint="Es la columna de esta barbera" /></div> },
      { id: "action", label: "Con acción", note: "Sin onOpen es dato; action pone lo que se hace con él.", code: 'action={<Button variant="link">Ver historial</Button>}', render: () => <div className={FIELD_WIDTH}><PanelField eyebrow="Cliente" value="Santiago Pérez" detail="12 visitas" icon="users" round action={<Button variant="link" size="sm" className="px-0">Ver historial</Button>} /></div> },
    ],
  },
  anatomy: {
    lead: "Se lee como un select con foto.",
    render: () => (
      <div className="relative w-full max-w-sm pt-3">
        <PanelField eyebrow="Barbero" value="Mateo Ruiz" detail="Su barbero de siempre" imageUrl={TEAM_PHOTOS["team-04"]} icon="users" round onOpen={() => undefined} />
        <NumberedPart n={1} className="left-3 top-1" />
        <NumberedPart n={2} className="left-20 top-1" />
        <NumberedPart n={3} className="bottom-0 left-20" />
        <NumberedPart n={4} className="right-2 top-1" />
      </div>
    ),
    marks: ["La foto o el icono (round para personas).", "El nombre del campo (eyebrow) y lo elegido.", "El detalle: una línea más, pequeña.", "El chevron: gira cuando la lista está abierta (aria-expanded)."],
  },
  states: {
    lead: "La lista abierta va debajo, con InlineList; aquí solo el campo.",
    items: [
      { id: "closed", label: "Cerrado", render: () => <div className={FIELD_WIDTH}><PanelField eyebrow="Barbero" value="Mateo Ruiz" icon="users" round imageUrl={TEAM_PHOTOS["team-04"]} onOpen={() => undefined} /></div> },
      { id: "open", label: "Abierto", note: "Borde de marca y chevron girado.", render: () => <div className={FIELD_WIDTH}><PanelField eyebrow="Barbero" value="Mateo Ruiz" icon="users" round imageUrl={TEAM_PHOTOS["team-04"]} open onOpen={() => undefined} /></div> },
      { id: "empty", label: "Vacío", render: () => <div className={FIELD_WIDTH}><PanelField eyebrow="Barbero" value="" placeholder="Elige el barbero" icon="users" round onOpen={() => undefined} /></div> },
      { id: "locked", label: "Bloqueado", render: () => <div className={FIELD_WIDTH}><PanelField eyebrow="Barbero" value="Daniela Osorio" icon="users" round imageUrl={TEAM_PHOTOS["team-01"]} locked lockedHint="Es la columna de esta barbera" /></div> },
    ],
  },
  inAction: { lead: "Armar la cita: el barbero se abre en su sitio y, al elegirlo, la lista se cierra con la foto puesta.", hint: "Toca «Barbero»", render: () => <BarberField /> },
  keyboard: [
    { key: "Tab", does: "llega al campo (si se puede abrir) y luego a su lista" },
    { key: "Enter / Espacio", does: "abre o cierra la lista" },
  ],
  checks: [
    { id: "inline", title: "La lista debajo, no en un modal", detail: "InlineList justo bajo el campo.", code: "{open && <InlineList … />}" },
    { id: "expanded", title: "open sigue a la lista", detail: "aria-expanded dice si está abierta.", code: "open={open}" },
    { id: "locked", title: "Bloqueado con su porqué", detail: "lockedHint siempre que haya locked.", code: 'lockedHint="Es la columna de esta barbera"' },
    { id: "round", title: "round para personas", detail: "Cuadrado para servicios y productos.", code: "round" },
    { id: "readonly", title: "Lo que no cambia, no es PanelField", detail: "Un dato fijo va como texto o InfoRow.", code: "<InfoRow />" },
  ],
  history: [
    HISTORY_MOLD,
    { date: "25 nov 2026", title: "Nace PanelField", body: "El campo de «Crear cita», del panel de la cita y de la ficha del cliente." },
  ],
};

/* ── InlineList ────────────────────────────────────────────────────────────────────────── */

const SERVICES = ["Corte clásico", "Fade", "Arreglo de barba"] as const;

function ServiceRows({ picked, onPick, rows = SERVICES.length }: { picked: string; onPick: (name: string) => void; rows?: number }) {
  return (
    <div role="radiogroup" aria-label="Servicio" className="flex flex-col gap-1">
      {SERVICES.slice(0, rows).map((name) => (
        <SelectableRow key={name} role="radio" checked={picked === name} label={name} onClick={() => onPick(name)}>
          <Text as="span" weight="medium">{name}</Text>
        </SelectableRow>
      ))}
    </div>
  );
}

/**
 * `mini` la encoge con zoom (que sí cambia el tamaño de la caja) para que quepa entera en la
 * tarjeta de Tipos: InlineList se lleva a la vista al montarse y, si no cupiera, desplazaría la
 * tarjeta hasta su mitad.
 */
function ServiceList({ footer = true, mini = false }: { footer?: boolean; mini?: boolean }) {
  const [picked, setPicked] = React.useState<string>("Fade");
  return (
    <div className="w-[300px]" style={mini ? { zoom: 0.62 } : undefined}>
      <InlineList title="¿Qué se va a hacer?" description={mini ? undefined : "Los servicios de la sede."} onClose={() => undefined} footer={footer ? <Button className="flex-1">Elegir {picked}</Button> : undefined}>
        <ServiceRows picked={picked} onPick={setPicked} rows={mini ? 2 : undefined} />
      </InlineList>
    </div>
  );
}

function SlotScene() {
  const [open, setOpen] = React.useState(false);
  const [picked, setPicked] = React.useState<string | null>(null);
  const [booked, setBooked] = React.useState<string | null>(null);
  const slots = ["mié 10:00 a. m.", "mié 1:00 p. m.", "vie 4:30 p. m."];
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <PanelField eyebrow="Hora" value={booked ?? ""} placeholder="Elige un hueco" detail={booked ? "Con Mateo" : undefined} icon="clock" open={open} onOpen={() => setOpen((value) => !value)} />
      {open && (
        <InlineList
          title="Para agendarlo"
          description="Huecos reales con Mateo esta semana."
          onClose={() => setOpen(false)}
          footer={<Button className="flex-1" disabled={!picked} onClick={() => { setBooked(picked); setOpen(false); }}>{picked ? `Agendar ${picked}` : "Elige un hueco"}</Button>}
        >
          <div role="radiogroup" aria-label="Hueco" className="flex flex-col gap-1">
            {slots.map((slot) => (
              <SelectableRow key={slot} role="radio" checked={picked === slot} label={slot} onClick={() => setPicked(slot)}>
                <Text as="span" weight="medium" tabular>{slot}</Text>
              </SelectableRow>
            ))}
          </div>
        </InlineList>
      )}
    </div>
  );
}

export const inlineListVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La lista que se abre en su sitio. Toca una.",
    items: [
      { id: "footer", label: "Con su acción al pie", note: "El pie dice qué pasa con lo elegido.", code: '<InlineList title="…" onClose={…} footer={<Button>Elegir Fade</Button>}>', render: () => <ServiceList mini /> },
      { id: "plain", label: "Sin pie", note: "Elegir ya cierra la lista: no hace falta confirmar.", code: '<InlineList title="…" onClose={…}>', render: () => <ServiceList footer={false} mini /> },
    ],
  },
  anatomy: {
    lead: "Tres franjas dentro de una sola tarjeta.",
    render: () => (
      <div className="relative pt-3">
        <ServiceList />
        <NumberedPart n={1} className="left-3 top-1" />
        <NumberedPart n={2} className="right-3 top-1" />
        <NumberedPart n={3} className="left-1/2 top-1/2 -translate-x-1/2" />
        <NumberedPart n={4} className="bottom-1 left-3" />
      </div>
    ),
    marks: ["Cabecera: el título (que es su aria-label) y una línea de ayuda.", "La cruz de cerrar (onClose).", "La lista, con su propio scroll a partir de 26 rem.", "El pie (footer): el verbo y lo elegido."],
  },
  inAction: { lead: "Agendar desde el panel: el campo abre los huecos debajo y el pie confirma con la hora en el botón.", hint: "Toca «Hora»", render: () => <SlotScene /> },
  keyboard: [
    { key: "Tab", does: "recorre la cruz, las filas y el botón del pie" },
    { key: "Enter / Espacio", does: "elige la fila o pulsa el botón enfocado" },
  ],
  checks: [
    { id: "below", title: "Bajo lo que la abrió", detail: "Se lleva a la vista sola al montarse.", code: "{open && <InlineList … />}" },
    { id: "title", title: "El título nombra la lista", detail: "Es el aria-label de la sección.", code: 'title="¿Con quién?"' },
    { id: "footer", title: "El pie con verbo y valor", detail: "«Agendar mié 1:00 p. m.», no «Aceptar».", code: "footer={<Button>Agendar {picked}</Button>}" },
    { id: "nest", title: "Sin listas anidadas", detail: "Una InlineList no abre otra.", code: "<InlineList>…</InlineList>" },
  ],
  history: [
    HISTORY_MOLD,
    { date: "25 nov 2026", title: "Nace InlineList", body: "La lista en su sitio, compañera de PanelField." },
  ],
};
