import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { DocVisual } from "../../types";
import { AnatomyPin, MOLDE_HISTORY } from "./selectionVisuals2";

/**
 * Lo que el molde de Botón añade a las fichas de formulario (Input, Textarea, Select, Checkbox y
 * Switch): tipos, anatomía, teclado, lista propia e historial. `formVisuals.tsx` lo mezcla.
 */

type Molde = Omit<DocVisual, "states" | "inAction" | "rules">;

const FIELD = "flex w-full max-w-[260px] flex-col gap-1.5";

/* ── Input ─────────────────────────────────────────────────────────────────────────────── */

export const inputMolde: Molde = {
  anatomy: {
    lead: "El campo no viene solo: etiqueta encima, el valor dentro y la ayuda o el error debajo.",
    render: () => (
      <div className={`relative ${FIELD} pt-3`}>
        <Label htmlFor="in2-a-mail" className="relative w-fit pr-6">Correo<AnatomyPin n={1} className="right-0 -top-2" /></Label>
        <div className="relative">
          <Input id="in2-a-mail" placeholder="nombre@correo.com" aria-describedby="in2-a-hint" />
          <AnatomyPin n={2} className="-right-2 -top-2" />
          <AnatomyPin n={3} className="left-24 top-2.5" />
        </div>
        <p id="in2-a-hint" className="relative w-fit pr-6 text-xs text-text-muted">Para enviarle el recibo.<AnatomyPin n={4} className="right-0 -top-1" /></p>
      </div>
    ),
    marks: [
      "Label con htmlFor: el nombre del campo, siempre a la vista.",
      "El Input: 40 px de alto, borde que pasa al primario con el foco y al rojo con aria-invalid.",
      "El placeholder: un ejemplo del formato, nunca la etiqueta.",
      "La ayuda o el error, enlazados con aria-describedby.",
    ],
  },
  keyboard: [
    { key: "Tab / Shift + Tab", does: "entra y sale del campo" },
    { key: "Enter", does: "envía el formulario que lo contiene" },
  ],
  checks: [
    { id: "label", title: "Etiqueta fuera del campo", detail: "Label con htmlFor; el placeholder solo da un ejemplo.", code: '<Label htmlFor="phone">Celular</Label><Input id="phone" />' },
    { id: "mode", title: "El teclado que toca", detail: "inputMode y type según el dato: tel, correo, decimal.", code: 'inputMode="tel" autoComplete="tel"' },
    { id: "error", title: "El error dice qué arreglar", detail: "aria-invalid y una frase concreta debajo, enlazada.", code: '<Input aria-invalid aria-describedby="phone-error" />' },
    { id: "disabled", title: "Deshabilitado explica por qué", detail: "Una ayuda debajo dice quién lo cambia o qué falta.", code: '<Input disabled aria-describedby="mail-hint" />' },
    { id: "contrast", title: "Placeholder legible", detail: "muted-foreground sobre surface llega a 4,5:1; mídelo arriba.", code: "placeholder:text-muted-foreground" },
  ],
  history: [
    MOLDE_HISTORY,
    { date: "20 sep 2026", title: "Nace Input", body: "Campo de 40 px con foco en el primario y error con aria-invalid." },
  ],
};

/* ── Textarea ──────────────────────────────────────────────────────────────────────────── */

export const textareaMolde: Molde = {
  variants: {
    layout: "wide",
    title: "Tipos",
    lead: "El mismo Textarea; cambia cuánto se espera que escriban. Toca uno.",
    items: [
      { id: "note", label: "Nota", note: "Lo que el barbero debe saber, sin límite estricto.", code: '<Textarea placeholder="Alergias, preferencias…" />', render: () => <div className={FIELD}><Label htmlFor="ta2-v-note">Notas</Label><Textarea id="ta2-v-note" placeholder="Alergias, preferencias, lo que el barbero debe saber" /></div> },
      { id: "short", label: "Corta", note: "Una o dos frases: baja la altura con min-h.", code: '<Textarea className="min-h-[72px]" />', render: () => <div className={FIELD}><Label htmlFor="ta2-v-short">Motivo de la cancelación</Label><Textarea id="ta2-v-short" className="min-h-[72px]" defaultValue="El cliente tuvo un viaje." /></div> },
      { id: "counter", label: "Con contador", note: "maxLength y los caracteres que quedan debajo, a la derecha.", code: '<Textarea maxLength={160} aria-describedby="note-count" />\n<span id="note-count">{160 - text.length}</span>', render: () => <div className={FIELD}><Label htmlFor="ta2-v-count">Mensaje del SMS</Label><Textarea id="ta2-v-count" className="min-h-[88px]" maxLength={160} defaultValue="Hola Santiago, te esperamos mañana a las 10:30 con Mateo." aria-describedby="ta2-v-count-left" /><span id="ta2-v-count-left" className="self-end text-xs tabular-nums text-text-muted">103</span></div> },
    ],
  },
  anatomy: {
    lead: "Como el Input, pero alto: 120 px de partida y crece con el contenido que se espera.",
    render: () => (
      <div className={`relative ${FIELD} pt-3`}>
        <Label htmlFor="ta2-a" className="relative w-fit pr-6">Nota para el barbero<AnatomyPin n={1} className="right-0 -top-2" /></Label>
        <div className="relative">
          <Textarea id="ta2-a" className="min-h-[96px]" defaultValue="Prefiere la máquina en 2 a los lados." aria-describedby="ta2-a-hint" />
          <AnatomyPin n={2} className="-right-2 -top-2" />
        </div>
        <div className="relative flex justify-between text-xs">
          <span id="ta2-a-hint" className="text-text-muted">La ve Mateo al abrir la cita.</span>
          <span className="tabular-nums text-text-muted">123</span>
          <AnatomyPin n={3} className="-right-6 -top-0.5" />
        </div>
      </div>
    ),
    marks: [
      "Label con htmlFor: el nombre del campo.",
      "El área: varias líneas; su alto dice cuánto se espera.",
      "Ayuda y contador debajo, enlazados con aria-describedby.",
    ],
  },
  keyboard: [
    { key: "Enter", does: "salta de línea (no envía el formulario)" },
    { key: "Tab / Shift + Tab", does: "sale del área hacia el siguiente o el anterior" },
  ],
  checks: [
    { id: "label", title: "Con su etiqueta", detail: "Label con htmlFor o aria-label en las notas sueltas.", code: '<Textarea aria-label="Nota para el barbero" />' },
    { id: "height", title: "Alto según lo que se espera", detail: "Una frase: min-h-[72px]; una nota: el alto de partida.", code: 'className="min-h-[72px]"' },
    { id: "limit", title: "El límite se ve antes de llegar", detail: "maxLength con contador; avisa en ámbar al quedar 20.", code: "maxLength={160}" },
    { id: "error", title: "El error, en texto", detail: "aria-invalid y la frase debajo, como en Input.", code: "<Textarea aria-invalid />" },
    { id: "one-line", title: "Una línea es un Input", detail: "Nombre, celular o correo nunca van en Textarea.", code: "<Input> para una línea" },
  ],
  history: [
    MOLDE_HISTORY,
    { date: "20 sep 2026", title: "Nace Textarea", body: "Con el mismo borde, foco y error que Input." },
  ],
};

/* ── Select ────────────────────────────────────────────────────────────────────────────── */

const BARBERS = ["Mateo Ruiz", "Daniela Osorio", "Camilo Vargas"] as const;

export const selectMolde: Molde = {
  variants: {
    layout: "wide",
    title: "Tipos",
    lead: "Una opción entre muchas, escondida hasta abrir. Toca uno y ábrelo.",
    items: [
      { id: "simple", label: "Simple", note: "La lista plana: barbero, sucursal, duración larga.", code: '<Select>\n  <SelectTrigger><SelectValue placeholder="Elige un barbero" /></SelectTrigger>\n  <SelectContent><SelectItem value="mateo">Mateo Ruiz</SelectItem>…</SelectContent>\n</Select>', render: () => <Select defaultValue="Mateo Ruiz"><SelectTrigger className="w-[200px]" aria-label="Barbero"><SelectValue /></SelectTrigger><SelectContent>{BARBERS.map((name) => <SelectItem key={name} value={name}>{name}</SelectItem>)}</SelectContent></Select> },
      { id: "groups", label: "Con grupos", note: "SelectGroup y SelectLabel ordenan una lista larga por sucursal.", code: '<SelectGroup>\n  <SelectLabel>Sucursal Norte</SelectLabel>\n  <SelectItem value="…">…</SelectItem>\n</SelectGroup>\n<SelectSeparator />', render: () => <Select defaultValue="Daniela Osorio"><SelectTrigger className="w-[200px]" aria-label="Barbero"><SelectValue /></SelectTrigger><SelectContent><SelectGroup><SelectLabel>Sucursal Norte</SelectLabel><SelectItem value="Daniela Osorio">Daniela Osorio</SelectItem><SelectItem value="Camilo Vargas">Camilo Vargas</SelectItem></SelectGroup><SelectSeparator /><SelectGroup><SelectLabel>Sucursal Centro</SelectLabel><SelectItem value="Mateo Ruiz">Mateo Ruiz</SelectItem></SelectGroup></SelectContent></Select> },
      { id: "placeholder", label: "Sin elegir", note: "El placeholder invita; no hay opción elegida por defecto.", code: '<SelectValue placeholder="Elige un servicio" />', render: () => <Select><SelectTrigger className="w-[200px]" aria-label="Servicio"><SelectValue placeholder="Elige un servicio" /></SelectTrigger><SelectContent>{["Corte clásico", "Arreglo de barba", "Corte + barba"].map((name) => <SelectItem key={name} value={name}>{name}</SelectItem>)}</SelectContent></Select> },
    ],
  },
  anatomy: {
    lead: "Cerrado es un botón con el valor; abierto, una lista que marca la elegida a la derecha.",
    render: () => (
      <div className="relative flex flex-col gap-1.5 pt-3">
        <Label className="relative w-fit pr-6">Barbero<AnatomyPin n={1} className="right-0 -top-2" /></Label>
        <div className="relative">
          <Select defaultValue="Mateo Ruiz"><SelectTrigger className="w-[220px]" aria-label="Barbero"><SelectValue /></SelectTrigger><SelectContent>{BARBERS.map((name) => <SelectItem key={name} value={name}>{name}</SelectItem>)}</SelectContent></Select>
          <AnatomyPin n={2} className="-left-7 top-1/2 -translate-y-1/2" />
          <AnatomyPin n={3} className="-right-2 -top-2" />
        </div>
        <ul aria-hidden="true" className="relative mt-1 w-[220px] rounded-xl border border-border/60 bg-popover p-1 text-sm shadow-drawer">
          {BARBERS.map((name, index) => (
            <li key={name} className={`flex items-center justify-between rounded-sm px-2.5 py-2 ${index === 0 ? "bg-accent text-accent-foreground" : "text-text-primary"}`}>
              {name}
              {index === 0 && <ThemaIcon name="check" className="size-4" />}
            </li>
          ))}
          <AnatomyPin n={4} className="-right-2 top-1" />
        </ul>
      </div>
    ),
    marks: [
      "Label (o aria-label en el trigger): el nombre de lo que se elige.",
      "SelectValue: la opción elegida o el placeholder.",
      "SelectTrigger con su flecha, que gira al abrir.",
      "SelectContent: la lista; la elegida lleva el check a la derecha y la píldora sigue al foco.",
    ],
  },
  keyboard: [
    { key: "Enter / Espacio / ↓", does: "abren la lista desde el trigger" },
    { key: "Flechas", does: "recorren las opciones" },
    { key: "Una letra", does: "salta a la opción que empieza por ella" },
    { key: "Enter", does: "elige la opción enfocada y cierra" },
    { key: "Escape", does: "cierra sin cambiar el valor" },
  ],
  checks: [
    { id: "name", title: "El trigger tiene nombre", detail: "Un Label o aria-label: «Barbero», no «Elige».", code: '<SelectTrigger aria-label="Barbero">' },
    { id: "count", title: "De seis opciones en adelante", detail: "Con menos, RadioGroup o SegmentedControl: se ven sin abrir.", code: "<SegmentedControl> si son 2–4" },
    { id: "placeholder", title: "Sin elegida a la fuerza", detail: "Si la persona tiene que decidir, placeholder y sin defaultValue.", code: '<SelectValue placeholder="Elige un barbero" />' },
    { id: "error", title: "El error en el trigger", detail: "aria-invalid y la frase debajo.", code: "<SelectTrigger aria-invalid />" },
    { id: "long", title: "Listas largas, con buscador", detail: "Pasadas unas 15 opciones, SearchableSelect con búsqueda.", code: "<SearchableSelect> para 15+" },
  ],
  history: [
    MOLDE_HISTORY,
    { date: "20 sep 2026", title: "Nace Select", body: "Sobre Radix, con el check a la derecha y la píldora compartida de FluidHighlight." },
  ],
};

/* ── Checkbox ──────────────────────────────────────────────────────────────────────────── */

function CheckLine({ id, label, hint, checked }: { id: string; label: string; hint?: string; checked?: boolean | "indeterminate" }) {
  return (
    <div className="flex items-start gap-2.5">
      <Checkbox id={id} defaultChecked={checked} className="mt-0.5" />
      <div className="flex flex-col">
        <Label htmlFor={id} className="leading-5">{label}</Label>
        {hint && <span className="text-xs text-text-muted">{hint}</span>}
      </div>
    </div>
  );
}

function AllServices() {
  const [picked, setPicked] = React.useState<ReadonlySet<string>>(new Set(["cut", "beard"]));
  const items = [{ id: "cut", name: "Corte clásico" }, { id: "beard", name: "Arreglo de barba" }, { id: "wash", name: "Lavado" }];
  const all = picked.size === items.length;
  const flip = (id: string) => setPicked((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  });
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center gap-2.5">
        <Checkbox id="cb2-v-all" checked={all ? true : picked.size ? "indeterminate" : false} onCheckedChange={() => setPicked(all ? new Set() : new Set(items.map((item) => item.id)))} />
        <Label htmlFor="cb2-v-all">Todos los servicios</Label>
      </div>
      {items.map((item) => (
        <div key={item.id} className="flex items-center gap-2.5 pl-6">
          <Checkbox id={`cb2-v-${item.id}`} checked={picked.has(item.id)} onCheckedChange={() => flip(item.id)} />
          <Label htmlFor={`cb2-v-${item.id}`}>{item.name}</Label>
        </div>
      ))}
    </div>
  );
}

export const checkboxMolde: Molde = {
  variants: {
    layout: "wide",
    title: "Tipos",
    lead: "Un sí o no que se guarda después, solo o en lista. Toca uno.",
    items: [
      { id: "single", label: "Sola", note: "Un permiso o una confirmación, con la frase entera tocable.", code: '<Checkbox id="sms" /><Label htmlFor="sms">Enviar recordatorio por SMS</Label>', render: () => <CheckLine id="cb2-v-single" label="Enviar recordatorio por SMS" checked /> },
      { id: "hint", label: "Con descripción", note: "Una línea debajo dice qué implica marcarla.", code: '<Label htmlFor="vip">Cliente frecuente</Label>\n<span className="text-xs text-text-muted">…</span>', render: () => <CheckLine id="cb2-v-hint" label="Cliente frecuente" hint="Aparece primero en la búsqueda." /> },
      { id: "group", label: "Grupo con «todos»", note: "La de arriba queda parcial (indeterminate) si solo hay algunas.", code: '<Checkbox checked={all ? true : some ? "indeterminate" : false} />', render: () => <AllServices /> },
    ],
  },
  anatomy: {
    lead: "Un cuadro de 16 px que se marca y la etiqueta que amplía el área que se toca.",
    render: () => (
      <div className="relative pt-4">
        <div className="flex items-start gap-2.5">
          <span className="relative mt-0.5"><Checkbox id="cb2-a" defaultChecked /><AnatomyPin n={1} className="-left-3 -top-5" /><AnatomyPin n={2} className="left-3 -top-5" /></span>
          <div className="flex flex-col">
            <Label htmlFor="cb2-a" className="relative w-fit pr-6 leading-5">Acepta recibir recordatorios<AnatomyPin n={3} className="right-0 -top-2" /></Label>
            <span className="relative w-fit pr-6 text-xs text-text-muted">Le llegará un aviso 24 h antes.<AnatomyPin n={4} className="right-0 -top-1" /></span>
          </div>
        </div>
      </div>
    ),
    marks: [
      "El cuadro: role=\"checkbox\" con aria-checked (true, false o mixed).",
      "La marca: un check o, en parcial, un guion; nunca un check para «algunos».",
      "Label con htmlFor: el nombre y el área que se toca.",
      "La descripción (opcional), debajo de la etiqueta.",
    ],
  },
  keyboard: [
    { key: "Tab", does: "lleva el foco a la casilla" },
    { key: "Espacio", does: "la marca o la desmarca" },
  ],
  checks: [
    { id: "label", title: "La frase se toca", detail: "Label con htmlFor; 16 px solos son un blanco diminuto.", code: '<Checkbox id="sms" /><Label htmlFor="sms">' },
    { id: "mixed", title: "Parcial con su marca", detail: "checked=\"indeterminate\" pinta el guion y anuncia «mixto».", code: 'checked="indeterminate"' },
    { id: "later", title: "Se guarda después", detail: "Si actúa en el acto, es un Switch.", code: "<Switch> si cambia ya" },
    { id: "positive", title: "En positivo", detail: "«Enviar recordatorio», no «No enviar recordatorio».", code: '<Label>Enviar recordatorio</Label>' },
    { id: "disabled", title: "Deshabilitada explica por qué", detail: "Una ayuda debajo: «Conecta WhatsApp en Configuración».", code: "<Checkbox disabled />" },
  ],
  history: [
    MOLDE_HISTORY,
    { date: "20 sep 2026", title: "Nace Checkbox", body: "Sobre Radix, con guion propio para el estado parcial." },
  ],
};

/* ── Switch ────────────────────────────────────────────────────────────────────────────── */

export const switchMolde: Molde = {
  variants: {
    layout: "wide",
    title: "Tipos",
    lead: "Un ajuste que vale en el acto. Cambia dónde va la etiqueta. Toca uno.",
    items: [
      { id: "inline", label: "Con etiqueta", note: "El interruptor delante y el nombre del ajuste al lado.", code: '<Switch id="online" /><Label htmlFor="online">Agenda online</Label>', render: () => <div className="flex items-center gap-3"><Switch id="sw2-v-inline" defaultChecked /><Label htmlFor="sw2-v-inline">Agenda online</Label></div> },
      { id: "row", label: "Fila de ajuste", note: "En Configuración: etiqueta y descripción a la izquierda, el Switch al final.", code: '<div className="flex justify-between">\n  <Label htmlFor="reminder">Recordatorio 24 h antes</Label>\n  <Switch id="reminder" />\n</div>', render: () => <div className="flex w-full max-w-[280px] items-center justify-between gap-4"><span className="flex flex-col gap-0.5"><Label htmlFor="sw2-v-row">Recordatorio 24 h antes</Label><span className="text-xs text-text-muted">Baja las ausencias.</span></span><Switch id="sw2-v-row" defaultChecked /></div> },
      { id: "table", label: "En una tabla", note: "size=\"sm\" y aria-label con la fila: «Activar Corte clásico».", code: '<Switch size="sm" aria-label="Activar Corte clásico" />', render: () => <div className="flex w-full max-w-[260px] items-center justify-between gap-3 text-sm"><span className="text-text-primary">Corte clásico</span><Switch size="sm" defaultChecked aria-label="Activar Corte clásico" /></div> },
    ],
  },
  anatomy: {
    lead: "Una pista que se pinta de verde y un tirador que se desliza; la etiqueta nombra el ajuste.",
    render: () => (
      <div className="relative flex items-center gap-3 pt-4">
        <span className="relative"><Switch id="sw2-a" defaultChecked /><AnatomyPin n={1} className="-left-3 -top-5" /><AnatomyPin n={2} className="right-0 -top-5" /></span>
        <Label htmlFor="sw2-a" className="relative pr-6">Pedir reseña al terminar<AnatomyPin n={3} className="right-0 -top-2" /></Label>
      </div>
    ),
    marks: [
      "La pista: verde encendida, gris apagada. role=\"switch\" con aria-checked.",
      "El tirador: se desliza solo con transform.",
      "Label con htmlFor: el nombre de lo que se enciende, no «Sí/No».",
    ],
  },
  keyboard: [
    { key: "Tab", does: "lleva el foco al interruptor" },
    { key: "Espacio / Enter", does: "lo enciende o lo apaga" },
  ],
  checks: [
    { id: "name", title: "Nombra lo que se enciende", detail: "La etiqueta es el ajuste; el estado lo dice el interruptor.", code: '<Label htmlFor="reminder">Recordatorio 24 h antes</Label>' },
    { id: "now", title: "Vale en el acto", detail: "Sin botón «Guardar» detrás; si espera a guardar, es Checkbox.", code: "onCheckedChange={save}" },
    { id: "table", title: "En tablas, con la fila en el nombre", detail: "aria-label con el nombre de la fila, no «Activo».", code: 'aria-label="Activar Corte clásico"' },
    { id: "feedback", title: "Si falla, vuelve atrás", detail: "Al fallar el guardado, el interruptor regresa y se avisa.", code: "toast.error(\"No se pudo guardar\")" },
    { id: "contrast", title: "Apagado se distingue", detail: "La pista gris contra el fondo llega a 3:1 en claro y oscuro.", code: "data-[state=unchecked]:bg-input" },
  ],
  history: [
    { date: "22 dic 2026", title: "Verde también en la app", body: "Encendido usa el verde de éxito en la web y en el teléfono. Antes la app usaba el color principal del tema." },
    MOLDE_HISTORY,
    { date: "20 sep 2026", title: "Nace Switch", body: "Dos tamaños; verde encendido y el tirador que se desliza." },
  ],
};
