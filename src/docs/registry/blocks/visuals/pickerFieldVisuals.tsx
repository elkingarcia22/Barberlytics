import * as React from "react";
import { PickerField, PickerList, type PickerOption } from "@/components/blocks";
import { PanelField, PanelQuestion } from "@/components/panel";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { RadioCardGroup } from "@/components/selection";
import { ThemaIcon } from "@/icons";
import type { DocVisual } from "../../types";
import { Miniature, Pinned } from "../../layout/visuals/shared";
import { Face, noop } from "./faces";

/** La ficha de PickerField: el barbero, los servicios y el cliente de una cita, elegidos en su sitio. */

const face = (initials: string) => (
  <Avatar>
    <AvatarFallback>{initials}</AvatarFallback>
  </Avatar>
);
export const BARBERS: readonly PickerOption[] = [
  { id: "mateo", label: "Mateo Ruiz", detail: "Senior · libre a las 3:00 p. m.", leading: face("MR") },
  { id: "andres", label: "Andrés Beltrán", detail: "Master · libre a las 4:30 p. m.", leading: face("AB") },
];
export const SERVICES: readonly PickerOption[] = [
  { id: "cut", label: "Corte", detail: "45 min · $ 45.000" },
  { id: "beard", label: "Barba", detail: "30 min · $ 23.000" },
  { id: "brow", label: "Cejas", detail: "15 min · $ 12.000" },
];
const PRICE: Readonly<Record<string, number>> = { cut: 45, beard: 23, brow: 12 };
const CLIENTS: readonly PickerOption[] = [
  { id: "julian", label: "Julián Torres", detail: "Frecuente · 300 123 45 67", leading: face("JT") },
  { id: "felipe", label: "Felipe Moreno", detail: "Nuevo · 301 555 12 34", leading: face("FM") },
];
const SEARCH = { placeholder: "Nombre, celular o correo", empty: (query: string) => `Nadie coincide con «${query}»` };
const BARBER_FIELD = { eyebrow: "Barbero", value: "Mateo Ruiz", detail: "Senior", leading: face("MR"), round: true } as const;
const EMPTY_FIELD = { eyebrow: "Barbero", value: "", placeholder: "Elige un barbero", icon: "users", round: true } as const;
const BARBER_LIST = { title: "¿Con quién?", options: BARBERS, value: "mateo", onPick: noop } as const;
const SUMMARY = { label: "2 servicios · 75 min", value: "$ 68.000" };
const DONE = { label: "Listo", onClick: noop };

function Stack({ children }: { children: React.ReactNode }) {
  return <div className="flex w-[380px] flex-col gap-2 text-left">{children}</div>;
}

const CLOSED = <Stack><PickerField field={BARBER_FIELD} open={false} onOpenChange={noop} list={BARBER_LIST} /></Stack>;
const OPEN = <Stack><PickerField field={BARBER_FIELD} open onOpenChange={noop} list={BARBER_LIST} /></Stack>;
/** El buscador toma el foco al abrirse: en las miniaturas se dibuja la lista sin él para no llevarse el de la página. */
const MANY = <Stack><PickerList multiple title="¿Qué se va a hacer?" description="Puedes elegir varios" options={SERVICES} value={["cut", "beard"]} onPick={noop} onClose={noop} summary={SUMMARY} done={DONE} /></Stack>;

/** Dos campos de una cita: al elegir uno se abre el que sigue. */
export function PickerScene({ search = false }: { search?: boolean }) {
  const [open, setOpen] = React.useState<"client" | "services" | "barber" | null>(null);
  const [client, setClient] = React.useState<string | null>(null);
  const [services, setServices] = React.useState<readonly string[]>([]);
  const [barber, setBarber] = React.useState<string | null>(null);
  const fieldOf = (id: "client" | "services" | "barber") => ({ open: open === id, onOpenChange: (next: boolean) => setOpen(next ? id : null) });
  const person = CLIENTS.find((item) => item.id === client);
  const who = BARBERS.find((item) => item.id === barber);
  const total = services.reduce((sum, id) => sum + PRICE[id], 0);
  return (
    <div className="flex w-full max-w-sm flex-col gap-2 text-left">
      {search && (
        <PickerField
          field={{ eyebrow: "Cliente", value: person?.label ?? "", placeholder: "Elige al cliente", detail: person?.detail, leading: person?.leading, icon: "users", round: true }}
          {...fieldOf("client")}
          list={{ title: "¿Quién viene?", options: CLIENTS, value: client, search: SEARCH, onPick: (id) => { setClient(id); setOpen("services"); }, footer: <Button variant="outline" className="flex-1"><ThemaIcon name="userAdd" /> Crear cliente</Button> }}
        />
      )}
      <PickerField
        field={{ eyebrow: "Servicios", value: SERVICES.filter((item) => services.includes(item.id)).map((item) => item.label).join(" + "), placeholder: "Elige qué se va a hacer", detail: total > 0 ? `$ ${total}.000` : undefined, icon: "scissors" }}
        {...fieldOf("services")}
        list={{
          multiple: true,
          title: "¿Qué se va a hacer?",
          options: SERVICES,
          value: services,
          onPick: (id) => setServices((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id])),
          summary: { label: services.length === 1 ? "1 servicio" : `${services.length} servicios`, value: `$ ${total}.000` },
          done: { label: "Listo", disabled: services.length === 0, onClick: () => setOpen(barber ? null : "barber") },
        }}
      />
      <PickerField
        field={{ eyebrow: "Barbero", value: who?.label ?? "", placeholder: "Elige un barbero", detail: who?.detail, leading: who?.leading, icon: "users", round: true }}
        {...fieldOf("barber")}
        list={{ title: "¿Con quién?", options: BARBERS, value: barber, onPick: (id) => { setBarber(id); setOpen(null); } }}
      />
    </div>
  );
}

export const pickerFieldVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Una o varias. La tarjeta se abre con su lista y el panel no cambia de sitio.",
    items: [
      { id: "one", label: "Una", note: "Tocar una la elige. Quien lo usa decide si se cierra.", code: '<PickerField field={{ eyebrow: "Barbero", value: "Mateo Ruiz" }} open={open} onOpenChange={setOpen} list={{ title: "¿Con quién?", options: barberos, value, onPick }} />', render: () => <Miniature width={380} height={212} scale={0.6}>{OPEN}</Miniature> },
      { id: "many", label: "Varias", note: "Con lo que va sumando y un botón para terminar.", code: "list={{ multiple: true, options, value: elegidos, onPick: marcar, summary, done }}", render: () => <Miniature width={380} height={342} scale={0.55}>{MANY}</Miniature> },
    ],
  },
  anatomy: {
    lead: "El campo dice qué hay elegido; la lista, entre qué se elige.",
    render: () => (
      <Pinned pins={[{ left: "0%", top: "18%" }, { left: "100%", top: "18%" }, { left: "0%", top: "55%" }]}>
        <Miniature width={380} height={212} scale={0.95}>{OPEN}</Miniature>
      </Pinned>
    ),
    marks: ["Qué es y qué hay elegido, con su foto.", "La flecha: se abre y se cierra en el mismo sitio.", "Cada opción con su foto y lo que ayuda a decidir."],
  },
  cases: {
    items: [
      { id: "footer", label: "Con salida propia", note: "Si no está en la lista, se crea desde ahí.", code: "list={{ …, footer: <Button>Crear cliente</Button> }}", render: () => <Miniature width={380} height={256} scale={0.6}><Stack><PickerList title="¿Quién viene?" options={CLIENTS} value="julian" onPick={noop} onClose={noop} footer={<Button variant="outline" className="flex-1"><ThemaIcon name="userAdd" /> Crear cliente</Button>} /></Stack></Miniature> },
      { id: "custom", label: "Lo que se abre no es una lista", note: "Un calendario o unas notas van como `children`.", code: "<PickerField field={campo} open={open} onOpenChange={setOpen}><InlineList title=\"¿Cuándo?\" onClose={cerrar}><TimeSlotPicker … /></InlineList></PickerField>", render: () => <Miniature width={380} height={74} scale={0.7}><Stack><PickerField field={{ eyebrow: "Día y hora", value: "Hoy · 3:00 p. m.", detail: "45 min", icon: "calendar" }} open={false} onOpenChange={noop} /></Stack></Miniature> },
    ],
  },
  states: {
    items: [
      { id: "empty", label: "Sin elegir", note: "El hueco dice qué hay que hacer.", code: 'field={{ value: "", placeholder: "Elige un barbero" }}', render: () => <Miniature width={380} height={64} scale={0.8}><Stack><PickerField field={EMPTY_FIELD} open={false} onOpenChange={noop} list={BARBER_LIST} /></Stack></Miniature> },
      { id: "chosen", label: "Elegido", render: () => <Miniature width={380} height={74} scale={0.8}>{CLOSED}</Miniature> },
      { id: "open", label: "Abierto", render: () => <Miniature width={380} height={212} scale={0.65}>{OPEN}</Miniature> },
      { id: "locked", label: "Con candado", note: "No abre y dice por qué al pasar el cursor.", code: 'field={{ …, locked: true, lockedHint: "Solo puedes agendar en tu columna" }}', render: () => <Miniature width={380} height={74} scale={0.8}><Stack><PickerField field={{ ...BARBER_FIELD, locked: true, lockedHint: "Solo puedes agendar en tu columna" }} open={false} onOpenChange={noop} list={BARBER_LIST} /></Stack></Miniature> },
    ],
  },
  inAction: { lead: "Los servicios y el barbero de una cita. Al terminar uno se abre el que falta.", hint: "Elige un servicio y toca «Listo»", render: () => <PickerScene /> },
  rules: [
    {
      title: "Se elige en su sitio",
      bad: { note: "Todas las opciones a la vista en cada pregunta: el panel se hace eterno.", render: () => <Miniature width={420} height={664} scale={0.5}><Face title="Crear cita"><PanelQuestion title="¿Con quién?"><RadioCardGroup options={BARBERS.map((item) => ({ value: item.id, label: item.label, description: item.detail }))} value="mateo" onChange={noop} /></PanelQuestion><PanelQuestion title="¿Qué se va a hacer?"><RadioCardGroup options={SERVICES.map((item) => ({ value: item.id, label: item.label, description: item.detail }))} value="cut" onChange={noop} /></PanelQuestion></Face></Miniature> },
      good: { note: "Un campo por dato; la lista sale solo en el que se toca.", render: () => <Miniature width={420} height={234} scale={0.6}><Face title="Crear cita"><div className="flex flex-col gap-2"><PanelField {...BARBER_FIELD} onOpen={noop} /><PanelField eyebrow="Servicios" value="Corte + Barba" detail="75 min · $ 68.000" icon="scissors" onOpen={noop} /></div></Face></Miniature> },
    },
    {
      title: "Cada opción ayuda a decidir",
      bad: { note: "Solo nombres: hay que saberse los precios.", render: () => <Miniature width={380} height={263} scale={0.6}><Stack><PickerList title="¿Qué se va a hacer?" options={SERVICES.map(({ id, label }) => ({ id, label }))} value="cut" onPick={noop} onClose={noop} /></Stack></Miniature> },
      good: { note: "Cuánto dura y cuánto cuesta, en la misma línea.", render: () => <Miniature width={380} height={263} scale={0.6}><Stack><PickerList title="¿Qué se va a hacer?" options={SERVICES} value="cut" onPick={noop} onClose={noop} /></Stack></Miniature> },
    },
  ],
  keyboard: [
    { key: "Enter / Espacio", does: "en el campo, abre o cierra la lista; en una opción, la elige o la marca" },
    { key: "Tab", does: "entra a la lista abierta: buscador, opciones y pie" },
  ],
  checks: [
    { id: "one", title: "Una lista abierta a la vez", detail: "Guarda cuál, no un booleano por campo.", code: "open={abierto === \"barbero\"}" },
    { id: "search", title: "Buscador con más de ocho", detail: "Con menos, estorba.", code: "search={{ placeholder, empty }}" },
    { id: "detail", title: "Un detalle por opción", detail: "Precio, nivel o celular: lo que decide.", code: 'detail: "45 min · $ 45.000"' },
    { id: "next", title: "Al elegir, sigue", detail: "Abre el siguiente dato que falta.", code: "onPick={(id) => { elegir(id); abrir(siguiente); }}" },
  ],
  history: [{ date: "29 dic 2026", title: "Una sola tarjeta", body: "La lista se abre dentro del campo, sin otro título ni otro scroll." }, { date: "29 dic 2026", title: "El pie sabe qué se busca", body: "`footer` puede ser una función: recibe lo escrito, para crear a quien no apareció con eso ya puesto." }, { date: "18 dic 2026", title: "Nacen PickerField y PickerList", body: "Crear cita, las dos ventas, ausencias y el panel de la cita elegían cada una con su propia lista." }],
};
