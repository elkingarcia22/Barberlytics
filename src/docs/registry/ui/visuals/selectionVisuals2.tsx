import { ThemaIcon } from "@/icons";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Input } from "@/components/ui/input";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";

/**
 * Lo que el molde de Botón añade a las fichas de selección y apoyo (RadioGroup, Slider, Toggle,
 * ToggleGroup, InputGroup, Label y Kbd): tipos, anatomía, teclado, lista propia e historial.
 * `selectionVisuals.tsx` lo mezcla con lo que ya tenía cada ficha.
 */

/** El número de cada parte en la anatomía; el padre tiene que ser `relative`. */
export function AnatomyPin({ n, className }: { n: number; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("pointer-events-none absolute z-raised flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-card", className)}>
      {n}
    </span>
  );
}

export const MOLDE_HISTORY = { date: "17 dic 2026", title: "Ficha con el molde de Botón", body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad." };

type Molde = Omit<DocVisual, "states" | "inAction" | "rules">;

/* ── RadioGroup ────────────────────────────────────────────────────────────────────────── */

function RadioOption({ id, value, label, hint }: { id: string; value: string; label: string; hint?: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <RadioGroupItem id={id} value={value} className="mt-0.5" />
      <div className="flex flex-col">
        <Label htmlFor={id} className="leading-5">{label}</Label>
        {hint && <span className="text-xs text-text-muted">{hint}</span>}
      </div>
    </div>
  );
}

const PAYMENTS = [
  { value: "cash", label: "Efectivo", icon: "wallet" },
  { value: "card", label: "Tarjeta", icon: "cashRegister" },
] as const;

export const radioGroupMolde: Molde = {
  variants: {
    layout: "wide",
    title: "Tipos",
    lead: "Una sola respuesta entre pocas opciones, todas a la vista. Toca uno.",
    items: [
      { id: "list", label: "Lista", note: "Una debajo de otra, con su Label. La forma de siempre.", code: '<RadioGroup defaultValue="sms">\n  <RadioGroupItem id="sms" value="sms" /><Label htmlFor="sms">SMS</Label>\n</RadioGroup>', render: () => <RadioGroup defaultValue="sms" aria-label="Canal del recordatorio" className="w-auto gap-3"><RadioOption id="rg2-l-sms" value="sms" label="SMS" /><RadioOption id="rg2-l-mail" value="email" label="Correo" /></RadioGroup> },
      { id: "hint", label: "Con consecuencia", note: "Una frase debajo dice qué pasa si eliges esa.", code: '<Label htmlFor="none">No avisar</Label>\n<span className="text-xs text-text-muted">Solo si el cliente lo pide.</span>', render: () => <RadioGroup defaultValue="sms" aria-label="Canal del recordatorio" className="w-auto gap-3"><RadioOption id="rg2-h-sms" value="sms" label="SMS" hint="Llega aunque no tenga datos." /><RadioOption id="rg2-h-none" value="none" label="No avisar" hint="Solo si el cliente lo pide." /></RadioGroup> },
      { id: "inline", label: "En fila", note: "Dos o tres opciones cortas: className=\"flex\" en el grupo.", code: '<RadioGroup className="flex gap-4">…</RadioGroup>', render: () => <RadioGroup defaultValue="cash" aria-label="Forma de pago" className="flex w-auto gap-4">{PAYMENTS.map((p) => <div key={p.value} className="flex items-center gap-2"><RadioGroupItem id={`rg2-i-${p.value}`} value={p.value} /><Label htmlFor={`rg2-i-${p.value}`}>{p.label}</Label></div>)}</RadioGroup> },
      { id: "cards", label: "Tarjetas", note: "El Label envuelve toda la tarjeta: se toca entera.", code: '<Label htmlFor="card" className="rounded-2xl border px-3.5 py-3">\n  <RadioGroupItem id="card" value="card" /> Tarjeta\n</Label>', render: () => <RadioGroup defaultValue="card" aria-label="Forma de pago" className="w-[220px] gap-2">{PAYMENTS.map((p) => <Label key={p.value} htmlFor={`rg2-c-${p.value}`} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border/60 px-3.5 py-3 has-[[data-state=checked]]:border-primary/40 has-[[data-state=checked]]:bg-primary/5"><RadioGroupItem id={`rg2-c-${p.value}`} value={p.value} /><ThemaIcon name={p.icon} className="size-4 text-text-muted" />{p.label}</Label>)}</RadioGroup> },
    ],
  },
  anatomy: {
    lead: "Un grupo con nombre y, dentro, círculos enlazados cada uno a su etiqueta.",
    render: () => (
      <div className="relative pl-3 pt-3">
        <AnatomyPin n={1} className="left-0 top-0" />
        <RadioGroup defaultValue="sms" aria-label="Canal del recordatorio" className="w-auto gap-3 rounded-2xl border border-dashed border-border px-4 py-3">
          <div className="relative flex items-center gap-2.5">
            <AnatomyPin n={2} className="-left-6 top-1/2 -translate-y-1/2" />
            <RadioGroupItem id="rg2-a-sms" value="sms" />
            <Label htmlFor="rg2-a-sms" className="relative pr-6">SMS<AnatomyPin n={3} className="-right-0 -top-2" /></Label>
          </div>
          <div className="flex items-center gap-2.5">
            <RadioGroupItem id="rg2-a-mail" value="email" />
            <Label htmlFor="rg2-a-mail">Correo</Label>
          </div>
        </RadioGroup>
      </div>
    ),
    marks: [
      "RadioGroup: role=\"radiogroup\" con aria-label o una leyenda; es un solo paso de Tab.",
      "RadioGroupItem: el círculo; elegido se rellena con el primario y lleva el punto.",
      "Label con htmlFor: el nombre que se lee y el área que se toca.",
    ],
  },
  keyboard: [
    { key: "Tab", does: "entra al grupo por la opción elegida (o la primera) y sale de él" },
    { key: "Flechas", does: "pasan a la opción vecina y la eligen" },
    { key: "Espacio", does: "elige la opción que tiene el foco" },
  ],
  checks: [
    { id: "name", title: "El grupo tiene nombre", detail: "El lector dice qué se elige antes de leer las opciones.", code: '<RadioGroup aria-label="Canal del recordatorio">' },
    { id: "label", title: "Cada círculo con su Label", detail: "htmlFor + id: se toca la frase entera, no solo los 16 px.", code: '<RadioGroupItem id="sms" /><Label htmlFor="sms">' },
    { id: "few", title: "De dos a cinco opciones", detail: "Más de cinco van en Select; una sola, en Checkbox.", code: "<Select> si son 6 o más" },
    { id: "error", title: "El error se dice en texto", detail: "aria-invalid en los ítems y la frase debajo del grupo.", code: '<RadioGroupItem aria-invalid />' },
    { id: "contrast", title: "Contraste del círculo vacío", detail: "El borde sin elegir se distingue del fondo (3:1 o más).", code: "border-input" },
  ],
  history: [
    MOLDE_HISTORY,
    { date: "20 sep 2026", title: "Nace RadioGroup", body: "Sobre Radix: un círculo con punto y el grupo como un solo paso de Tab." },
  ],
};

/* ── Slider ────────────────────────────────────────────────────────────────────────────── */

export const sliderMolde: Molde = {
  anatomy: {
    lead: "Una pista, el tramo elegido y el tirador; el valor escrito lo pone la pantalla al lado.",
    render: () => (
      <div className="relative flex w-[260px] flex-col gap-3 pt-2">
        <div className="flex items-baseline justify-between">
          <Label>Descuento</Label>
          <span className="relative text-sm font-semibold tabular-nums text-text-primary">15 %<AnatomyPin n={4} className="-right-6 -top-1" /></span>
        </div>
        <div className="relative">
          <AnatomyPin n={1} className="right-2 -top-6" />
          <AnatomyPin n={2} className="left-8 -top-6" />
          <AnatomyPin n={3} className="left-[46%] top-4" />
          <Slider defaultValue={[15]} max={30} aria-label="Descuento" />
        </div>
      </div>
    ),
    marks: [
      "La pista: todo el tramo posible, de min a max.",
      "El rango: lo elegido, en el primario.",
      "El tirador: lleva role=\"slider\" y el aria-label que le pases a Slider.",
      "El valor escrito con su unidad: no es del componente, va siempre al lado.",
    ],
  },
  keyboard: [
    { key: "Flechas", does: "suben o bajan un paso (step)" },
    { key: "Re Pág / Av Pág", does: "saltan diez pasos" },
    { key: "Inicio / Fin", does: "van al mínimo o al máximo" },
    { key: "Tab", does: "pasa de un tirador al otro en un rango" },
  ],
  checks: [
    { id: "name", title: "El tirador tiene nombre", detail: "aria-label en Slider; el componente lo pasa a cada tirador.", code: '<Slider aria-label="Porcentaje de propina" />' },
    { id: "value", title: "El valor se lee escrito", detail: "La cifra con su unidad al lado de la etiqueta, no solo la posición.", code: "<span>{tip[0]} %</span>" },
    { id: "step", title: "Un paso que tenga sentido", detail: "step de 5 % o de $5.000: nadie arrastra a 47.300.", code: "step={5}" },
    { id: "exact", title: "Exacto va en un campo", detail: "Si el número tiene que ser preciso, Input con su prefijo.", code: "<InputGroupInput inputMode=\"decimal\" />" },
    { id: "touch", title: "Tirador cómodo de tomar", detail: "16 px de tirador con la pista entera respondiendo al toque.", code: "touch-none" },
  ],
  history: [
    MOLDE_HISTORY,
    { date: "20 sep 2026", title: "Nace Slider", body: "Sobre Radix, con uno o dos tiradores; el nombre va al tirador, que es el que tiene el rol." },
  ],
};

/* ── Toggle ────────────────────────────────────────────────────────────────────────────── */

export const toggleMolde: Molde = {
  anatomy: {
    lead: "Un botón que se queda puesto: el mismo control dice si el filtro vale.",
    render: () => (
      <div className="relative flex items-center gap-2 pt-3">
        <Toggle variant="outline" defaultPressed className="relative">
          <ThemaIcon name="filter" />
          Sin confirmar
          <AnatomyPin n={1} className="-left-2 -top-3" />
          <AnatomyPin n={2} className="-right-2 -top-3" />
        </Toggle>
        <span className="relative font-mono text-[11px] text-text-muted">aria-pressed="true"<AnatomyPin n={3} className="-right-6 -top-3" /></span>
      </div>
    ),
    marks: [
      "El icono (opcional): ayuda a reconocerlo; si va solo, el Toggle lleva aria-label.",
      "El texto: nombra el filtro o el ajuste, no el estado.",
      "El estado: data-state=\"on\" pinta el fondo y aria-pressed lo anuncia.",
    ],
  },
  keyboard: [
    { key: "Tab", does: "lleva el foco al Toggle" },
    { key: "Enter / Espacio", does: "lo pone o lo quita" },
  ],
  checks: [
    { id: "icon-name", title: "Solo icono, con nombre", detail: "aria-label con lo que hace, no con el icono.", code: '<Toggle aria-label="Mostrar canceladas">' },
    { id: "label", title: "El texto no cambia al ponerlo", detail: "El nombre es el mismo puesto o quitado; el estado lo dice aria-pressed.", code: "pressed={filters.has(\"mine\")}" },
    { id: "view", title: "Cambia la vista, no un ajuste", detail: "Lo que se guarda y vale para todos va en Switch.", code: "<Switch> para ajustes" },
    { id: "size", title: "Mismo alto que el Button vecino", detail: "sm, default y lg miden 28, 32 y 36 px como los botones.", code: 'size="sm"' },
    { id: "contrast", title: "Puesto se distingue de quitado", detail: "Fondo y texto en primario; no dependas solo del color del borde.", code: "data-[state=on]:bg-primary/10" },
  ],
  history: [
    MOLDE_HISTORY,
    { date: "22 sep 2026", title: "Nace Toggle", body: "Con alturas iguales a Button para mezclarlos en la misma barra." },
  ],
};

/* ── ToggleGroup ───────────────────────────────────────────────────────────────────────── */

export const toggleGroupMolde: Molde = {
  anatomy: {
    lead: "El grupo pone variante y tamaño; los ítems se pegan y solo los extremos llevan radio.",
    render: () => (
      <div className="relative pt-4">
        <AnatomyPin n={1} className="-left-3 top-0" />
        <ToggleGroup type="single" variant="outline" defaultValue="week" aria-label="Vista">
          <ToggleGroupItem value="day">Día</ToggleGroupItem>
          <ToggleGroupItem value="week" className="relative">Semana<AnatomyPin n={2} className="-top-3 left-1/2 -translate-x-1/2" /></ToggleGroupItem>
          <ToggleGroupItem value="month" className="relative">Mes<AnatomyPin n={3} className="-right-2 -top-3" /></ToggleGroupItem>
        </ToggleGroup>
      </div>
    ),
    marks: [
      "ToggleGroup: role=\"group\" con aria-label; fija variant y size para todos.",
      "El ítem elegido: data-state=\"on\" y aria-pressed (o aria-checked en single).",
      "Los extremos conservan el radio; entre ítems el borde se solapa un píxel.",
    ],
  },
  keyboard: [
    { key: "Tab", does: "entra al grupo por un solo ítem y sale de él" },
    { key: "Flechas", does: "mueven el foco entre los ítems" },
    { key: "Inicio / Fin", does: "van al primero o al último" },
    { key: "Enter / Espacio", does: "ponen o quitan el ítem enfocado" },
  ],
  checks: [
    { id: "name", title: "El grupo tiene nombre", detail: "aria-label dice qué se elige: la vista, los días…", code: '<ToggleGroup aria-label="Días de trabajo">' },
    { id: "items", title: "Ítems de letra o icono, con nombre", detail: "«L», «M» o un icono solos no se entienden: aria-label con el nombre entero.", code: '<ToggleGroupItem value="mon" aria-label="lunes">L</ToggleGroupItem>' },
    { id: "type", title: "single o multiple, a propósito", detail: "Vista: single y controlado para que no quede vacío. Días: multiple.", code: 'type="multiple"' },
    { id: "group-props", title: "Variante y tamaño en el grupo", detail: "No los repitas en cada ítem; los hereda por contexto.", code: '<ToggleGroup variant="outline" size="sm">' },
    { id: "contrast", title: "El elegido se ve sin color", detail: "En segmented el elegido sube con sombra y texto en negrita, no solo cambia de tono.", code: 'variant="segmented"' },
  ],
  history: [
    MOLDE_HISTORY,
    { date: "22 sep 2026", title: "Nace ToggleGroup", body: "Variante y tamaño por contexto; ítems pegados con el borde solapado." },
  ],
};

/* ── InputGroup ────────────────────────────────────────────────────────────────────────── */

export const inputGroupMolde: Molde = {
  anatomy: {
    lead: "Un marco que pone el borde y el foco; dentro, el campo y lo que va pegado a él.",
    render: () => (
      <div className="relative w-[280px] pt-4">
        <InputGroup>
          <InputGroupAddon className="relative"><ThemaIcon name="search" /><AnatomyPin n={1} className="-top-6 left-1" /></InputGroupAddon>
          <InputGroupInput defaultValue="Julián" aria-label="Buscar cliente" />
          <InputGroupAddon align="inline-end" className="relative">
            <InputGroupText className="tabular-nums">1</InputGroupText>
            <InputGroupButton size="icon-xs" aria-label="Borrar la búsqueda"><ThemaIcon name="close" /></InputGroupButton>
            <AnatomyPin n={3} className="-top-6 left-0" />
            <AnatomyPin n={4} className="-top-6 right-0" />
          </InputGroupAddon>
        </InputGroup>
        <AnatomyPin n={2} className="left-1/2 top-0 -translate-x-1/2" />
      </div>
    ),
    marks: [
      "InputGroupAddon al inicio: icono o prefijo; tocarlo enfoca el campo.",
      "InputGroupInput: el campo de verdad, sin borde propio; el borde y el foco los pinta el grupo.",
      "InputGroupText: unidades, contadores, sufijos. No se borran al editar.",
      "InputGroupButton: una acción del propio campo (borrar, mostrar, copiar), con aria-label.",
    ],
  },
  keyboard: [
    { key: "Tab", does: "va del campo al botón del grupo, si lo hay" },
    { key: "Shift + Tab", does: "vuelve al campo" },
    { key: "Enter / Espacio", does: "activan el botón que tiene el foco" },
  ],
  checks: [
    { id: "name", title: "El campo tiene nombre", detail: "Un Label con htmlFor o aria-label; el icono no lo nombra.", code: '<InputGroupInput aria-label="Buscar cliente" />' },
    { id: "button", title: "El botón de icono, con nombre", detail: "Borrar o mostrar dicen qué hacen.", code: '<InputGroupButton aria-label="Borrar la búsqueda">' },
    { id: "unit", title: "La unidad fuera del valor", detail: "El $ o los min en InputGroupText; el valor es solo el número.", code: "<InputGroupText>$</InputGroupText>" },
    { id: "invalid", title: "El error en el campo", detail: "aria-invalid en el input; el grupo entero se pone en rojo.", code: "<InputGroupInput aria-invalid />" },
    { id: "focus", title: "El foco se ve en el marco", detail: "El anillo rodea todo el grupo, no solo el texto.", code: "has-[…:focus-visible]:ring-2" },
  ],
  history: [
    MOLDE_HISTORY,
    { date: "20 sep 2026", title: "Nace InputGroup", body: "Complementos al inicio y al final, con el borde y el foco en el marco." },
  ],
};

/* ── Label ─────────────────────────────────────────────────────────────────────────────── */

export const labelMolde: Molde = {
  anatomy: {
    lead: "Un <label> de verdad: nombra el control y amplía el área que se toca.",
    render: () => (
      <div className="relative flex w-[260px] flex-col gap-1.5 pt-3">
        <Label htmlFor="lb2-a-phone" className="relative w-fit pr-7">
          Celular<span className="ml-0.5 text-destructive-text" aria-hidden="true">*</span>
          <AnatomyPin n={1} className="-left-3 -top-4" />
          <AnatomyPin n={2} className="right-0 -top-2" />
        </Label>
        <div className="relative">
          <Input id="lb2-a-phone" inputMode="tel" defaultValue="300 123 4567" required aria-describedby="lb2-a-hint" />
          <AnatomyPin n={3} className="-right-2 -top-2" />
        </div>
        <p id="lb2-a-hint" className="text-xs text-text-muted">Le llega el recordatorio de la cita.</p>
      </div>
    ),
    marks: [
      "El texto: nombra el dato, corto y sin dos puntos.",
      "El asterisco de obligatorio: aria-hidden; lo que cuenta es el required del control.",
      "El control enlazado: htmlFor de la etiqueta = id del control.",
    ],
  },
  checks: [
    { id: "for", title: "Siempre con htmlFor", detail: "Sin enlace el control queda sin nombre y tocar el texto no hace nada.", code: '<Label htmlFor="phone">Celular</Label><Input id="phone" />' },
    { id: "short", title: "Corta y sin dos puntos", detail: "La instrucción va como ayuda debajo, enlazada con aria-describedby.", code: 'aria-describedby="phone-hint"' },
    { id: "required", title: "Obligatorio en el control", detail: "El asterisco es visual; required o aria-required lo dice al lector.", code: "<Input required />" },
    { id: "peer", title: "Se atenúa con el control", detail: "Pon el control antes (peer) para que peer-disabled la apague.", code: '<Checkbox className="peer" /><Label>' },
    { id: "contrast", title: "Texto principal, no apagado", detail: "La etiqueta va en el color de texto, no en el muted de la ayuda.", code: "text-sm font-medium" },
  ],
  history: [
    MOLDE_HISTORY,
    { date: "20 sep 2026", title: "Nace Label", body: "Un <label> con el tamaño del sistema que se atenúa con su control." },
  ],
};

/* ── Kbd ───────────────────────────────────────────────────────────────────────────────── */

export const kbdMolde: Molde = {
  anatomy: {
    lead: "Un <kbd> dentro de otro: la combinación es un grupo y cada tecla, la suya.",
    render: () => (
      <div className="relative px-4 pt-5">
        <AnatomyPin n={1} className="left-0 top-0" />
        <KbdGroup className="rounded-lg border border-dashed border-border px-2 py-1.5">
          <span className="relative"><Kbd>⌘</Kbd><AnatomyPin n={2} className="-left-2 -top-5" /></span>
          <Kbd>K</Kbd>
        </KbdGroup>
        <AnatomyPin n={3} className="left-[52%] top-12" />
      </div>
    ),
    marks: [
      "KbdGroup: un <kbd> que contiene otros, la forma de HTML de «a la vez».",
      "Kbd: una tecla, con borde inferior marcado como una tecla física.",
      "El separador: «+» o «luego», fuera del árbol accesible.",
    ],
  },
  checks: [
    { id: "one", title: "Una tecla por Kbd", detail: "Ctrl, ⇧ y N en tres; nunca «Ctrl+Shift+N» en uno.", code: "<KbdGroup><Kbd>Ctrl</Kbd><Kbd>⇧</Kbd><Kbd>N</Kbd></KbdGroup>" },
    { id: "real", title: "El atajo existe", detail: "Si el Kbd lo anuncia, la pantalla tiene que entenderlo.", code: "if (event.key === \"n\") openNewAppointment()" },
    { id: "hint", title: "Acompaña, no nombra", detail: "El botón dice su acción; el atajo es una pista al lado.", code: '<Button>Buscar<Kbd>⌘K</Kbd></Button>' },
    { id: "platform", title: "La tecla del sistema que toca", detail: "⌘ en Mac, Ctrl en Windows: no mezcles los dos en la misma lista.", code: "{isMac ? \"⌘\" : \"Ctrl\"}" },
    { id: "contrast", title: "Legible a 11 px", detail: "Texto secundario sobre surface-subtle; mídelo en oscuro también.", code: "text-text-secondary" },
  ],
  history: [
    MOLDE_HISTORY,
    { date: "22 sep 2026", title: "Nace Kbd", body: "Tecla en <kbd> real y KbdGroup con el separador oculto al lector." },
  ],
};
