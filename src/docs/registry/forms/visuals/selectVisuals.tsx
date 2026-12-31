import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Field, InputOtp, MultiSelect, PhoneInput, SearchableSelect } from "@/components/forms";
import { SingleSelect, type SingleSelectOption } from "@/components/forms/SingleSelect";
import { SegmentedControl } from "@/components/selection";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Command, CommandGroup, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";

/**
 * Los bloques visuales de los selectores y entradas especiales: SingleSelect, SearchableSelect,
 * MultiSelect, PhoneInput e InputOtp. La lista que se abre va en un portal, así que en Tipos y
 * Estados se ve el disparador; la anatomía pinta la lista quieta, en línea.
 */

const CARD = "w-full max-w-sm rounded-3xl border border-border/60 bg-surface p-5 shadow-premium";
const W = "w-full max-w-[260px]";
const HISTORY_MOLD = { date: "17 dic 2026", title: "Ficha con el molde de Botón", body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad." };

const BARBERS: SingleSelectOption[] = [
  { value: "mateo", label: "Mateo", description: "Sede Centro", meta: 6 },
  { value: "daniela", label: "Daniela", description: "Sede Norte", meta: 4 },
  { value: "camilo", label: "Camilo", description: "Sede Centro", meta: 5 },
];

const SERVICES = [
  { value: "corte", label: "Corte clásico", description: "30 min · $35.000" },
  { value: "barba", label: "Perfilado de barba", description: "20 min · $20.000" },
  { value: "combo", label: "Corte + barba", description: "45 min · $45.000" },
  { value: "nino", label: "Corte de niño", description: "25 min · $25.000" },
];

function initials(name: string): string {
  return name.split(" ").map((part) => part[0]).slice(0, 2).join("");
}

function Face({ name }: { name: string }) {
  return <Avatar size="sm"><AvatarFallback className="text-[10px] font-semibold">{initials(name)}</AvatarFallback></Avatar>;
}

const CLIENTS = [
  { value: "santiago", label: "Santiago Pérez", description: "300 123 4567", keywords: "santiago@correo.com" },
  { value: "mateo-r", label: "Mateo Rojas", description: "311 222 3344", keywords: "mateo.rojas@correo.com" },
  { value: "andres", label: "Andrés Gómez", description: "320 555 1020", keywords: "andres@correo.com" },
  { value: "julian", label: "Julián Torres", description: "315 900 8080", keywords: "julian@correo.com" },
].map((client) => ({ ...client, leading: <Face name={client.label} /> }));

/** La lista que abre un selector, pintada quieta y en línea: la misma Command, sin popover. */
/** Qué número de la anatomía lleva cada trozo del selector (`data-anatomy-part`). */
interface SelectAnatomyParts {
  trigger?: string;
  search?: string;
  option?: string;
  check?: string;
}

const SELECT_PARTS: SelectAnatomyParts = { trigger: "1", search: "2", option: "3", check: "4" };

function StaticList({ items, selected, multi, parts = SELECT_PARTS }: { items: { value: string; label: string; description?: string }[]; selected: readonly string[]; multi?: boolean; parts?: SelectAnatomyParts }) {
  return (
    <Command className="w-full rounded-2xl border border-border/60 bg-surface shadow-drawer" shouldFilter={false} aria-label="Lista de opciones">
      <div data-anatomy-part={parts.search} className="border-b border-border/60 px-3 py-2 text-sm text-text-muted">Buscar…</div>
      <CommandList className="px-2 py-2">
        <CommandGroup>
          {items.map((item) => {
            const isOn = selected.includes(item.value);
            return (
              <CommandItem key={item.value} value={item.value} data-anatomy-part={parts.option} className="flex items-center gap-3 rounded-xl px-3 py-2 [&>svg:last-child]:hidden">
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[13px] font-bold leading-tight">{item.label}</span>
                  {item.description && <span className="text-[11px] font-medium leading-tight text-text-muted">{item.description}</span>}
                </span>
                <span data-anatomy-part={isOn ? parts.check : undefined} className={cn("flex size-5 shrink-0 items-center justify-center", multi ? "rounded-md border border-border" : "rounded-full", isOn && "bg-primary/10")}>
                  {isOn && <ThemaIcon name="check" className="size-3 text-primary" />}
                </span>
              </CommandItem>
            );
          })}
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

function SelectAnatomy({ trigger, items, selected, multi, parts = SELECT_PARTS }: { trigger: React.ReactNode; items: { value: string; label: string; description?: string }[]; selected: readonly string[]; multi?: boolean; parts?: SelectAnatomyParts }) {
  return (
    <div className="flex w-full max-w-[280px] flex-col gap-2">
      <div data-anatomy-part={parts.trigger}>{trigger}</div>
      <StaticList items={items} selected={selected} multi={multi} parts={parts} />
    </div>
  );
}

const SELECT_KEYS = [
  { key: "Enter / Espacio", does: "en el botón, abre la lista con el buscador enfocado" },
  { key: "↑ / ↓", does: "recorren las opciones que deja el buscador" },
  { key: "Enter", does: "elige la opción marcada y cierra" },
  { key: "Escape", does: "cierra sin cambiar y devuelve el foco al botón" },
];

/* ── SingleSelect ──────────────────────────────────────────────────────────────────────── */

function Single({ value, ...rest }: Partial<React.ComponentProps<typeof SingleSelect>> & { value?: string }) {
  const [current, setCurrent] = React.useState(value);
  return <SingleSelect options={BARBERS} value={current} onValueChange={setCurrent} placeholder="Elige un barbero" searchPlaceholder="Buscar barbero" {...rest} />;
}

function AssignScene() {
  const [barber, setBarber] = React.useState("daniela");
  const chosen = BARBERS.find((b) => b.value === barber);
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Cita de Santiago Pérez</p>
      <p className="text-xs text-text-muted">Hoy · 15:30 · Corte + barba</p>
      <Field label="Barbero" className="mt-4"><SingleSelect options={BARBERS} value={barber} onValueChange={setBarber} searchPlaceholder="Buscar barbero" /></Field>
      <p key={barber} className="dos-rise mt-3 flex items-center gap-2 text-sm text-text-secondary">
        <ThemaIcon name="calendar" className="size-4 text-text-muted" />
        {chosen?.label} lleva {chosen?.meta} citas hoy en {chosen?.description}.
      </p>
    </div>
  );
}

const BRANCH_OPTIONS = [{ value: "centro", label: "Sede Centro" }, { value: "norte", label: "Sede Norte" }];

/** Dos sedes: la que se ve en un SegmentedControl, sin abrir nada. */
function BranchSegmented() {
  const [branch, setBranch] = React.useState<string | undefined>("centro");
  return <SegmentedControl options={BRANCH_OPTIONS} value={branch} onChange={setBranch} ariaLabel="Sede" />;
}

export const singleSelectVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Una sola opción de una lista corta o media, con buscador dentro. Toca uno.",
    items: [
      { id: "field", label: "En un Field", note: "La etiqueta llega al botón por id.", code: '<Field label="Barbero"><SingleSelect options={barbers} value={v} onValueChange={setV} /></Field>', render: () => <Field label="Barbero" className={W}><Single value="mateo" /></Field> },
      { id: "meta", label: "Con dato al lado", note: "meta: cuántas citas lleva cada uno, también en el botón.", code: '{ value: "mateo", label: "Mateo", meta: 6 }', render: () => <div className={W}><Single value="daniela" aria-label="Barbero" /></div> },
      { id: "loose", label: "Suelto en una barra", note: "Sin Field: aria-label dice qué se elige.", code: '<SingleSelect aria-label="Sede" … />', render: () => <div className={W}><SingleSelect aria-label="Sede" value="centro" options={[{ value: "centro", label: "Sede Centro" }, { value: "norte", label: "Sede Norte" }]} /></div> },
    ],
  },
  anatomy: {
    lead: "Un botón con la elegida y, al abrir, una lista con buscador.",
    render: () => <SelectAnatomy trigger={<Single value="mateo" aria-label="Barbero" />} items={BARBERS.map((b) => ({ value: b.value, label: b.label, description: b.description }))} selected={["mateo"]} />,
    marks: [
      "El botón (role=combobox) con la opción elegida o el placeholder.",
      "El buscador de la lista: filtra por nombre y descripción.",
      "Cada opción, con su descripción debajo.",
      "La marca de la elegida, a la derecha, en un hueco que siempre está reservado.",
    ],
  },
  states: {
    items: [
      { id: "empty", label: "Sin elegir", render: () => <Field label="Barbero" className={W}><Single /></Field> },
      { id: "picked", label: "Elegido", render: () => <Field label="Barbero" className={W}><Single value="camilo" /></Field> },
      { id: "error", label: "Error", render: () => <Field label="Barbero" error="Elige quién atiende la cita" className={W}><Single /></Field> },
      { id: "disabled", label: "Deshabilitado", render: () => <Field label="Barbero" disabled className={W}><Single value="mateo" /></Field> },
    ],
  },
  inAction: { lead: "Cambiar de barbero una cita: la línea de abajo cuenta cuánto lleva el elegido.", hint: "Abre la lista y elige otro", render: () => <AssignScene /> },
  keyboard: SELECT_KEYS,
  checks: [
    { id: "name", title: "Con nombre", detail: "Dentro de Field o con aria-label: el combobox no puede quedar mudo.", code: 'aria-label="Barbero"' },
    { id: "placeholder", title: "Placeholder que invita", detail: "«Elige un barbero», no «Seleccionar».", code: 'placeholder="Elige un barbero"' },
    { id: "empty", title: "Vacío con salida", detail: "emptyMessage dice que no hay y qué probar.", code: 'emptyMessage="Nadie con ese nombre."' },
    { id: "size", title: "Lista de tamaño medio", detail: "Con dos o tres opciones, un SegmentedControl; con cientos, SearchableSelect.", code: "<SegmentedControl />" },
  ],
  rules: [
    {
      title: "Con etiqueta y un placeholder que invita",
      bad: { note: "«Seleccionar» a secas: no dice qué se elige.", render: () => <div className={W}><Single placeholder="Seleccionar" aria-label="Barbero" /></div> },
      good: { note: "La etiqueta nombra el dato y el placeholder invita a elegir.", render: () => <Field label="Barbero" className={W}><Single /></Field> },
    },
    {
      title: "Con dos opciones, a la vista",
      bad: { note: "Hay que abrir una lista para ver que solo hay dos sucursales.", render: () => <div className={W}><SingleSelect aria-label="Sucursal" value="centro" options={BRANCH_OPTIONS} /></div> },
      good: { note: "Un SegmentedControl enseña las dos y se cambia de un toque.", render: () => <BranchSegmented /> },
    },
    {
      title: "El error dice qué falta",
      bad: { note: "«Requerido» obliga a adivinar qué hacer.", render: () => <Field label="Barbero" error="Requerido" className={W}><Single /></Field> },
      good: { note: "En palabras de la barbería: qué falta y para qué.", render: () => <Field label="Barbero" error="Elige quién atiende la cita" className={W}><Single /></Field> },
    },
  ],
  history: [{ date: "24 dic 2026", title: "Se traduce con la app", body: "Los textos que trae de fábrica salen de `useT`: en inglés ya no aparecen en español. Si pasas los tuyos, ganan igual que antes." }, HISTORY_MOLD],
};

/* ── SearchableSelect ──────────────────────────────────────────────────────────────────── */

function Searchable({ value, ...rest }: Partial<React.ComponentProps<typeof SearchableSelect>> & { value?: string }) {
  const [current, setCurrent] = React.useState(value);
  return <SearchableSelect options={CLIENTS} value={current} onValueChange={setCurrent} placeholder="Busca un cliente" searchPlaceholder="Nombre, celular o correo" emptyMessage="Nadie con ese dato." {...rest} />;
}

/** Dos clientes con el mismo nombre en la lista: con o sin el dato que los separa. */
const TWIN_CLIENTS = [
  { value: "andres-1", label: "Andrés Gómez", description: "320 555 1020 · viene con Mateo" },
  { value: "andres-2", label: "Andrés Gómez", description: "310 444 7788 · viene con Camilo" },
  { value: "santiago", label: "Santiago Pérez", description: "300 123 4567" },
];

/** Lo que la caja sabe de cada cliente al cobrar: visitas y lo que tiene a su favor. */
const CHECKOUT_FACTS: Record<string, { visits: number; credit?: string; last: string }> = {
  santiago: { visits: 14, credit: "$20.000 de saldo", last: "hace 3 semanas con Mateo" },
  "mateo-r": { visits: 6, last: "hace un mes con Daniela" },
  andres: { visits: 22, credit: "1 corte de su paquete", last: "hace 12 días con Camilo" },
  julian: { visits: 2, last: "hace 2 meses con Camilo" },
};

/** Cobrar en caja: se busca al cliente por nombre o celular y la caja cuenta lo que tiene a su favor. */
function CheckoutScene() {
  const [client, setClient] = React.useState<string | undefined>(undefined);
  const facts = client ? CHECKOUT_FACTS[client] : undefined;
  const name = CLIENTS.find((option) => option.value === client)?.label;
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Cobro · Corte + barba</p>
      <p className="text-xs text-text-muted">Sucursal Centro · con Mateo · $45.000</p>
      <Field label="Cliente" description="Escribe el nombre o los últimos dígitos del celular." className="mt-4">
        <SearchableSelect options={CLIENTS} value={client} onValueChange={setClient} placeholder="Busca un cliente" searchPlaceholder="Nombre, celular o correo" emptyMessage="Nadie con ese dato." />
      </Field>
      <div key={client ?? "none"} className="dos-rise mt-3 flex min-h-10 flex-col gap-1 text-sm text-text-secondary">
        {facts ? (
          <>
            <span className="flex items-center gap-2"><ThemaIcon name="appointment" className="size-4 text-text-muted" />{name} · {facts.visits} visitas, la última {facts.last}.</span>
            {facts.credit && <span className="flex items-center gap-2 font-medium text-text-primary"><ThemaIcon name="wallet" className="size-4 text-text-muted" />Tiene a su favor {facts.credit}.</span>}
          </>
        ) : (
          <span className="text-text-muted">Prueba con «1020»: encuentra a Andrés por su celular.</span>
        )}
      </div>
    </div>
  );
}

export const searchableSelectVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Para listas largas: se encuentra escribiendo, también por datos que no se ven. Toca uno.",
    items: [
      { id: "people", label: "Personas", note: "Avatar a la izquierda; el celular y el correo encuentran sin verse.", code: '{ value, label: "Santiago Pérez", leading: <Avatar />, keywords: "santiago@correo.com" }', render: () => <Field label="Cliente" className={W}><Searchable value="santiago" /></Field> },
      { id: "services", label: "Catálogo", note: "Descripción con duración y precio.", code: '<SearchableSelect options={services} placeholder="Elige el servicio" />', render: () => <Field label="Servicio" className={W}><SearchableSelect options={SERVICES} value="combo" placeholder="Elige el servicio" searchPlaceholder="Buscar servicio" /></Field> },
    ],
  },
  anatomy: {
    lead: "El botón enseña la opción con su avatar; la lista busca en todo lo que sabe de ella.",
    render: () => <SelectAnatomy trigger={<Searchable value="andres" />} items={CLIENTS} selected={["andres"]} />,
    marks: [
      "El botón con el avatar y el nombre de la elegida.",
      "El buscador: filtra por nombre, descripción y keywords.",
      "Las opciones con su dato de contacto debajo.",
      "La marca de la elegida.",
    ],
  },
  states: {
    items: [
      { id: "empty", label: "Sin elegir", render: () => <Field label="Cliente" className={W}><Searchable /></Field> },
      { id: "picked", label: "Elegido", render: () => <Field label="Cliente" className={W}><Searchable value="julian" /></Field> },
      { id: "disabled", label: "Deshabilitado", render: () => <Field label="Cliente" className={W}><Searchable value="julian" disabled /></Field> },
    ],
  },
  inAction: { lead: "Cobrar en caja: se busca al cliente por el celular y, al elegirlo, la caja dice lo que tiene a su favor.", hint: "Busca «1020» o un nombre", render: () => <CheckoutScene /> },
  keyboard: SELECT_KEYS,
  checks: [
    { id: "keywords", title: "Encuentra por lo que la gente escribe", detail: "Celular y correo en keywords: en mostrador se busca por número.", code: 'keywords: "300 123 4567 santiago@correo.com"' },
    { id: "leading", title: "Avatar decorativo", detail: "El nombre va en label; el avatar no lo sustituye.", code: "leading={<Avatar />}" },
    { id: "empty", title: "Vacío que dice qué buscó", detail: "emptyMessage en palabras del producto.", code: 'emptyMessage="Nadie con ese dato."' },
    { id: "label", title: "Con etiqueta", detail: "Dentro de Field: el lector dice «Cliente, combobox».", code: '<Field label="Cliente">' },
  ],
  rules: [
    {
      title: "Cada opción se distingue",
      bad: { note: "Dos «Andrés Gómez» iguales: se agenda al que no era.", render: () => <div className="w-[260px]"><StaticList items={TWIN_CLIENTS.map(({ value, label }) => ({ value, label }))} selected={["andres-1"]} /></div> },
      good: { note: "El celular y su barbero debajo separan a los dos Andrés.", render: () => <div className="w-[260px]"><StaticList items={TWIN_CLIENTS} selected={["andres-1"]} /></div> },
    },
    {
      title: "Con etiqueta",
      bad: { note: "Suelto en el formulario: no se sabe si busca cliente o barbero.", render: () => <div className={W}><Searchable aria-label="Cliente" placeholder="Buscar…" /></div> },
      good: { note: "Field dice «Cliente» y el placeholder, por qué se puede buscar.", render: () => <Field label="Cliente" className={W}><Searchable placeholder="Nombre o celular" /></Field> },
    },
  ],
  history: [{ date: "30 dic 2026", title: "Crea lo que no está", body: "Con `onCreate` se elige entre los que ya hay o se crea el nuevo al escribirlo, sin salir del campo." }, { date: "24 dic 2026", title: "Se traduce con la app", body: "Los textos que trae de fábrica salen de `useT`: en inglés ya no aparecen en español. Si pasas los tuyos, ganan igual que antes." }, { date: "24 dic 2026", title: "Nombre propio", body: "Admite `id` y `aria-label`; sin ellos se anuncia con su `placeholder`." }, HISTORY_MOLD],
};

/* ── MultiSelect ───────────────────────────────────────────────────────────────────────── */

function Multi({ value, ...rest }: Partial<React.ComponentProps<typeof MultiSelect>> & { value?: string[] }) {
  const [current, setCurrent] = React.useState<string[]>(value ?? []);
  return <MultiSelect options={SERVICES} value={current} onValueChange={setCurrent} placeholder="Elige servicios" searchPlaceholder="Buscar servicio" {...rest} />;
}

function TagsField() {
  const [tags, setTags] = React.useState<string[]>(["puntual"]);
  const [options, setOptions] = React.useState([{ value: "puntual", label: "Puntual" }, { value: "barba", label: "Siempre pide barba" }]);
  return (
    <MultiSelect
      ariaLabel="Etiquetas del cliente"
      options={options}
      value={tags}
      onValueChange={setTags}
      placeholder="Sin etiquetas"
      searchPlaceholder="Buscar o crear etiqueta"
      onCreate={(text) => {
        const value = text.trim().toLowerCase();
        if (!value) return null;
        setOptions((prev) => (prev.some((option) => option.value === value) ? prev : [...prev, { value, label: text.trim() }]));
        return value;
      }}
    />
  );
}

function ComboScene() {
  const [picked, setPicked] = React.useState<string[]>(["corte", "barba"]);
  const minutes = SERVICES.filter((s) => picked.includes(s.value)).reduce((sum, s) => sum + Number(s.description.split(" ")[0]), 0);
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Servicios de la cita</p>
      <p className="text-xs text-text-muted">Mateo Rojas · con Camilo</p>
      <Field label="Servicios" className="mt-4"><MultiSelect options={SERVICES} value={picked} onValueChange={setPicked} searchPlaceholder="Buscar servicio" /></Field>
      <p key={minutes} className="dos-rise mt-3 flex items-center gap-2 text-sm text-text-secondary">
        <ThemaIcon name="clock" className="size-4 text-text-muted" />
        {minutes === 0 ? "Sin servicios no hay cita." : <>La cita dura <span className="font-semibold tabular-nums text-text-primary">{minutes} min</span>.</>}
      </p>
    </div>
  );
}

const CLIENT_TAGS = [{ value: "puntual", label: "Puntual" }, { value: "barba", label: "Siempre pide barba" }, { value: "nino", label: "Viene con su hijo" }];

/** Las etiquetas de Julián Torres: con o sin un nombre que diga qué son. */
function ClientTags({ labeled }: { labeled: boolean }) {
  const [tags, setTags] = React.useState<string[]>(["puntual", "barba"]);
  const select = <MultiSelect ariaLabel="Etiquetas del cliente" options={CLIENT_TAGS} value={tags} onValueChange={setTags} searchPlaceholder="Buscar etiqueta" />;
  return labeled ? <Field label="Etiquetas de Julián Torres" className={W}>{select}</Field> : <div className={W}>{select}</div>;
}

const TWO_NOTICES = [{ value: "reminder", label: "Recordatorio 24 h antes" }, { value: "review", label: "Pedir reseña al día siguiente" }];

function NoticesMulti() {
  const [value, setValue] = React.useState<string[]>(["reminder"]);
  return <Field label="Avisos al cliente" className={W}><MultiSelect options={TWO_NOTICES} value={value} onValueChange={setValue} searchPlaceholder="Buscar aviso" /></Field>;
}

/** Las mismas dos opciones como casillas: se ven las dos, la marcada y la que no. */
function NoticesChecks() {
  const [value, setValue] = React.useState<string[]>(["reminder"]);
  const idBase = React.useId();
  const toggle = (option: string, on: boolean) => setValue((prev) => (on ? [...prev, option] : prev.filter((item) => item !== option)));
  return (
    <fieldset className={cn(W, "flex flex-col gap-2")}>
      <legend className="mb-1 text-sm font-medium text-text-primary">Avisos al cliente</legend>
      {TWO_NOTICES.map((option) => (
        <div key={option.value} className="flex items-center gap-2">
          <Checkbox id={`${idBase}-${option.value}`} checked={value.includes(option.value)} onCheckedChange={(on) => toggle(option.value, on === true)} />
          <Label htmlFor={`${idBase}-${option.value}`} className="text-sm text-text-secondary">{option.label}</Label>
        </div>
      ))}
    </fieldset>
  );
}

export const multiSelectVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Varias opciones de una lista; las elegidas quedan como fichas. Toca uno.",
    items: [
      { id: "list", label: "De una lista", note: "Cada ficha se quita con su ×.", code: "<MultiSelect options={services} value={v} onValueChange={setV} />", render: () => <Field label="Servicios" className={W}><Multi value={["corte", "barba"]} /></Field> },
      { id: "create", label: "Que crea", note: "onCreate: lo escrito que no está se agrega con Enter.", code: "<MultiSelect onCreate={(text) => slug(text)} />", render: () => <div className={W}><TagsField /></div> },
    ],
  },
  anatomy: {
    lead: "Las elegidas viven en el botón; la lista marca cada una con su casilla.",
    render: () => <SelectAnatomy trigger={<Multi value={["corte", "combo"]} ariaLabel="Servicios" />} items={SERVICES} selected={["corte", "combo"]} multi parts={{ trigger: "1", search: "3", option: "4" }} />,
    marks: [
      "El botón con una ficha por opción elegida.",
      "La × de cada ficha: la quita sin abrir la lista.",
      "El buscador; con onCreate, ofrece crear lo escrito.",
      "Las opciones con su marca: tocar otra vez la quita.",
    ],
    parts: [null, '[role="combobox"] [role="button"]', null, null],
  },
  states: {
    items: [
      { id: "empty", label: "Sin elegir", render: () => <Field label="Servicios" className={W}><Multi /></Field> },
      { id: "some", label: "Con elegidas", render: () => <Field label="Servicios" className={W}><Multi value={["corte", "barba", "combo"]} /></Field> },
      { id: "disabled", label: "Deshabilitado", render: () => <Field label="Servicios" className={W}><Multi value={["corte"]} disabled /></Field> },
    ],
  },
  inAction: { lead: "Armar una cita con varios servicios: la duración suma lo elegido.", hint: "Quita una ficha o agrega otra", render: () => <ComboScene /> },
  keyboard: [
    ...SELECT_KEYS.slice(0, 2),
    { key: "Enter", does: "pone o quita la opción marcada; con onCreate y sin coincidencias, crea lo escrito" },
    { key: "Escape", does: "cierra la lista" },
  ],
  checks: [
    { id: "name", title: "Con nombre", detail: "Field alrededor o ariaLabel: «Servicios», «Etiquetas del cliente».", code: 'ariaLabel="Etiquetas del cliente"' },
    { id: "chips", title: "Las fichas se leen", detail: "Con muchas elegidas, el botón crece: no recortes las fichas.", code: "min-h-10" },
    { id: "create", title: "Crear devuelve un valor limpio", detail: "onCreate devuelve el valor o null si no vale.", code: "onCreate={(text) => text.trim() || null}" },
    { id: "few", title: "Pocas opciones, casillas", detail: "Con tres o cuatro, un grupo de Checkbox se lee de un vistazo.", code: "<CheckboxCardGroup />" },
  ],
  rules: [
    {
      title: "Las fichas necesitan nombre",
      bad: { note: "«Puntual» y «Siempre pide barba» sueltas: ¿de quién y para qué?", render: () => <ClientTags labeled={false} /> },
      good: { note: "La etiqueta del Field dice qué son las fichas.", render: () => <ClientTags labeled /> },
    },
    {
      title: "Con pocas opciones, casillas",
      bad: { note: "Dos avisos escondidos en una lista: la que falta no se ve.", render: () => <NoticesMulti /> },
      good: { note: "Dos casillas a la vista: se lee qué está puesto y qué no.", render: () => <NoticesChecks /> },
    },
  ],
  history: [{ date: "24 dic 2026", title: "Se traduce con la app", body: "Los textos que trae de fábrica salen de `useT`: en inglés ya no aparecen en español. Si pasas los tuyos, ganan igual que antes." }, HISTORY_MOLD],
};

/* ── PhoneInput ────────────────────────────────────────────────────────────────────────── */

function Phone({ value, ...rest }: Partial<React.ComponentProps<typeof PhoneInput>> & { value?: string }) {
  const [current, setCurrent] = React.useState(value ?? "");
  return <PhoneInput value={current} onValueChange={setCurrent} {...rest} />;
}

function PhoneScene() {
  const [phone, setPhone] = React.useState("+57300123");
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Celular del cliente</p>
      <Field label="Celular" description="Le llega el recordatorio por SMS." className="mt-3"><PhoneInput value={phone} onValueChange={setPhone} /></Field>
      <p className="mt-3 font-mono text-xs text-text-muted">Se guarda: {phone || "—"}</p>
    </div>
  );
}

export const phoneInputVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Prefijo de país y número agrupado mientras se escribe. Toca uno.",
    items: [
      { id: "co", label: "Colombia", note: "El de siempre: +57 y «300 123 4567».", code: '<PhoneInput value={v} onValueChange={setV} defaultCountry="CO" />', render: () => <Field label="Celular" className={W}><Phone value="+573001234567" /></Field> },
      { id: "mx", label: "Otro país", note: "Cambiar el prefijo reagrupa los dígitos.", code: '<PhoneInput defaultCountry="MX" />', render: () => <Field label="Celular" className={W}><Phone value="+525512345678" /></Field> },
      { id: "empty", label: "Vacío", note: "El placeholder enseña el formato.", code: '<PhoneInput placeholder="300 123 4567" />', render: () => <Field label="Celular" className={cn(W, "min-w-[280px]")}><Phone placeholder="300 123 4567" /></Field> },
    ],
  },
  anatomy: {
    lead: "Dos controles que guardan un solo número en E.164.",
    render: () => <div className={W}><Phone value="+573001234567" aria-label="Celular" /></div>,
    marks: [
      "El prefijo: un Select con bandera (decorativa) y código del país.",
      "El número nacional, agrupado según el país mientras se escribe.",
      "El valor que sale, +573001234567: listo para enviar SMS.",
    ],
    parts: ['[data-slot="phone-input"] [aria-label="Prefijo de país"]', '[data-slot="phone-input"] > input', null],
  },
  states: {
    items: [
      { id: "empty", label: "Vacío", render: () => <Field label="Celular" className={W}><Phone placeholder="300 123 4567" /></Field> },
      { id: "filled", label: "Con valor", render: () => <Field label="Celular" className={W}><Phone value="+573001234567" /></Field> },
      { id: "error", label: "Error", render: () => <Field label="Celular" error="Faltan 4 dígitos" className={W}><Phone value="+57300123" /></Field> },
      { id: "disabled", label: "Deshabilitado", render: () => <Field label="Celular" disabled className={W}><Phone value="+573001234567" /></Field> },
    ],
  },
  inAction: { lead: "Escribir el celular en mostrador: debajo se ve lo que de verdad se guarda.", hint: "Completa el número", render: () => <PhoneScene /> },
  keyboard: [
    { key: "Tab", does: "pasa del prefijo al número" },
    { key: "Enter / Espacio / ↓", does: "en el prefijo, abre la lista de países" },
    { key: "↑ / ↓ y letras", does: "recorren los países; escribir salta al que empieza así" },
    { key: "Escape", does: "cierra la lista sin cambiar el país" },
  ],
  checks: [
    { id: "e164", title: "Guarda E.164", detail: "El valor lleva prefijo: +573001234567, nunca «300 123 4567».", code: 'value="+573001234567"' },
    { id: "label", title: "Etiqueta del número", detail: "Field nombra el número; el prefijo ya trae «Prefijo de país».", code: '<Field label="Celular">' },
    { id: "flag", title: "La bandera no basta", detail: "Va con el código +57: la bandera es decorativa.", code: 'aria-hidden="true"' },
    { id: "country", title: "País por defecto el de la sucursal", detail: "defaultCountry según dónde opera la barbería.", code: 'defaultCountry="CO"' },
  ],
  rules: [
    {
      title: "El país de la sucursal, de entrada",
      bad: { note: "En Bogotá, empezar en +1 obliga a cambiar el país en cada alta.", render: () => <Field label="Celular" className={W}><Phone defaultCountry="US" placeholder="300 123 4567" /></Field> },
      good: { note: "defaultCountry=\"CO\": +57 ya puesto, solo se escribe el número.", render: () => <Field label="Celular" className={W}><Phone defaultCountry="CO" placeholder="300 123 4567" /></Field> },
    },
    {
      title: "Con etiqueta y para qué",
      bad: { note: "Un número sin nombre: ¿del cliente, de la sucursal, de emergencia?", render: () => <div className={W}><Phone value="+573001234567" aria-label="Celular" /></div> },
      good: { note: "Field dice qué número es y para qué se usa.", render: () => <Field label="Celular de Santiago" description="Le llega el recordatorio por SMS." className={W}><Phone value="+573001234567" /></Field> },
    },
  ],
  history: [{ date: "22 dic 2026", title: "Pegar un número con prefijo", body: "«+57 300 123 4567» entra completo y, si trae otro prefijo, cambia el país. Antes el prefijo ocupaba el lugar de los últimos dígitos." }, HISTORY_MOLD],
};

/* ── InputOtp ──────────────────────────────────────────────────────────────────────────── */

function Otp({ value, ...rest }: Partial<React.ComponentProps<typeof InputOtp>> & { value?: string }) {
  const [code, setCode] = React.useState(value ?? "");
  return <InputOtp value={code} onChange={setCode} aria-label="Código de verificación" {...rest} />;
}

function VerifyScene() {
  const [code, setCode] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "ok" | "wrong">("idle");
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Ver mis citas</p>
      <p className="text-xs text-text-muted">Te enviamos un código por SMS al 300 *** 4567. Prueba con 246810.</p>
      <div className="mt-4">
        <InputOtp
          value={code}
          onChange={(next) => { setCode(next); setStatus("idle"); }}
          onComplete={(full) => setStatus(full === "246810" ? "ok" : "wrong")}
          groups={[3, 3]}
          aria-label="Código de verificación"
        />
      </div>
      <p key={status} className={cn("dos-rise mt-3 min-h-5 text-sm", status === "ok" ? "text-success-text" : status === "wrong" ? "text-destructive-text" : "text-text-muted")}>
        {status === "ok" ? "Listo: estas son tus citas." : status === "wrong" ? "Ese código no es. Revisa el SMS." : "Se verifica solo al llenar la última celda."}
      </p>
    </div>
  );
}

export const inputOtpVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Un código corto, una celda por carácter. Toca uno.",
    items: [
      { id: "six", label: "6 dígitos", note: "groups={[3, 3]}: una raya en la mitad, como llega en el SMS.", code: "<InputOtp value={code} onChange={setCode} groups={[3, 3]} />", render: () => <Otp value="246" groups={[3, 3]} /> },
      { id: "pin", label: "PIN oculto", note: "mask: cuatro celdas que no se leen por encima del hombro.", code: "<InputOtp length={4} mask />", render: () => <Otp length={4} mask value="12" /> },
      { id: "alnum", label: "Alfanumérico", note: 'type="alphanumeric" para códigos con letras.', code: '<InputOtp length={6} type="alphanumeric" />', render: () => <Otp type="alphanumeric" value="BX7" groups={[3, 3]} /> },
    ],
  },
  anatomy: {
    lead: "Celdas que se llenan solas de izquierda a derecha y avisan al completarse.",
    render: () => <Otp value="2468" groups={[3, 3]} />,
    marks: [
      "Cada celda es un input con «Carácter n de 6» y autoComplete=one-time-code.",
      "El separador de groups: visual, no se escribe.",
      "onComplete se dispara al llenar la última: se verifica sin botón.",
    ],
    parts: ['input[aria-label="Carácter 1 de 6"]', '[data-slot="input-otp"] > span[aria-hidden="true"]', 'input[aria-label="Carácter 6 de 6"]'],
  },
  states: {
    items: [
      { id: "empty", label: "Vacío", render: () => <Otp groups={[3, 3]} /> },
      { id: "partial", label: "A medias", render: () => <Otp value="246" groups={[3, 3]} /> },
      { id: "full", label: "Completo", render: () => <Otp value="246810" groups={[3, 3]} /> },
      { id: "error", label: "Error", render: () => <Field error="Ese código no es. Revisa el SMS." className="max-w-xs"><Otp value="111111" groups={[3, 3]} /></Field> },
      { id: "disabled", label: "Deshabilitado", render: () => <Otp value="246810" groups={[3, 3]} disabled /> },
    ],
  },
  inAction: { lead: "Entrar a «Mis citas» con el código del SMS: se verifica solo al llenar la última celda.", hint: "Escribe 246810", render: () => <VerifyScene /> },
  keyboard: [
    { key: "0–9 (o letras)", does: "llena la celda y pasa a la siguiente" },
    { key: "Backspace", does: "borra el carácter (o el anterior si la celda está vacía) y retrocede una celda" },
    { key: "Delete", does: "borra el carácter de la celda sin moverse; los siguientes se corren" },
    { key: "← / →", does: "se mueven entre celdas" },
    { key: "⌘V / Ctrl V", does: "pega el código entero repartido en las celdas" },
  ],
  checks: [
    { id: "label", title: "El grupo dice qué código es", detail: "aria-label o Field con «Código de verificación».", code: 'aria-label="Código de verificación"' },
    { id: "autofill", title: "Autocompletar del SMS", detail: "Las celdas ya llevan one-time-code: no lo quites.", code: 'autoComplete="one-time-code"' },
    { id: "complete", title: "Verifica en onComplete", detail: "Sin botón «Verificar» de por medio.", code: "onComplete={verify}" },
    { id: "error", title: "El error dice qué hacer", detail: "«Revisa el SMS» o «Pide otro código»: el error dice la salida.", code: 'error="Ese código no es. Revisa el SMS."' },
    { id: "resend", title: "Salida si no llega", detail: "Al lado, «Reenviar código» con su espera visible.", code: '<Button variant="link">Reenviar código</Button>' },
  ],
  rules: [
    {
      title: "Agrupado como llega en el SMS",
      bad: { note: "Seis celdas seguidas: se pierde la cuenta al copiarlo.", render: () => <Otp value="246" /> },
      good: { note: "groups={[3, 3]}: «246 810», como lo lee el cliente.", render: () => <Otp value="246" groups={[3, 3]} /> },
    },
    {
      title: "El error dice qué hacer",
      // voz-ignora: ejemplo de lo que no va
      bad: { note: "«Inválido» y nada más: no hay salida.", render: () => <Field error="Inválido" className="max-w-xs"><Otp value="111111" groups={[3, 3]} /></Field> },
      good: { note: "Qué revisar y, al lado, cómo pedir otro código.", render: () => <div className="flex max-w-xs flex-col items-start gap-1"><Field error="Ese código no es. Revisa el SMS."><Otp value="111111" groups={[3, 3]} /></Field><Button variant="link" size="sm" className="px-0">Reenviar código en 0:42</Button></div> },
    },
  ],
  history: [{ date: "24 dic 2026", title: "Se traduce con la app", body: "Los textos que trae de fábrica salen de `useT`: en inglés ya no aparecen en español. Si pasas los tuyos, ganan igual que antes." }, { date: "22 dic 2026", title: "Cabe en un teléfono de 320", body: "En la app las casillas se encogen un poco para que entren las seis." }, HISTORY_MOLD],
};
