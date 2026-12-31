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

const VIEWS_LONG: SelectionOption[] = [
  { value: "day", label: "Vista del día" },
  { value: "week", label: "Vista de la semana" },
  { value: "month", label: "Vista del mes completo" },
];

const PERIODS_MANY: SelectionOption[] = ["Hoy", "Ayer", "7 días", "30 días", "90 días", "Este año"].map((label) => ({ value: label, label }));
const PERIODS_FEW: SelectionOption[] = PERIODS_MANY.filter((option) => ["Hoy", "7 días", "30 días"].includes(option.value));

export const segmentedControlVisual: DocVisual = {
  variants: {
    lead: "Tres pieles para la misma elección corta. Toca una.",
    items: [
      { id: "solid", label: "Sólido", note: "El elegido lleva el tinte de marca sobre la pista: cambiar de vista.", code: "<SegmentedControl options={…} value={…} onChange={…} />", render: () => <Segmented options={VIEWS_TEXT} initial="day" ariaLabel="Vista" /> },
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
    marks: ["La pista: role=\"radiogroup\" con ariaLabel o label.", "El segmento activo: aria-checked, el tinte de marca y su borde.", "Los demás segmentos, en reposo."],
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
  rules: [
    {
      title: "Labels cortos",
      bad: { note: "«Vista de…» repetido en cada segmento: la pista se estira y no se lee.", render: () => <Segmented options={VIEWS_LONG} initial="day" ariaLabel="Vista de la agenda" /> },
      good: { note: "Una palabra por segmento: Día, Semana, Mes.", render: () => <Segmented options={VIEWS_TEXT} initial="day" ariaLabel="Vista de la agenda" /> },
    },
    {
      title: "De 2 a 5 opciones",
      bad: { note: "Seis periodos en fila: ya no cabe ni se compara.", render: () => <Segmented options={PERIODS_MANY} initial="7 días" variant="outline" size="sm" ariaLabel="Periodo" /> },
      good: { note: "Los tres que se usan; lo raro va en «Elegir fechas» aparte.", render: () => <Segmented options={PERIODS_FEW} initial="7 días" variant="outline" size="sm" ariaLabel="Periodo" /> },
    },
  ],
  history: [
    { date: "28 dic 2026", title: "Se ve cuál está elegido", body: "El sólido lleva el tinte de marca con su borde. Antes, dentro de un panel, el fondo del elegido desaparecía y solo cambiaba el color de la letra." },
    { date: "22 dic 2026", title: "Los textos con cifra no se cortan", body: "En la app, con cifras o con cuatro opciones, cada segmento toma el ancho que pide su texto." },
    { date: "18 dic 2026", title: "Cabe en un teléfono", body: "Si los segmentos no caben, se desplazan por dentro en vez de salirse de la pantalla." },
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

const MARK_SERVICES = [
  { name: "Corte clásico", detail: "30 min · $35.000", on: true },
  { name: "Arreglo de barba", detail: "20 min · $20.000", on: true },
  { name: "Cejas", detail: "10 min · $11.100", on: false },
] as const;

/** Los servicios de una cita, que se suman: la marca dice si se puede más de uno. */
function MarkedServices({ kind }: { kind: "radio" | "checkbox" }) {
  return (
    <ul className="flex w-[260px] flex-col gap-1">
      {MARK_SERVICES.map((service) => (
        <li key={service.name} className={cn("flex items-center gap-3 rounded-xl border px-3 py-2", service.on ? "border-primary bg-primary/10" : "border-border")}>
          <span className="flex min-w-0 flex-1 flex-col">
            <Text as="span" weight="medium">{service.name}</Text>
            <Text as="span" size="xs" tone="muted">{service.detail}</Text>
          </span>
          <SelectMark kind={kind} checked={service.on} size="sm" />
        </li>
      ))}
    </ul>
  );
}

/** Las sedes con la marca y, en el error, además un radio nativo al lado. */
function MarkedBranches({ withNative }: { withNative?: boolean }) {
  const name = React.useId();
  return (
    <ul className="flex w-[260px] flex-col gap-1">
      {["Sucursal Chapinero", "Sucursal Usaquén"].map((branch, index) => (
        <li key={branch} className={cn("flex items-center gap-3 rounded-xl border px-3 py-2.5", index === 0 ? "border-primary bg-primary/10" : "border-border")}>
          {withNative && <input type="radio" name={name} defaultChecked={index === 0} tabIndex={-1} aria-label={branch} />}
          <Text as="span" weight="medium" className="flex-1">{branch}</Text>
          <SelectMark kind="radio" checked={index === 0} size="sm" />
        </li>
      ))}
    </ul>
  );
}

/** Dos tarjetas de barbero, una elegida y otra no: la marca dentro del botón que lleva el rol. */
function SelectMarkAnatomy() {
  return (
    <div role="radiogroup" aria-label="Barbero" className="grid w-full max-w-sm grid-cols-2 gap-3">
      {BARBERS.slice(0, 2).map((barber, index) => {
        const checked = index === 0;
        return (
          <button
            key={barber.id}
            type="button"
            role="radio"
            aria-checked={checked}
            data-anatomy-part={checked ? "3" : undefined}
            className={cn("relative flex flex-col items-center gap-2 rounded-2xl border p-3 text-center", checked ? "border-primary bg-primary/10" : "border-border")}
          >
            <SelectMark kind="radio" checked={checked} className="absolute right-2 top-2" />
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
  anatomy: {
    lead: "Solo una marca: el rol y el estado los lleva la tarjeta que la contiene.",
    render: () => <SelectMarkAnatomy />,
    marks: [
      "La marca elegida: relleno de marca con su check blanco.",
      "La marca vacía: solo el borde; al pasar el puntero por la fila (group/row) se tiñe.",
      "El botón que la contiene: lleva role=\"radio\" y aria-checked; la marca es aria-hidden.",
    ],
    parts: ['[data-slot="select-mark"][data-checked]', '[data-slot="select-mark"]:not([data-checked])', null],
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
  rules: [
    {
      title: "La forma dice cuántas",
      bad: { note: "Círculos con dos marcados: parece que solo se podía uno.", render: () => <MarkedServices kind="radio" /> },
      good: { note: "Casillas: se ve que los servicios se suman.", render: () => <MarkedServices kind="checkbox" /> },
    },
    {
      title: "Una sola marca por fila",
      bad: { note: "Radio nativo y SelectMark a la vez: dos indicadores para lo mismo.", render: () => <MarkedBranches withNative /> },
      good: { note: "La marca ya es el indicador; el rol lo lleva el botón de la fila.", render: () => <MarkedBranches /> },
    },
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

/** Las dos sedes como lista de elegir: la marca sale del rol que se le dé a la fila. */
function BranchRows({ role, linkInText }: { role: "radio" | "checkbox"; linkInText?: boolean }) {
  return (
    <div role={role === "radio" ? "radiogroup" : "group"} aria-label="Sede" className="flex w-[280px] flex-col gap-0.5">
      {BRANCHES.map((branch, index) => (
        <SelectableRow
          key={branch.id}
          role={role}
          checked={index === 0}
          label={`${branch.name}, ${branch.address}`}
          leading={<IconTile size="md" icon={<ThemaIcon name="barbershop" />} />}
          onClick={() => undefined}
          action={linkInText === false ? { label: "Ver en el mapa", ariaLabel: `Ver en el mapa: ${branch.name}`, onClick: () => undefined } : undefined}
        >
          <Text as="span" weight="medium" className="truncate">{branch.name}</Text>
          <Text as="span" size="xs" tone="muted" className="truncate">{branch.address}</Text>
          {linkInText && <Text as="span" size="xs" className="text-primary underline">Ver en el mapa</Text>}
        </SelectableRow>
      ))}
    </div>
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
    lead: "La fila de las hojas de sucursal, servicio y barbero. Toca una.",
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
  rules: [
    {
      title: "La marca sigue a la lógica",
      bad: { note: "Casillas para la sucursal: parece que se pueden elegir dos.", render: () => <BranchRows role="checkbox" /> },
      good: { note: "role=\"radio\": el círculo dice que es una sola.", render: () => <BranchRows role="radio" /> },
    },
    {
      title: "Lo que se hace aparte, en action",
      bad: { note: "«Ver en el mapa» dentro del texto: tocarlo elige la sucursal.", render: () => <BranchRows role="radio" linkInText /> },
      good: { note: "action lo saca de la fila: se ve el mapa sin elegir.", render: () => <BranchRows role="radio" linkInText={false} /> },
    },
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
      <PanelField eyebrow="Barbero" value={barber?.name ?? ""} placeholder="Elige el barbero" detail={barber ? barber.detail : undefined} imageUrl={barber?.photo} icon="users" round open={open} onOpen={() => setOpen((value) => !value)}>
      {open && (
        <InlineList title="¿Con quién?" description="Los barberos de la Sucursal Chapinero." onClose={() => setOpen(false)}>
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
      </PanelField>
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
    lead: "La lista abierta va dentro, como `children`; aquí solo el campo.",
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
    { id: "inline", title: "La lista en la misma tarjeta", detail: "InlineList como children del campo.", code: "<PanelField open={open}><InlineList … /></PanelField>" },
    { id: "expanded", title: "open sigue a la lista", detail: "aria-expanded dice si está abierta.", code: "open={open}" },
    { id: "locked", title: "Bloqueado con su porqué", detail: "lockedHint siempre que haya locked.", code: 'lockedHint="Es la columna de esta barbera"' },
    { id: "round", title: "round para personas", detail: "Cuadrado para servicios y productos.", code: "round" },
    { id: "readonly", title: "Lo que no cambia, no es PanelField", detail: "Un dato fijo va como texto o InfoRow.", code: "<InfoRow />" },
  ],
  rules: [
    {
      title: "Bloqueado, con su porqué",
      bad: { note: "Un candado sin explicación: parece un fallo.", render: () => <div className={FIELD_WIDTH}><PanelField eyebrow="Barbero" value="Daniela Osorio" imageUrl={TEAM_PHOTOS["team-01"]} icon="users" round locked /></div> },
      good: { note: "lockedHint dice por qué no se cambia aquí.", render: () => <div className={FIELD_WIDTH}><PanelField eyebrow="Barbero" value="Daniela Osorio" imageUrl={TEAM_PHOTOS["team-01"]} icon="users" round locked lockedHint="Es la columna de esta barbera" /></div> },
    },
    {
      title: "round para personas",
      bad: { note: "La foto del barbero cuadrada y el servicio en círculo: se cruzan.", render: () => <div className={cn(FIELD_WIDTH, "flex flex-col gap-2")}><PanelField eyebrow="Servicio" value="Fade bajo" detail="30 min · $38.000" icon="scissors" round onOpen={() => undefined} /><PanelField eyebrow="Barbero" value="Mateo Ruiz" imageUrl={TEAM_PHOTOS["team-04"]} icon="users" onOpen={() => undefined} /></div> },
      good: { note: "Círculo para quien atiende; cuadrado para lo que se hace.", render: () => <div className={cn(FIELD_WIDTH, "flex flex-col gap-2")}><PanelField eyebrow="Servicio" value="Fade bajo" detail="30 min · $38.000" icon="scissors" onOpen={() => undefined} /><PanelField eyebrow="Barbero" value="Mateo Ruiz" imageUrl={TEAM_PHOTOS["team-04"]} icon="users" round onOpen={() => undefined} /></div> },
    },
    {
      title: "Lo que no cambia no abre nada",
      bad: { note: "El chevron promete una lista, pero el cliente de la cita no se cambia aquí.", render: () => <div className={FIELD_WIDTH}><PanelField eyebrow="Cliente" value="Santiago Pérez" detail="12 visitas" icon="users" round onOpen={() => undefined} /></div> },
      good: { note: "Sin onOpen es dato; action pone lo que sí se hace con él.", render: () => <div className={FIELD_WIDTH}><PanelField eyebrow="Cliente" value="Santiago Pérez" detail="12 visitas" icon="users" round action={<Button variant="link" size="sm" className="px-0">Ver historial</Button>} /></div> },
    },
  ],
  history: [
    { date: "29 dic 2026", title: "Se abre en la misma tarjeta", body: "La lista va como `children` y el campo es su cabecera. Antes eran dos tarjetas, cada una con su título." },
    { date: "24 dic 2026", title: "Una dirección larga se lee entera", body: "El campo que no se abre baja de línea en vez de cortar el texto." },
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
      <InlineList title="¿Qué se va a hacer?" description={mini ? undefined : "Los servicios de la sucursal."} onClose={() => undefined} footer={footer ? <Button className="flex-1">Elegir {picked}</Button> : undefined}>
        <ServiceRows picked={picked} onPick={setPicked} rows={mini ? 2 : undefined} />
      </InlineList>
    </div>
  );
}

const REVEAL_BOX = "w-[300px] min-h-[260px]";

/**
 * InlineList se lleva a la vista al montarse: en «Haz y evita», que se monta con la página, eso
 * la haría saltar hasta aquí. Se monta solo cuando la caja ya está en pantalla.
 */
function WhenVisible({ children }: { children: React.ReactNode }) {
  const box = React.useRef<HTMLDivElement>(null);
  const [visible, setVisible] = React.useState(false);
  React.useEffect(() => {
    const node = box.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={box} className={REVEAL_BOX}>{visible ? children : null}</div>;
}

/** La lista de servicios con lo que cambia entre regla y regla: el título y el botón del pie. */
function RuleServiceList({ title, footerLabel }: { title: string; footerLabel?: (picked: string) => string }) {
  const [picked, setPicked] = React.useState<string>("Fade");
  return (
    <WhenVisible>
      <InlineList title={title} onClose={() => undefined} footer={footerLabel ? <Button className="flex-1">{footerLabel(picked)}</Button> : undefined}>
        <ServiceRows picked={picked} onPick={setPicked} />
      </InlineList>
    </WhenVisible>
  );
}

function SlotScene() {
  const [open, setOpen] = React.useState(false);
  const [picked, setPicked] = React.useState<string | null>(null);
  const [booked, setBooked] = React.useState<string | null>(null);
  const slots = ["mié 10:00 a. m.", "mié 1:00 p. m.", "vie 4:30 p. m."];
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <PanelField eyebrow="Hora" value={booked ?? ""} placeholder="Elige un hueco" detail={booked ? "Con Mateo" : undefined} icon="clock" open={open} onOpen={() => setOpen((value) => !value)}>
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
      </PanelField>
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
    marks: ["Cabecera: el título (que es su aria-label) y una línea de ayuda.", "La cruz de cerrar (onClose).", "La lista. No tiene scroll propio: se desplaza el panel.", "El pie (footer): el verbo y lo elegido."],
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
  rules: [
    {
      title: "El pie, con verbo y valor",
      bad: { note: "«Aceptar» no dice qué se elige ni qué pasa después.", render: () => <RuleServiceList title="¿Qué se va a hacer?" footerLabel={() => "Aceptar"} /> },
      good: { note: "«Elegir Fade»: el botón repite lo marcado.", render: () => <RuleServiceList title="¿Qué se va a hacer?" footerLabel={(picked) => `Elegir ${picked}`} /> },
    },
    {
      title: "El título nombra la lista",
      bad: { note: "«Opciones» vale para todo: el lector tampoco sabe qué lista es.", render: () => <RuleServiceList title="Opciones" /> },
      good: { note: "La pregunta del campo: es también el nombre de la sección.", render: () => <RuleServiceList title="¿Qué se va a hacer?" /> },
    },
  ],
  history: [
    { date: "29 dic 2026", title: "Un solo scroll y sin segunda cabecera", body: "Dentro de un PanelField no repite título ni cierre. Se desplaza el panel y el pie queda a la vista. `note` dice lo que hay que saber antes de elegir." },
    HISTORY_MOLD,
    { date: "25 nov 2026", title: "Nace InlineList", body: "La lista en su sitio, compañera de PanelField." },
  ],
};
