import * as React from "react";
import { CardSelection, CheckboxCardGroup, OptionTile, RadioCardGroup, SelectableCard, type SelectionOption } from "@/components/selection";
import { Button } from "@/components/ui/button";
import { iconComponent } from "@/icons";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";
import { HISTORY_MOLD, NumberedPart, withoutDescription } from "./shared";

/**
 * Las fichas de las tarjetas de elegir: CardSelection, RadioCardGroup, CheckboxCardGroup,
 * SelectableCard y OptionTile, con opciones de la barbería.
 */

const CARD = "w-full max-w-md rounded-3xl border border-border/60 bg-surface p-5 shadow-premium";

/** Dónde se hace la cita: la elección de siempre en «Arma la cita». */
const PLACES: SelectionOption[] = [
  { value: "shop", label: "En la sucursal", description: "La silla de siempre, sin recargo.", icon: iconComponent("barbershop") },
  { value: "home", label: "A domicilio", description: "El barbero va a su casa; +$ 20.000.", icon: iconComponent("home"), badge: "Nuevo" },
  { value: "event", label: "Evento", description: "Bodas y grados, con varios barberos.", icon: iconComponent("users"), disabled: true },
];

const PLACES_SHORT: SelectionOption[] = PLACES.slice(0, 2).map(withoutDescription);

const PLANS: SelectionOption[] = [
  { value: "monthly", eyebrow: "Cada mes", label: "Plan corte", badge: "Popular", icon: iconComponent("scissors") },
  { value: "full", eyebrow: "Cada mes", label: "Corte y barba", icon: iconComponent("mustache") },
];

/** Lo que se le avisa al cliente: varias a la vez. */
const NOTICES: SelectionOption[] = [
  { value: "reminder", label: "Recordatorio", description: "24 h antes de la cita, por SMS.", icon: iconComponent("notification"), badge: "Incluido" },
  { value: "review", label: "Pedir reseña", description: "Al día siguiente de cobrar.", icon: iconComponent("star") },
  { value: "birthday", label: "Cumpleaños", description: "Un mensaje con su descuento.", icon: iconComponent("award") },
  { value: "whatsapp", label: "WhatsApp", description: "Aún no está conectado.", icon: iconComponent("chat"), disabled: true },
];

const PAYMENTS: SelectionOption[] = [
  { value: "cash", label: "Efectivo", description: "Se cuadra en la caja del día.", icon: iconComponent("cashRegister") },
  { value: "card", label: "Tarjeta", description: "Datáfono de la sucursal.", icon: iconComponent("wallet"), badge: "Sugerido" },
  { value: "credit", label: "Saldo a favor", description: "Tiene $ 20.000 disponibles.", icon: iconComponent("loyalty") },
];

function ControlledCards({ initial, ...props }: { initial?: string } & Omit<React.ComponentProps<typeof CardSelection>, "value" | "onChange">) {
  const [value, setValue] = React.useState<string | undefined>(initial);
  return <CardSelection {...props} value={value} onChange={setValue} />;
}

/* ── CardSelection ─────────────────────────────────────────────────────────────────────── */

function PlaceScene() {
  const [value, setValue] = React.useState<string | undefined>(undefined);
  const chosen = PLACES.find((option) => option.value === value);
  return (
    <div className={cn(CARD, "max-w-xl")}>
      <p className="text-sm font-semibold text-text-primary">Arma la cita · Santiago Pérez</p>
      <div className="mt-3">
        <CardSelection options={PLACES} value={value} onChange={setValue} columns={3} label="¿Dónde?" error={value ? undefined : "Elige dónde se hace la cita."} />
      </div>
      <p key={value ?? "none"} className="dos-rise mt-3 text-sm text-text-secondary">{chosen ? `${chosen.label}: ${chosen.description}` : "Sin lugar no se puede buscar hueco."}</p>
    </div>
  );
}

function CardAnatomy() {
  return (
    <div className="relative w-full max-w-[260px] pt-3">
      <SelectableCard option={{ ...PLANS[0], description: "Un corte cada mes, con turno fijo." }} selected />
      <NumberedPart n={1} className="left-6 top-1" />
      <NumberedPart n={2} className="left-24 top-1" />
      <NumberedPart n={3} className="right-2 top-1" />
      <NumberedPart n={4} className="-left-2 top-1/2" />
    </div>
  );
}

const CARD_MARKS = [
  "El icono en su tile: se distingue la opción de un vistazo.",
  "El eyebrow y el nombre: lo pequeño encima, lo que se elige debajo.",
  "La marca de elegida en la esquina y el badge de la recomendada.",
  "La descripción: una línea que dice qué cambia al elegirla.",
];

/** Los dos planes con un badge cada uno: ninguno destaca. */
const PLANS_ALL_BADGES: SelectionOption[] = PLANS.map((option, index) => ({ ...option, badge: index === 0 ? "Popular" : "Recomendado" }));

/** Una con descripción y otra sin ella: las tarjetas quedan de alturas distintas. */
const PLACES_MIXED: SelectionOption[] = [PLACES[0], withoutDescription(PLACES[1])];

function CardsBox({ children }: { children: React.ReactNode }) {
  return <div className="w-[320px]">{children}</div>;
}

export const cardSelectionVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Lo que lleva cada tarjeta cambia con la decisión. Toca uno.",
    items: [
      { id: "icon", label: "Con icono", note: "El icono reconoce la opción antes de leerla.", code: "options={[{ value, label, icon }]}", render: () => <ControlledCards options={PLACES_SHORT} columns={2} initial="shop" /> },
      { id: "eyebrow", label: "Eyebrow y badge", note: "El eyebrow da contexto; el badge, solo a una tarjeta.", code: '{ eyebrow: "Cada mes", badge: "Popular" }', render: () => <ControlledCards options={PLANS} columns={2} initial="monthly" /> },
      { id: "column", label: "Una columna", note: "columns={1} en drawers estrechos: las tarjetas se apilan.", code: "columns={1}", render: () => <div className="w-full origin-center scale-[0.78]"><ControlledCards options={PLACES_SHORT} columns={1} initial="home" /></div> },
    ],
  },
  anatomy: { lead: "La tarjeta es SelectableCard; CardSelection la repite en su grilla con un Field.", render: () => <CardAnatomy />, marks: CARD_MARKS },
  states: {
    items: [
      { id: "empty", label: "Sin elegir", render: () => <CardSelection options={PLACES_SHORT} columns={2} /> },
      { id: "selected", label: "Elegida", note: "Borde y marca de la elegida; el resto, en reposo.", render: () => <CardSelection options={PLACES_SHORT} columns={2} value="shop" /> },
      { id: "error", label: "Error", note: "El Field muestra el mensaje bajo la grilla.", render: () => <CardSelection options={PLACES_SHORT} columns={2} error="Elige dónde se hace la cita." /> },
      { id: "disabled", label: "Deshabilitada", note: "Una opción que no aplica sigue a la vista, apagada.", render: () => <CardSelection options={[PLACES[0], PLACES[2]].map(withoutDescription)} columns={2} value="shop" /> },
    ],
  },
  inAction: { lead: "Al armar la cita se elige dónde: el error se va al elegir y la línea de abajo dice qué implica.", hint: "Elige un lugar", render: () => <PlaceScene /> },
  keyboard: [
    { key: "Tab", does: "pasa de una tarjeta a la siguiente (cada una es un botón)" },
    { key: "Enter / Espacio", does: "elige la tarjeta enfocada" },
  ],
  checks: [
    { id: "label", title: "El grupo tiene etiqueta", detail: "label dice qué se elige; las tarjetas llevan role=\"radio\".", code: 'label="¿Dónde?"' },
    { id: "few", title: "De 2 a 6 opciones", detail: "Más que eso pasa a OptionTile.", code: "options.length <= 6" },
    { id: "same", title: "Todas iguales", detail: "Con o sin descripción, pero no mezcladas.", code: "description en todas" },
    { id: "badge", title: "Un solo badge", detail: "«Popular» o «Nuevo» en una tarjeta, no en todas.", code: 'badge: "Popular"' },
    { id: "error", title: "El error se dice", detail: "Con error del Field, no solo con color.", code: 'error="Elige dónde se hace la cita."' },
  ],
  rules: [
    {
      title: "Un solo badge",
      bad: { note: "«Popular» y «Recomendado» a la vez: ninguno destaca.", render: () => <CardsBox><ControlledCards options={PLANS_ALL_BADGES} columns={2} initial="monthly" /></CardsBox> },
      good: { note: "El badge en una sola: se ve cuál es la que más se pide.", render: () => <CardsBox><ControlledCards options={PLANS} columns={2} initial="monthly" /></CardsBox> },
    },
    {
      title: "Todas con lo mismo",
      bad: { note: "Una con descripción y otra sin ella: alturas que no casan.", render: () => <CardsBox><ControlledCards options={PLACES_MIXED} columns={2} initial="shop" /></CardsBox> },
      good: { note: "Todas con descripción (o ninguna): la grilla se lee pareja.", render: () => <CardsBox><ControlledCards options={PLACES.slice(0, 2)} columns={2} initial="shop" /></CardsBox> },
    },
    {
      title: "El grupo dice qué se elige",
      bad: { note: "Dos tarjetas sin pregunta: ¿lugar de la cita o de pago?", render: () => <CardsBox><ControlledCards options={PLACES_SHORT} columns={2} /></CardsBox> },
      good: { note: "label pone la pregunta encima y nombra el grupo.", render: () => <CardsBox><ControlledCards options={PLACES_SHORT} columns={2} label="¿Dónde se hace la cita?" /></CardsBox> },
    },
  ],
  history: [
    { date: "24 dic 2026", title: "En una columna, la tarjeta se acuesta", body: "Icono, texto y badge van en una fila: en el teléfono caben más opciones y la descripción se lee entera." },
    HISTORY_MOLD,
    { date: "20 sep 2026", title: "Nace CardSelection", body: "La grilla de tarjetas de una sola elección." },
  ],
};

/* ── RadioCardGroup ────────────────────────────────────────────────────────────────────── */

function ControlledRadio({ initial, ...props }: { initial?: string } & Omit<React.ComponentProps<typeof RadioCardGroup>, "value" | "onChange">) {
  const [value, setValue] = React.useState<string | undefined>(initial);
  return <RadioCardGroup {...props} value={value} onChange={setValue} />;
}

function PaymentForm() {
  const [value, setValue] = React.useState<string | undefined>(undefined);
  const [sent, setSent] = React.useState<string | null>(null);
  return (
    <form
      className={cn(CARD, "max-w-xl space-y-4")}
      onSubmit={(event) => {
        event.preventDefault();
        setSent(value ? `Cobrado con ${PAYMENTS.find((option) => option.value === value)?.label.toLowerCase()}` : "error");
      }}
    >
      <p className="text-sm font-semibold text-text-primary">Cobrar a Mateo Rojas · $ 45.000</p>
      <RadioCardGroup name="payment" columns={3} options={PAYMENTS} value={value} onChange={setValue} label="¿Cómo paga?" error={sent === "error" && !value ? "Elige cómo paga." : undefined} />
      <div className="flex items-center gap-3">
        <Button type="submit" size="sm">Cobrar</Button>
        {sent && sent !== "error" && <span className="dos-rise text-sm text-success-text">{sent}</span>}
      </div>
    </form>
  );
}

export const radioCardGroupVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Las tarjetas de CardSelection sobre un radio de verdad. Toca uno.",
    items: [
      { id: "two", label: "Dos columnas", note: "Lo de serie: columns={2}.", code: "<RadioCardGroup options={…} value={…} onChange={…} />", render: () => <ControlledRadio options={PLACES_SHORT} initial="shop" /> },
      { id: "one", label: "Una columna", note: "Para paneles laterales.", code: "columns={1}", render: () => <div className="w-full origin-center scale-[0.78]"><ControlledRadio options={PLACES_SHORT} columns={1} initial="home" /></div> },
      { id: "form", label: "En un formulario", note: "name crea el input oculto que viaja con el submit.", code: 'name="payment"', render: () => <ControlledRadio name="payment" options={PLANS} initial="full" /> },
    ],
  },
  anatomy: { lead: "Cada tarjeta es un RadioGroup.Item de Radix con su indicador.", render: () => <CardAnatomy />, marks: CARD_MARKS },
  states: {
    items: [
      { id: "empty", label: "Sin elegir", render: () => <RadioCardGroup options={PLACES_SHORT} /> },
      { id: "selected", label: "Elegida", render: () => <RadioCardGroup options={PLACES_SHORT} value="shop" /> },
      { id: "error", label: "Error", render: () => <RadioCardGroup options={PLACES_SHORT} error="Elige dónde se hace la cita." /> },
      { id: "disabled", label: "Grupo deshabilitado", note: "disabled apaga todas.", render: () => <RadioCardGroup options={PLACES_SHORT} value="shop" disabled /> },
    ],
  },
  inAction: { lead: "Cobrar en un formulario nativo: las flechas cambian la forma de pago y el submit sin elegir muestra el error.", hint: "Usa las flechas y cobra", render: () => <PaymentForm /> },
  keyboard: [
    { key: "Tab", does: "entra al grupo en la tarjeta elegida (o la primera) y sale de él" },
    { key: "← → ↑ ↓", does: "mueve a la tarjeta vecina y la elige; salta las deshabilitadas" },
    { key: "Espacio", does: "elige la tarjeta enfocada si aún no lo está" },
  ],
  checks: [
    { id: "form", title: "name en formularios", detail: "Sin name el valor no viaja con el submit nativo.", code: 'name="payment"' },
    { id: "label", title: "Etiqueta del grupo", detail: "label nombra el radiogroup para el lector.", code: 'label="¿Cómo paga?"' },
    { id: "default", title: "Valor por defecto si lo hay", detail: "Si una opción es la razonable, empiece elegida.", code: 'value={value ?? "card"}' },
    { id: "single", title: "Solo una elección", detail: "Para varias, CheckboxCardGroup.", code: "<CheckboxCardGroup />" },
    { id: "arrows", title: "Prueba las flechas", detail: "Deben saltar la deshabilitada y no salir del grupo.", code: "disabled: true" },
  ],
  rules: [
    {
      title: "La opción razonable, ya elegida",
      bad: { note: "Hay una sugerida, pero el cajero igual tiene que tocarla.", render: () => <div className="w-[260px]"><ControlledRadio options={PAYMENTS.map(withoutDescription)} columns={1} label="¿Cómo paga?" /></div> },
      good: { note: "Empieza en Tarjeta, la sugerida: un toque menos en cada cobro.", render: () => <div className="w-[260px]"><ControlledRadio options={PAYMENTS.map(withoutDescription)} columns={1} label="¿Cómo paga?" initial="card" /></div> },
    },
    {
      title: "Una columna en paneles estrechos",
      bad: { note: "Dos columnas en un panel angosto: la descripción se aprieta.", render: () => <div className="w-[260px]"><ControlledRadio options={PLACES.slice(0, 2)} columns={2} initial="shop" /></div> },
      good: { note: "columns={1}: cada tarjeta respira y se lee entera.", render: () => <div className="w-[260px]"><ControlledRadio options={PLACES.slice(0, 2)} columns={1} initial="shop" /></div> },
    },
  ],
  history: [
    HISTORY_MOLD,
    { date: "20 sep 2026", title: "Nace RadioCardGroup", body: "Las tarjetas de elegir sobre Radix RadioGroup, con flechas y name." },
  ],
};

/* ── CheckboxCardGroup ─────────────────────────────────────────────────────────────────── */

function ControlledChecks({ initial = [], ...props }: { initial?: string[] } & Omit<React.ComponentProps<typeof CheckboxCardGroup>, "value" | "onChange">) {
  const [value, setValue] = React.useState<string[]>(initial);
  return <CheckboxCardGroup {...props} value={value} onChange={setValue} />;
}

const NOTICES_SHORT = NOTICES.slice(0, 2).map(withoutDescription);

function NoticesScene() {
  const [value, setValue] = React.useState<string[]>(["reminder"]);
  return (
    <div className={cn(CARD, "max-w-xl")}>
      <p className="text-sm font-semibold text-text-primary">Avisos automáticos de la sucursal</p>
      <div className="mt-3">
        <CheckboxCardGroup options={NOTICES} value={value} onChange={setValue} label="¿Qué se le envía al cliente?" error={value.length === 0 ? "Deja al menos el recordatorio." : undefined} />
      </div>
      <p key={value.length} className="dos-rise mt-3 text-sm text-text-secondary">{value.length === 0 ? "Sin avisos, los clientes olvidan la cita." : `${value.length} aviso${value.length === 1 ? "" : "s"} activo${value.length === 1 ? "" : "s"}.`}</p>
    </div>
  );
}

export const checkboxCardGroupVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Varias a la vez, con su casilla en la esquina. Toca uno.",
    items: [
      { id: "two", label: "Dos columnas", note: "Lo de serie: columns={2}.", code: "<CheckboxCardGroup options={…} value={…} onChange={…} />", render: () => <ControlledChecks options={NOTICES_SHORT} initial={["reminder"]} /> },
      { id: "one", label: "Una columna", note: "En paneles estrechos.", code: "columns={1}", render: () => <div className="w-full origin-center scale-[0.78]"><ControlledChecks options={NOTICES_SHORT} columns={1} initial={["reminder", "review"]} /></div> },
      { id: "badge", label: "Con eyebrow y badge", note: "Los mismos campos que CardSelection.", code: '{ eyebrow, badge: "Popular" }', render: () => <ControlledChecks options={PLANS} initial={["monthly"]} /> },
    ],
  },
  anatomy: { lead: "Cada tarjeta es una SelectableCard en modo múltiple: rol checkbox.", render: () => <CardAnatomy />, marks: CARD_MARKS },
  states: {
    items: [
      { id: "none", label: "Ninguna", render: () => <CheckboxCardGroup options={NOTICES_SHORT} value={[]} /> },
      { id: "some", label: "Varias", render: () => <CheckboxCardGroup options={NOTICES_SHORT} value={["reminder", "review"]} /> },
      { id: "error", label: "Mínimo sin cumplir", note: "El mínimo lo valida quien lo usa y lo dice con error.", render: () => <CheckboxCardGroup options={NOTICES_SHORT} value={[]} error="Deja al menos el recordatorio." /> },
      { id: "disabled", label: "Una deshabilitada", render: () => <CheckboxCardGroup options={[NOTICES[0], NOTICES[3]].map(withoutDescription)} value={["reminder"]} /> },
    ],
  },
  inAction: { lead: "Los avisos automáticos de la sucursal: se encienden varios y quitarlos todos avisa.", hint: "Marca y desmarca", render: () => <NoticesScene /> },
  keyboard: [
    { key: "Tab", does: "pasa de una tarjeta a la siguiente" },
    { key: "Enter / Espacio", does: "marca o desmarca la enfocada" },
  ],
  checks: [
    { id: "label", title: "Etiqueta del grupo", detail: "Qué se activa, en una frase.", code: 'label="¿Qué se le envía al cliente?"' },
    { id: "min", title: "Mínimos con error", detail: "El componente no los valida: tú dices cuántos y lo cuentas.", code: 'error={value.length === 0 ? "…" : undefined}' },
    { id: "cols", title: "Cuatro columnas como mucho", detail: "Más estrechas no se leen.", code: "columns={2}" },
    { id: "immutable", title: "onChange recibe el arreglo nuevo", detail: "Guárdalo tal cual; no lo mutes.", code: "onChange={setValue}" },
  ],
  rules: [
    {
      title: "El mínimo se dice",
      bad: { note: "Todo apagado y ni una palabra: los clientes dejan de recibir avisos.", render: () => <div className="w-[300px]"><CheckboxCardGroup options={NOTICES_SHORT} value={[]} label="¿Qué se le envía al cliente?" /></div> },
      good: { note: "error dice cuál dejar: el mínimo lo cuenta quien lo usa.", render: () => <div className="w-[300px]"><CheckboxCardGroup options={NOTICES_SHORT} value={[]} label="¿Qué se le envía al cliente?" error="Deja al menos el recordatorio." /></div> },
    },
    {
      title: "Lo que no aplica, apagado",
      bad: { note: "Quitar WhatsApp de la lista: nadie sabe que existe ni por qué falta.", render: () => <div className="w-[280px]"><ControlledChecks options={NOTICES.slice(0, 2)} columns={1} initial={["reminder"]} /></div> },
      good: { note: "Se queda a la vista, apagada, con su porqué.", render: () => <div className="w-[280px]"><ControlledChecks options={[NOTICES[0], NOTICES[1], NOTICES[3]]} columns={1} initial={["reminder"]} /></div> },
    },
  ],
  history: [
      { date: "24 dic 2026", title: "Una parada por tarjeta", body: "La tarjeta entera es la casilla: antes el Tab pasaba dos veces por cada opción." },
    HISTORY_MOLD,
    { date: "23 dic 2026", title: "Se ve que se elige", body: "La casilla sin marcar se ve siempre con el dedo o bajo 1024 px. Antes solo salía al pasar el puntero." },
    { date: "20 sep 2026", title: "Nace CheckboxCardGroup", body: "La grilla de tarjetas para selección múltiple." },
  ],
};

/* ── SelectableCard ────────────────────────────────────────────────────────────────────── */

function ServicesScene() {
  const [values, setValues] = React.useState<string[]>(["cut"]);
  const services: SelectionOption[] = [
    { value: "cut", label: "Corte clásico", description: "30 min · $ 35.000", icon: iconComponent("scissors") },
    { value: "beard", label: "Arreglo de barba", description: "20 min · $ 20.000", icon: iconComponent("mustache") },
    { value: "grooming", label: "Limpieza facial", description: "40 min · $ 50.000", icon: iconComponent("grooming"), badge: "Nuevo" },
  ];
  const toggle = (next: string) => setValues((prev) => (prev.includes(next) ? prev.filter((item) => item !== next) : [...prev, next]));
  return (
    <div className="w-full max-w-2xl space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        {services.map((option) => (
          <SelectableCard key={option.value} option={option} mode="multiple" selected={values.includes(option.value)} onSelect={toggle} />
        ))}
      </div>
      <p className="text-sm text-text-secondary">{values.length} servicio{values.length === 1 ? "" : "s"} para Julián Torres</p>
    </div>
  );
}

const SINGLE_CARD = { ...PLACES[0] };

/** Dos lugares sueltos en una grilla propia: con descripción genérica o con lo que cambia. */
function PlaceCards({ vague, titled }: { vague?: boolean; titled?: boolean }) {
  const [value, setValue] = React.useState("shop");
  const titleId = React.useId();
  const options = vague ? PLACES.slice(0, 2).map((option, index) => ({ ...option, description: `Opción ${index + 1}` })) : PLACES.slice(0, 2);
  return (
    <div className="flex w-[320px] flex-col gap-2">
      {titled && <p id={titleId} className="text-sm font-medium text-text-primary">¿Dónde se hace la cita?</p>}
      <div role="radiogroup" aria-label={titled ? undefined : "Lugar"} aria-labelledby={titled ? titleId : undefined} className="grid grid-cols-2 gap-2">
        {options.map((option) => <SelectableCard key={option.value} option={option} selected={value === option.value} onSelect={setValue} />)}
      </div>
    </div>
  );
}

export const selectableCardVisual: DocVisual = {
  variants: {
    lead: "La tarjeta suelta, para tu propia grilla. Toca una.",
    items: [
      { id: "single", label: "Única", note: "mode=\"single\": rol radio y check en la esquina.", code: "<SelectableCard option={…} selected onSelect={…} />", render: () => <div className="w-[220px]"><SelectableCard option={SINGLE_CARD} selected /></div> },
      { id: "multiple", label: "Múltiple", note: "mode=\"multiple\": rol checkbox.", code: 'mode="multiple"', render: () => <div className="w-[220px]"><SelectableCard option={SINGLE_CARD} mode="multiple" selected /></div> },
      { id: "badge", label: "Con badge", note: "Para la recomendada.", code: 'badge: "Nuevo"', render: () => <div className="w-[220px]"><SelectableCard option={PLACES[1]} /></div> },
    ],
  },
  anatomy: { lead: "Todo sale de `option`; la tarjeta solo sabe si está elegida.", render: () => <CardAnatomy />, marks: CARD_MARKS },
  states: {
    items: [
      { id: "rest", label: "Sin elegir", render: () => <div className="w-[240px]"><SelectableCard option={SINGLE_CARD} /></div> },
      { id: "selected", label: "Elegida", render: () => <div className="w-[240px]"><SelectableCard option={SINGLE_CARD} selected /></div> },
      { id: "disabled", label: "Deshabilitada", render: () => <div className="w-[240px]"><SelectableCard option={PLACES[2]} /></div> },
    ],
  },
  inAction: { lead: "Los servicios de la cita en una grilla propia: se suman varios.", hint: "Elige servicios", render: () => <ServicesScene /> },
  keyboard: [
    { key: "Tab", does: "llega a la tarjeta" },
    { key: "Enter / Espacio", does: "la elige (o la alterna en modo múltiple)" },
  ],
  checks: [
    { id: "role", title: "El modo según la lógica", detail: "single si se elige una; multiple si varias. Cambia el rol.", code: 'mode="multiple"' },
    { id: "group", title: "El contenedor dice qué se elige", detail: "role=\"radiogroup\" o role=\"group\" con aria-label.", code: '<div role="group" aria-label="Servicios">' },
    { id: "reuse", title: "¿No te vale el grupo?", detail: "Si CardSelection o CheckboxCardGroup lo resuelven, úsalos.", code: "<CardSelection />" },
    { id: "disabled", title: "Lo que no aplica, apagado", detail: "option.disabled, no quitarla.", code: "disabled: true" },
  ],
  rules: [
    {
      title: "La descripción dice qué cambia",
      bad: { note: "«Opción 1», «Opción 2»: no ayuda a elegir.", render: () => <PlaceCards vague titled /> },
      good: { note: "Una línea con lo que implica: sin recargo o +$20.000.", render: () => <PlaceCards titled /> },
    },
    {
      title: "El contenedor dice qué se elige",
      bad: { note: "Tarjetas sueltas sin pregunta: hay que adivinar qué decide.", render: () => <PlaceCards /> },
      good: { note: "Un título encima nombra el radiogroup.", render: () => <PlaceCards titled /> },
    },
  ],
  history: [
    HISTORY_MOLD,
    { date: "23 dic 2026", title: "Se ve que se elige", body: "La marca vacía se ve siempre con el dedo o bajo 1024 px. Antes solo salía al pasar el puntero." },
    { date: "20 sep 2026", title: "Nace SelectableCard", body: "La tarjeta de elegir como pieza suelta." },
  ],
};

/* ── OptionTile ────────────────────────────────────────────────────────────────────────── */

function TileList({ options, layout, compact, initial }: { options: SelectionOption[]; layout?: "row" | "stacked"; compact?: boolean; initial: string }) {
  const [value, setValue] = React.useState(initial);
  return (
    <div role="radiogroup" aria-label="Cómo paga" className={layout === "stacked" ? "grid w-full grid-cols-3 gap-2" : "flex w-full flex-col gap-2"}>
      {options.map((option) => (
        <OptionTile key={option.value} option={option} layout={layout} compact={compact} selected={value === option.value} onSelect={setValue} />
      ))}
    </div>
  );
}

/** Las formas de pago con una de ellas convertida en SelectableCard: dos piezas en la misma lista. */
function MixedPayments({ mixed }: { mixed?: boolean }) {
  const [value, setValue] = React.useState("card");
  return (
    <div role="radiogroup" aria-label="Cómo paga" className="flex w-[280px] flex-col gap-2">
      {PAYMENTS.map((option) =>
        mixed && option.value === "credit"
          ? <SelectableCard key={option.value} option={option} selected={value === option.value} onSelect={setValue} />
          : <OptionTile key={option.value} option={option} compact selected={value === option.value} onSelect={setValue} />,
      )}
    </div>
  );
}

function PayScene() {
  const [value, setValue] = React.useState("card");
  const chosen = PAYMENTS.find((option) => option.value === value);
  return (
    <div className={cn(CARD)}>
      <p className="text-sm font-semibold text-text-primary">¿Cómo paga Andrés Gómez?</p>
      <div role="radiogroup" aria-label="Cómo paga" className="mt-3 flex flex-col gap-2">
        {PAYMENTS.map((option) => (
          <OptionTile key={option.value} option={option} selected={value === option.value} onSelect={setValue} />
        ))}
      </div>
      <Button className="mt-4 w-full">Cobrar $ 35.000 · {chosen?.label}</Button>
    </div>
  );
}

export const optionTileVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La opción densa, para listas largas o poco sitio. Toca uno.",
    items: [
      { id: "row", label: "Fila", note: "Icono, nombre y descripción; el radio a la derecha.", code: "<OptionTile option={…} selected onSelect={…} />", render: () => <div className="w-full"><OptionTile option={PAYMENTS[1]} selected /></div> },
      { id: "compact", label: "Compacto", note: "compact oculta la descripción y baja el padding.", code: "compact", render: () => <TileList options={PAYMENTS.slice(0, 2)} compact initial="cash" /> },
      { id: "stacked", label: "Apilado", note: "layout=\"stacked\": icono arriba, de 2 a 4 lado a lado.", code: 'layout="stacked" compact', render: () => <TileList options={PAYMENTS} layout="stacked" compact initial="card" /> },
    ],
  },
  anatomy: {
    lead: "Todo en una fila que se toca entera.",
    render: () => (
      <div className="relative w-full max-w-sm pt-3">
        <OptionTile option={PAYMENTS[1]} selected />
        <NumberedPart n={1} className="left-4 top-1" />
        <NumberedPart n={2} className="left-20 top-1" />
        <NumberedPart n={3} className="right-24 top-1" />
        <NumberedPart n={4} className="right-3 top-1" />
      </div>
    ),
    marks: ["El icono de la opción.", "El nombre y su descripción.", "El badge de la sugerida.", "El radio: relleno en la elegida."],
  },
  states: {
    items: [
      { id: "rest", label: "Sin elegir", render: () => <div className="w-full"><OptionTile option={PAYMENTS[0]} /></div> },
      { id: "selected", label: "Elegida", render: () => <div className="w-full"><OptionTile option={PAYMENTS[0]} selected /></div> },
      { id: "disabled", label: "Deshabilitada", render: () => <div className="w-full"><OptionTile option={PAYMENTS[2]} disabled /></div> },
    ],
  },
  inAction: { lead: "La forma de pago al cobrar: el botón dice con qué se va a cobrar.", hint: "Elige cómo paga", render: () => <PayScene /> },
  keyboard: [
    { key: "Tab", does: "pasa de una opción a la siguiente" },
    { key: "Enter / Espacio", does: "elige la opción enfocada" },
  ],
  checks: [
    { id: "group", title: "El contenedor es el radiogroup", detail: "Con aria-label: el tile ya trae role=\"radio\".", code: '<div role="radiogroup" aria-label="Cómo paga">' },
    { id: "compact", title: "compact solo si sobra la descripción", detail: "Si la descripción es lo que distingue, déjala.", code: "compact={false}" },
    { id: "stacked", title: "Apilado para pocas", detail: "De 2 a 4 opciones lado a lado.", code: 'layout="stacked"' },
    { id: "mix", title: "Un tipo por lista", detail: "No mezcles OptionTile y SelectableCard.", code: "<OptionTile />" },
  ],
  rules: [
    {
      title: "compact solo si sobra la descripción",
      bad: { note: "Compacto, «Saldo a favor» ya no dice que tiene $20.000.", render: () => <div className="w-[280px]"><TileList options={PAYMENTS} compact initial="card" /></div> },
      good: { note: "Con descripción, cada forma de pago dice lo que importa.", render: () => <div className="w-[280px]"><TileList options={PAYMENTS} initial="card" /></div> },
    },
    {
      title: "Un tipo por lista",
      bad: { note: "Una tarjeta entre filas: la lista pierde el ritmo.", render: () => <MixedPayments mixed /> },
      good: { note: "Todas OptionTile: la misma altura y el radio en el mismo sitio.", render: () => <MixedPayments /> },
    },
  ],
  history: [
    HISTORY_MOLD,
    { date: "20 sep 2026", title: "Nace OptionTile", body: "El tile horizontal con radio para listas densas; luego sumó layout=\"stacked\"." },
  ],
};
