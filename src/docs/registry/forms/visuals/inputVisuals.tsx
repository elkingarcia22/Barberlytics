import * as React from "react";
import { ThemaIcon } from "@/icons";
import { ColorPicker, Field, FormSection, NumberField, Rating } from "@/components/forms";
import { FilterBar, type ActiveFilter } from "@/components/filters";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";

/**
 * Los bloques visuales de los campos de formulario de producto: Field, FormSection, FilterBar,
 * ColorPicker, Rating y NumberField, con escenas de la barbería.
 */

const CARD = "w-full max-w-sm rounded-3xl border border-border/60 bg-surface p-5 shadow-premium";
const HISTORY_MOLD = { date: "17 dic 2026", title: "Ficha con el molde de Botón", body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad." };

/** Una marca numerada que se enciende por turnos: señala la parte de la anatomía. */
function Mark({ n, active }: { n: number; active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground transition-[transform,opacity] duration-500 ease-out-expo motion-reduce:transition-none",
        active ? "scale-110 opacity-100" : "scale-90 opacity-50",
      )}
    >
      {n}
    </span>
  );
}

/** El índice de la parte encendida, que avanza solo salvo con movimiento reducido. */
function useCycle(count: number, delay = 1600): number {
  const reduced = useReducedMotion();
  const [index, setIndex] = React.useState(0);
  React.useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % count), delay);
    return () => window.clearInterval(timer);
  }, [reduced, count, delay]);
  return reduced ? -1 : index;
}

/* ── Field ─────────────────────────────────────────────────────────────────────────────── */

function FieldAnatomy() {
  const active = useCycle(4);
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <div className="flex items-center gap-2"><Mark n={1} active={active === 0 || active === -1} /><Mark n={2} active={active === 1 || active === -1} /><span className="text-[11px] text-text-muted">etiqueta · obligatorio</span></div>
      <Field label="Celular" required description="Le llega el recordatorio de la cita.">
        <Input inputMode="tel" defaultValue="300 123 4567" />
      </Field>
      <div className="flex items-center gap-2"><Mark n={3} active={active === 2 || active === -1} /><Mark n={4} active={active === 3 || active === -1} /><span className="text-[11px] text-text-muted">control · ayuda o error</span></div>
    </div>
  );
}

function ClientFieldsScene() {
  const [phone, setPhone] = React.useState("300 12");
  const digits = phone.replace(/\D/g, "").length;
  const error = digits > 0 && digits < 10 ? `Faltan ${10 - digits} dígitos` : undefined;
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Cliente nuevo</p>
      <p className="text-xs text-text-muted">El error aparece y se va mientras escribes.</p>
      <div className="mt-4 flex flex-col gap-4">
        <Field label="Nombre" required><Input defaultValue="Julián Torres" /></Field>
        <Field label="Celular" required error={error} description="Le llega el recordatorio de la cita.">
          <Input inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
        </Field>
      </div>
    </div>
  );
}

export const fieldVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La misma envoltura alrededor de cualquier control. Toca uno.",
    items: [
      { id: "input", label: "Con Input", note: "El caso de siempre: etiqueta encima y el campo enlazado por id.", code: '<Field label="Nombre"><Input /></Field>', render: () => <Field label="Nombre" className="max-w-[260px]"><Input defaultValue="Santiago Pérez" /></Field> },
      { id: "help", label: "Con ayuda", note: "description debajo, enlazada con aria-describedby.", code: '<Field label="Correo" description="Para enviarle el recibo.">…</Field>', render: () => <Field label="Correo" description="Para enviarle el recibo." className="max-w-[260px]"><Input type="email" defaultValue="santiago@correo.com" /></Field> },
      { id: "textarea", label: "Con Textarea", note: "Notas largas: la etiqueta y la ayuda no cambian.", code: '<Field label="Notas"><Textarea /></Field>', render: () => <Field label="Notas para el barbero" className="max-w-[260px]"><Textarea rows={2} defaultValue="Degradado bajo, sin máquina en la nuca." /></Field> },
      { id: "select", label: "Con SingleSelect", note: "El id llega al botón que abre la lista.", code: '<Field label="Barbero"><SingleSelect options={barbers} /></Field>', render: () => <Field label="Barbero" className="max-w-[260px]"><SingleSelect value="mateo" options={[{ value: "mateo", label: "Mateo" }, { value: "daniela", label: "Daniela" }]} /></Field> },
    ],
  },
  anatomy: {
    lead: "Field no dibuja el control: le pone nombre, ayuda y error, y los enlaza solos.",
    render: () => <FieldAnatomy />,
    marks: [
      "La etiqueta, un <label htmlFor> con el id que Field genera.",
      "El asterisco de obligatorio: se ve, pero no se lee (aria-hidden).",
      "El control hijo: recibe id, disabled y aria-invalid sin escribirlos a mano.",
      "La ayuda o, si hay, el error en su lugar; los dos van en aria-describedby.",
    ],
  },
  states: {
    items: [
      { id: "empty", label: "Vacío", render: () => <Field label="Celular" required className="max-w-[260px]"><Input inputMode="tel" placeholder="300 123 4567" /></Field> },
      { id: "filled", label: "Con valor", render: () => <Field label="Celular" required className="max-w-[260px]"><Input inputMode="tel" defaultValue="300 123 4567" /></Field> },
      { id: "error", label: "Error", note: "El mensaje sustituye a la ayuda y el borde se pone rojo.", render: () => <Field label="Celular" required error="Faltan 4 dígitos" description="Le llega el recordatorio." className="max-w-[260px]"><Input inputMode="tel" defaultValue="300 12" /></Field> },
      { id: "disabled", label: "Deshabilitado", render: () => <Field label="Celular" disabled className="max-w-[260px]"><Input inputMode="tel" defaultValue="300 123 4567" /></Field> },
    ],
  },
  inAction: { lead: "Dar de alta a un cliente en mostrador: el error dice cuántos dígitos faltan y se va al completar.", hint: "Escribe el celular", render: () => <ClientFieldsScene /> },
  keyboard: [
    { key: "Tab", does: "entra al control; tocar la etiqueta también lo enfoca" },
  ],
  checks: [
    { id: "label", title: "Cada campo con etiqueta", detail: "label en Field, no un placeholder que desaparece al escribir.", code: '<Field label="Celular">' },
    { id: "error", title: "El error dice cómo arreglarlo", detail: "«Faltan 4 dígitos», no «Campo inválido».", code: 'error="Faltan 4 dígitos"' },
    { id: "one-child", title: "Un solo control por Field", detail: "El id y la ayuda se enlazan con el primer hijo; dos controles quedan sin nombre.", code: "<Field><Input /></Field>" },
    { id: "required", title: "Obligatorio en el control también", detail: "El asterisco se oculta al lector: pon required o di «obligatorio» en la ayuda.", code: "<Input required />" },
    { id: "contrast", title: "Ayuda legible", detail: "La ayuda en text-text-secondary mide 4,5:1 sobre la superficie.", code: "text-text-secondary" },
  ],
  history: [HISTORY_MOLD],
};

/* ── FormSection ───────────────────────────────────────────────────────────────────────── */

function ScheduleSection({ withActions }: { withActions?: boolean }) {
  return (
    <FormSection
      title="Horario de la sede"
      description="Lo que ve el cliente al reservar."
      actions={withActions ? <Button size="sm" variant="outline">Copiar de Norte</Button> : undefined}
      className="w-full max-w-md"
    >
      <div className="grid grid-cols-2 gap-4">
        <Field label="Abre"><Input defaultValue="9:00" /></Field>
        <Field label="Cierra"><Input defaultValue="19:00" /></Field>
      </div>
    </FormSection>
  );
}

function FormSectionAnatomy() {
  const active = useCycle(3);
  const on = (index: number) => active === index || active === -1;
  return (
    <div className="relative w-full max-w-md">
      <span className="absolute -left-2 top-5 z-raised"><Mark n={1} active={on(0)} /></span>
      <span className="absolute -right-2 top-5 z-raised"><Mark n={2} active={on(1)} /></span>
      <span className="absolute -left-2 bottom-8 z-raised"><Mark n={3} active={on(2)} /></span>
      <ScheduleSection withActions />
    </div>
  );
}

export const formSectionVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Una tarjeta que agrupa campos que se leen juntos. Toca uno.",
    items: [
      { id: "titled", label: "Con título", note: "Título y una frase de para qué sirve el grupo.", code: '<FormSection title="Horario de la sede" description="…">…</FormSection>', render: () => <ScheduleSection /> },
      { id: "actions", label: "Con acción", note: "Una acción del grupo entero a la derecha del título.", code: '<FormSection title="…" actions={<Button size="sm" variant="outline">Copiar de Norte</Button>}>', render: () => <ScheduleSection withActions /> },
      { id: "bare", label: "Sin cabecera", note: "Solo el cuerpo, cuando la pantalla ya dice qué es.", code: "<FormSection>…</FormSection>", render: () => <FormSection className="w-full max-w-md"><div className="flex items-center justify-between gap-3"><span className="text-sm font-medium text-text-primary">Reserva online</span><Switch defaultChecked aria-label="Reserva online" /></div></FormSection> },
    ],
  },
  anatomy: {
    lead: "Cabecera opcional y un cuerpo que separa los campos con el mismo aire.",
    render: () => <FormSectionAnatomy />,
    marks: [
      "Título y descripción: qué agrupa y para qué.",
      "Acciones del grupo: van a la derecha y afectan a todos sus campos.",
      "El cuerpo, con space-y-6 entre filas: los Field no necesitan márgenes propios.",
    ],
  },
  checks: [
    { id: "few", title: "Pocos campos por sección", detail: "Si pasa de seis o siete, pártela en dos secciones con título propio.", code: '<FormSection title="Contacto">' },
    { id: "box", title: "Nada de caja dentro de caja", detail: "Dentro van Field sueltos, no otra Card.", code: "<FormSection><Field /></FormSection>" },
    { id: "heading", title: "El título es un rótulo de verdad", detail: "Dice el dato («Horario de la sede»), no «Información».", code: 'title="Horario de la sede"' },
    { id: "actions", title: "Una acción por cabecera", detail: "Guardar va al pie del formulario, no en cada sección.", code: "actions={<Button size=\"sm\" variant=\"outline\">…</Button>}" },
  ],
  history: [HISTORY_MOLD],
};

/* ── FilterBar ─────────────────────────────────────────────────────────────────────────── */

const BARBER_OPTIONS = [
  { value: "all", label: "Todos los barberos" },
  { value: "mateo", label: "Mateo" },
  { value: "daniela", label: "Daniela" },
  { value: "camilo", label: "Camilo" },
];

function BarberFilter({ value, onChange }: { value: string; onChange?: (value: string) => void }) {
  return <SingleSelect aria-label="Barbero" value={value} onValueChange={onChange} options={BARBER_OPTIONS} className="min-h-9 w-[190px]" />;
}

const STATIC_FILTERS: ActiveFilter[] = [
  { id: "barber", label: "Barbero", value: "Mateo" },
  { id: "status", label: "Estado", value: "Sin confirmar" },
];

const APPOINTMENTS = [
  { client: "Santiago Pérez", barber: "mateo", time: "9:00" },
  { client: "Mateo Rojas", barber: "daniela", time: "9:45" },
  { client: "Andrés Gómez", barber: "mateo", time: "10:30" },
  { client: "Julián Torres", barber: "camilo", time: "11:15" },
] as const;

function FilterScene() {
  const [search, setSearch] = React.useState("");
  const [barber, setBarber] = React.useState("mateo");
  const term = search.trim().toLowerCase();
  const rows = APPOINTMENTS.filter((row) => (barber === "all" || row.barber === barber) && row.client.toLowerCase().includes(term));
  const active: ActiveFilter[] = barber === "all" ? [] : [{ id: "barber", label: "Barbero", value: BARBER_OPTIONS.find((o) => o.value === barber)?.label, onRemove: () => setBarber("all") }];
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Buscar cliente"
        filters={<BarberFilter value={barber} onChange={setBarber} />}
        activeFilters={active}
        onClearFilters={() => { setBarber("all"); setSearch(""); }}
      />
      <ul className="flex flex-col divide-y divide-border/60 px-2 text-sm">
        {rows.map((row) => <li key={row.client} className="dos-rise flex justify-between py-2"><span className="text-text-primary">{row.client}</span><span className="tabular-nums text-text-muted">{row.time}</span></li>)}
        {rows.length === 0 && <li className="py-4 text-center text-text-muted">Nada con estos filtros.</li>}
      </ul>
    </div>
  );
}

export const filterBarVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Búsqueda, filtros y lo aplicado en una sola pieza. Toca uno.",
    items: [
      { id: "card", label: "card", note: "Tarjeta propia encima de una tabla o un grid.", code: '<FilterBar searchPlaceholder="Buscar cliente" filters={…} />', render: () => <FilterBar searchPlaceholder="Buscar cliente" filters={<BarberFilter value="all" />} className="w-full max-w-xl" /> },
      { id: "inset", label: "inset", note: "Sin tarjeta, dentro de un panel que ya lo es.", code: '<FilterBar variant="inset" … />', render: () => <FilterBar variant="inset" searchPlaceholder="Buscar cliente" filters={<BarberFilter value="all" />} className="w-full max-w-xl" /> },
      { id: "active", label: "Con filtros puestos", note: "Las fichas dicen qué filtra y se quitan una a una.", code: "<FilterBar activeFilters={filters} onClearFilters={clear} />", render: () => <FilterBar searchPlaceholder="Buscar cliente" filters={<BarberFilter value="mateo" />} activeFilters={STATIC_FILTERS} onClearFilters={() => undefined} className="w-full max-w-xl" /> },
      { id: "actions", label: "Con acción", note: "Una acción de la lista al final, como exportar.", code: "<FilterBar actions={<Button variant=\"outline\">Exportar</Button>} />", render: () => <FilterBar searchPlaceholder="Buscar cliente" actions={<Button variant="outline" size="sm"><ThemaIcon name="download" />Exportar</Button>} className="w-full max-w-xl" /> },
    ],
  },
  states: {
    items: [
      { id: "clean", label: "Sin filtros", render: () => <FilterBar searchPlaceholder="Buscar cliente" filters={<BarberFilter value="all" />} className="w-full max-w-xl" /> },
      { id: "search", label: "Buscando", render: () => <FilterBar searchValue="Andrés" searchPlaceholder="Buscar cliente" filters={<BarberFilter value="all" />} className="w-full max-w-xl" /> },
      { id: "filtered", label: "Filtrado", note: "«Limpiar filtros» aparece solo cuando hay algo que limpiar.", render: () => <FilterBar searchPlaceholder="Buscar cliente" filters={<BarberFilter value="mateo" />} activeFilters={STATIC_FILTERS} onClearFilters={() => undefined} className="w-full max-w-xl" /> },
    ],
  },
  inAction: { lead: "Encontrar las citas de un barbero: la ficha del filtro se quita y la lista vuelve completa.", hint: "Busca o cambia de barbero", render: () => <FilterScene /> },
  keyboard: [
    { key: "Tab", does: "recorre búsqueda, filtros, fichas y «Limpiar filtros» en ese orden" },
    { key: "Enter / Espacio", does: "en la ×  de una ficha, quita ese filtro" },
  ],
  checks: [
    { id: "chips", title: "Lo aplicado, a la vista", detail: "Cada filtro puesto sale como ficha con su valor; no hay que abrir el menú para saberlo.", code: "activeFilters={[{ id, label, value, onRemove }]}" },
    { id: "remove", title: "Quitar con nombre", detail: "La × de cada ficha dice qué filtro quita.", code: 'aria-label="Remover filtro Barbero"' },
    { id: "label", title: "Cada filtro suelto, con nombre", detail: "Sin Field alrededor, el SingleSelect lleva aria-label.", code: 'aria-label="Barbero"' },
    { id: "inset", title: "inset dentro de una tarjeta", detail: "Si el panel ya es tarjeta, la barra va sin la suya.", code: 'variant="inset"' },
    { id: "empty", title: "Vacío que explica", detail: "Con filtros que no dejan nada, la lista dice por qué y cómo volver.", code: "Nada con estos filtros." },
  ],
  history: [HISTORY_MOLD],
};

/* ── ColorPicker ───────────────────────────────────────────────────────────────────────── */

const LOGO_SWATCHES = [
  { color: "#C8102E", label: "Rojo del logo" },
  { color: "#0B3D91", label: "Azul del logo" },
];

function Picker({ initial, swatches }: { initial: string; swatches?: typeof LOGO_SWATCHES }) {
  const [color, setColor] = React.useState(initial);
  return <div className="w-full max-w-[260px]"><ColorPicker value={color} onChange={setColor} label="Color primario" swatches={swatches} swatchesLabel="Colores de tu logo" /></div>;
}

function BrandScene() {
  const [color, setColor] = React.useState("#0B3D91");
  return (
    <div className={cn(CARD, "flex flex-col gap-4")}>
      <p className="text-sm font-semibold text-text-primary">Color de la reserva online</p>
      <ColorPicker value={color} onChange={setColor} label="Color de la reserva" swatches={LOGO_SWATCHES} swatchesLabel="Colores de tu logo" />
      <div className="flex items-center gap-3 border-t border-border/60 pt-3">
        <span className="rounded-full px-3 py-1.5 text-xs font-semibold text-text-inverse" style={{ backgroundColor: color }}>Reservar</span>
        <span className="font-mono text-xs text-text-muted">{color}</span>
      </div>
    </div>
  );
}

export const colorPickerVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El espectro siempre; las muestras cuando hay de dónde sacarlas. Toca uno.",
    items: [
      { id: "swatches", label: "Con muestras", note: "Los colores del logo arriba: un toque y listo.", code: '<ColorPicker value={color} onChange={setColor} swatches={logo} swatchesLabel="Colores de tu logo" />', render: () => <Picker initial="#C8102E" swatches={LOGO_SWATCHES} /> },
      { id: "plain", label: "Solo espectro", note: "Sin logo todavía: área, matiz y HEX.", code: '<ColorPicker value={color} onChange={setColor} label="Color primario" />', render: () => <Picker initial="#0B3D91" /> },
    ],
  },
  anatomy: {
    lead: "Tres formas de llegar al mismo HEX, siempre sincronizadas.",
    render: () => <Picker initial="#C8102E" swatches={LOGO_SWATCHES} />,
    marks: [
      "Las muestras sugeridas, un grupo con su título (swatchesLabel).",
      "El área de saturación y brillo: un slider de dos ejes.",
      "La barra de matiz: el tono, de 0 a 360.",
      "El HEX escrito: se aplica con Enter o al salir del campo.",
    ],
  },
  states: {
    items: [
      { id: "logo", label: "Color del logo", render: () => <Picker initial="#C8102E" swatches={LOGO_SWATCHES} /> },
      { id: "custom", label: "Color propio", note: "Ninguna muestra marcada: el color salió del espectro.", render: () => <Picker initial="#2F855A" swatches={LOGO_SWATCHES} /> },
    ],
  },
  inAction: { lead: "Elegir el color de la reserva online: el botón de muestra cambia mientras arrastras.", hint: "Arrastra o toca una muestra", render: () => <BrandScene /> },
  keyboard: [
    { key: "← → ↑ ↓", does: "en el área, mueven saturación y brillo de a 1" },
    { key: "← → ↑ ↓", does: "en la barra de matiz, giran el tono de a 1 grado" },
    { key: "Shift + flechas", does: "saltos de 10" },
    { key: "Enter", does: "en el campo HEX, aplica lo escrito" },
  ],
  checks: [
    { id: "label", title: "Nombre que dice qué colorea", detail: "El label se repite en el área, el matiz y el HEX.", code: 'label="Color primario"' },
    { id: "swatch-names", title: "Muestras con nombre", detail: "«Rojo del logo» se entiende; «#C8102E» no.", code: '{ color: "#C8102E", label: "Rojo del logo" }' },
    { id: "hex", title: "Entra y sale HEX de 6 cifras", detail: "Guarda lo que llega en onChange, ya en mayúsculas.", code: 'value="#C8102E"' },
    { id: "contrast", title: "Avisa del contraste del resultado", detail: "Un color muy claro deja ilegible el texto blanco: compruébalo donde se usa.", code: "text-text-inverse" },
  ],
  history: [HISTORY_MOLD],
};

/* ── Rating ────────────────────────────────────────────────────────────────────────────── */

function VisitScene() {
  const [score, setScore] = React.useState(0);
  const notes = ["", "Lo llamamos para saber qué pasó.", "Lo llamamos para saber qué pasó.", "Gracias: lo tendremos en cuenta.", "¡Gracias! Se lo contamos a Mateo.", "¡Gracias! Se lo contamos a Mateo."];
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">¿Cómo te fue con Mateo?</p>
      <p className="text-xs text-text-muted">Corte + barba · ayer, 10:30</p>
      <div className="mt-4"><Rating value={score} onValueChange={setScore} size="lg" label="Calificación de la visita" /></div>
      <p key={score} className="dos-rise mt-3 min-h-5 text-sm text-text-secondary">{score === 0 ? "Toca una estrella." : notes[Math.ceil(score)]}</p>
    </div>
  );
}

export const ratingVisual: DocVisual = {
  variants: {
    lead: "Para calificar o para enseñar una calificación. Toca uno.",
    items: [
      { id: "input", label: "Para calificar", note: "Un grupo de radios: se elige con toque o flechas.", code: '<Rating defaultValue={4} label="Calificación" />', render: () => <Rating defaultValue={4} label="Calificación de la visita" /> },
      { id: "half", label: "Medias", note: "allowHalf: pasos de 0,5.", code: "<Rating defaultValue={3.5} allowHalf />", render: () => <Rating defaultValue={3.5} allowHalf label="Calificación" /> },
      { id: "readonly", label: "Solo lectura", note: "El promedio de un barbero, con el número al lado.", code: "<Rating value={4.6} readOnly allowHalf showValue />", render: () => <Rating value={4.6} readOnly allowHalf showValue label="Promedio de Daniela" /> },
      { id: "primary", label: "tone primary", note: "En el color del tema en vez del ámbar.", code: '<Rating tone="primary" defaultValue={4} />', render: () => <Rating tone="primary" defaultValue={4} label="Calificación" /> },
    ],
  },
  sizes: {
    items: [
      { id: "sm", label: "sm", note: "En tablas y fichas", render: () => <Rating value={4} readOnly size="sm" label="Calificación" /> },
      { id: "default", label: "default", note: "Formularios", render: () => <Rating value={4} readOnly label="Calificación" /> },
      { id: "lg", label: "lg", note: "Encuesta tras la visita", render: () => <Rating value={4} readOnly size="lg" label="Calificación" /> },
    ],
  },
  states: {
    items: [
      { id: "empty", label: "Sin calificar", render: () => <Rating defaultValue={0} label="Calificación" /> },
      { id: "picked", label: "Calificado", render: () => <Rating defaultValue={4} label="Calificación" /> },
      { id: "readonly", label: "Solo lectura", note: "role=img con «4,6 de 5»: no se enfoca.", render: () => <Rating value={4.6} readOnly allowHalf showValue label="Promedio" /> },
      { id: "disabled", label: "Deshabilitado", render: () => <Rating defaultValue={3} disabled label="Calificación" /> },
    ],
  },
  inAction: { lead: "La encuesta después de la visita: la respuesta cambia con la calificación.", hint: "Toca una estrella", render: () => <VisitScene /> },
  keyboard: [
    { key: "→ / ↑", does: "sube un paso (media estrella con allowHalf)" },
    { key: "← / ↓", does: "baja un paso" },
    { key: "Home", does: "lleva al mínimo" },
    { key: "End", does: "lleva al máximo" },
  ],
  checks: [
    { id: "label", title: "El grupo dice qué se califica", detail: "label nombra el radiogroup: «Calificación de la visita».", code: 'label="Calificación de la visita"' },
    { id: "value", title: "El promedio con número", detail: "En solo lectura, showValue: las estrellas solas no dicen 4,6.", code: "readOnly showValue" },
    { id: "readonly", title: "Mostrar no es pedir", detail: "Un promedio va readOnly; si no, parece que se puede tocar.", code: "readOnly" },
    { id: "color", title: "No solo el color", detail: "Las llenas y las vacías se distinguen por forma, no solo por tono.", code: 'tone="warning"' },
  ],
  history: [HISTORY_MOLD],
};

/* ── NumberField ───────────────────────────────────────────────────────────────────────── */

function PriceScene() {
  const [minutes, setMinutes] = React.useState<number | null>(45);
  const [price, setPrice] = React.useState<number | null>(45000);
  const perMinute = minutes && price ? Math.round(price / minutes) : null;
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Corte + barba</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Field label="Duración"><NumberField value={minutes} onValueChange={setMinutes} min={15} max={180} step={15} suffix="min" /></Field>
        <Field label="Precio"><NumberField value={price} onValueChange={setPrice} min={0} step={1000} prefix="$" /></Field>
      </div>
      <p key={perMinute ?? 0} className="dos-rise mt-3 text-sm text-text-secondary">
        {perMinute ? <>Sale a <span className="font-semibold tabular-nums text-text-primary">${perMinute.toLocaleString("es-CO")}</span> el minuto.</> : "Completa los dos campos."}
      </p>
    </div>
  );
}

export const numberFieldVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Dónde van los botones de sumar y restar. Toca uno.",
    items: [
      { id: "inline", label: "inline", note: "Botones pegados a la derecha: el de siempre.", code: '<NumberField defaultValue={45} step={15} suffix="min" />', render: () => <Field label="Duración" className="max-w-[200px]"><NumberField defaultValue={45} min={15} step={15} suffix="min" /></Field> },
      { id: "sides", label: "sides", note: "− a la izquierda, + a la derecha: cantidades cortas.", code: '<NumberField stepper="sides" defaultValue={2} />', render: () => <Field label="Sillas abiertas" className="max-w-[200px]"><NumberField stepper="sides" defaultValue={3} min={1} max={6} /></Field> },
      { id: "none", label: "none", note: "Sin botones: precios que se escriben.", code: '<NumberField stepper="none" prefix="$" />', render: () => <Field label="Precio" className="max-w-[200px]"><NumberField stepper="none" defaultValue={45000} prefix="$" step={1000} /></Field> },
      { id: "percent", label: "Con decimales", note: "precision fija los decimales; el sufijo la unidad.", code: '<NumberField step={0.5} precision={1} suffix="%" />', render: () => <Field label="Comisión" className="max-w-[200px]"><NumberField defaultValue={12.5} step={0.5} precision={1} min={0} max={100} suffix="%" /></Field> },
    ],
  },
  anatomy: {
    lead: "Un número con su unidad y sus pasos, sin que la unidad entre en el valor.",
    render: () => <div className="w-full max-w-[220px]"><NumberField defaultValue={45000} prefix="$" step={1000} aria-label="Precio" /></div>,
    marks: [
      "El prefijo, fuera del valor y oculto al lector.",
      "El número: role=spinbutton con su mínimo, máximo y valor actual.",
      "Los botones − y +: fuera del orden de Tab, porque las flechas ya hacen lo mismo.",
    ],
  },
  sizes: {
    items: [
      { id: "sm", label: "sm", note: "Tablas y filtros", render: () => <NumberField size="sm" defaultValue={45} suffix="min" aria-label="Duración" className="w-[150px]" /> },
      { id: "default", label: "default", note: "Formularios", render: () => <NumberField defaultValue={45} suffix="min" aria-label="Duración" className="w-[150px]" /> },
    ],
  },
  states: {
    items: [
      { id: "empty", label: "Vacío", render: () => <Field label="Precio" className="max-w-[200px]"><NumberField prefix="$" placeholder="0" /></Field> },
      { id: "filled", label: "Con valor", render: () => <Field label="Precio" className="max-w-[200px]"><NumberField defaultValue={45000} prefix="$" /></Field> },
      { id: "limit", label: "En el tope", note: "En el máximo, el + se apaga solo.", render: () => <Field label="Sillas abiertas" className="max-w-[200px]"><NumberField stepper="sides" defaultValue={6} min={1} max={6} /></Field> },
      { id: "error", label: "Error", render: () => <Field label="Precio" error="El precio no puede ser 0" className="max-w-[200px]"><NumberField defaultValue={0} prefix="$" /></Field> },
      { id: "disabled", label: "Deshabilitado", render: () => <Field label="Precio" disabled className="max-w-[200px]"><NumberField defaultValue={45000} prefix="$" /></Field> },
    ],
  },
  inAction: { lead: "Ponerle duración y precio a un servicio: el precio por minuto se recalcula al vuelo.", hint: "Cambia la duración con las flechas", render: () => <PriceScene /> },
  keyboard: [
    { key: "↑ / ↓", does: "suma o resta un step" },
    { key: "PageUp / PageDown", does: "salta varios steps de una vez" },
    { key: "Tab", does: "entra al número; los botones − y + no entran en el orden" },
  ],
  checks: [
    { id: "unit", title: "La unidad fuera del valor", detail: "$ en prefix, «min» en suffix: el valor es solo el número.", code: 'prefix="$" suffix="min"' },
    { id: "limits", title: "Límites reales", detail: "min y max de verdad: una duración no baja de 15 minutos.", code: "min={15} max={180}" },
    { id: "null", title: "Vacío es null", detail: "onValueChange da null al borrar; no lo confundas con 0.", code: "onValueChange={(v) => setPrice(v)}" },
    { id: "label", title: "Con etiqueta", detail: "Dentro de Field o con aria-label: el lector dice qué número es.", code: '<Field label="Precio">' },
    { id: "step", title: "El paso que se usa", detail: "Precios de a 1.000, duraciones de a 15: el step evita escribir.", code: "step={1000}" },
  ],
  history: [HISTORY_MOLD],
};
