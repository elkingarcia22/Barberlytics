import * as React from "react";
import { NumberField, SettingsBlock, SettingsRow, SettingsSwitch } from "@/components/forms";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bell } from "@/icons/glyphs/Bell";
import { Clock } from "@/icons/glyphs/Clock";
import type { DocVisual } from "../../types";
import { Miniature, Pinned } from "../../layout/visuals/shared";

/** La ficha de Settings: los ajustes de la reserva en línea y de los recordatorios de la barbería. */

const noop = () => undefined;
const CHANNELS = [
  { value: "sms", label: "Mensaje de texto" },
  { value: "email", label: "Correo" },
];

function Reminders({ variant = "plain", on = true, action, footer, icons = false, disabled = false }: { variant?: "plain" | "card"; on?: boolean; action?: React.ReactNode; footer?: string; icons?: boolean; disabled?: boolean }) {
  const id = React.useId();
  return (
    <SettingsBlock variant={variant} title="Recordatorios" hint="Lo que recibe el cliente antes de su cita." action={action} footer={footer}>
      <SettingsSwitch label="Avisar un día antes" hint="Con la hora y el barbero." icon={icons ? Bell : undefined} checked={on} onCheckedChange={noop} disabled={disabled} />
      <SettingsRow label="Segundo aviso" hint="Horas antes de la cita." icon={icons ? Clock : undefined} htmlFor={id}>
        <div className={variant === "card" ? "w-32 shrink-0" : undefined}>
          <NumberField id={id} value={2} onValueChange={noop} min={1} max={12} />
        </div>
      </SettingsRow>
    </SettingsBlock>
  );
}

const SMALL = { width: 340, height: 170, scale: 0.8 } as const;

function SettingsScene() {
  const [on, setOn] = React.useState(true);
  const [hours, setHours] = React.useState<number | null>(24);
  const [channel, setChannel] = React.useState("sms");
  return (
    <div className="flex w-full max-w-xl flex-col gap-4 text-left">
      <SettingsBlock title="Recordatorios" hint="Lo que recibe el cliente antes de su cita." action={<Badge variant={on ? "positive" : "neutral"}>{on ? "Encendidos" : "Apagados"}</Badge>}>
        <SettingsSwitch label="Enviar recordatorio" hint="Baja las citas a las que nadie llega." checked={on} onCheckedChange={setOn} />
        {on && (
          <>
            <SettingsRow label="Cuándo se envía" hint="Horas antes de la cita." htmlFor="scene-hours">
              <NumberField id="scene-hours" value={hours} onValueChange={setHours} min={1} max={72} />
            </SettingsRow>
            <SettingsRow label="Por dónde" hint="El cliente lo recibe por un solo canal." htmlFor="scene-channel">
              <SingleSelect id="scene-channel" options={CHANNELS} value={channel} onValueChange={setChannel} />
            </SettingsRow>
          </>
        )}
      </SettingsBlock>
      <Text size="sm" tone="muted">
        {on ? `Santiago recibe un ${channel === "sms" ? "mensaje" : "correo"} ${hours ?? 24} h antes de su cita.` : "Santiago no recibe ningún aviso."}
      </Text>
    </div>
  );
}

export const settingsVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El bloque y sus filas se acomodan al sitio. Toca uno.",
    items: [
      { id: "plain", label: "plain", note: "En una página o un cajón ancho: sin caja, separado por una línea.", code: '<SettingsBlock title="Recordatorios" hint="…">…</SettingsBlock>', render: () => <div className="w-[520px] max-w-full text-left"><Reminders /></div> },
      { id: "card", label: "card", note: "En un panel angosto: las filas dentro de una caja y todo en una línea.", code: '<SettingsBlock variant="card" title="Recordatorios">…</SettingsBlock>', render: () => <Miniature {...SMALL}><Reminders variant="card" /></Miniature> },
      { id: "action", label: "Con acción", note: "Un botón o una insignia a la derecha del título, para todo el grupo.", code: '<SettingsBlock title="Recordatorios" action={<Button size="sm" variant="outline">Probar</Button>}>', render: () => <div className="w-[520px] max-w-full text-left"><Reminders action={<Button size="sm" variant="outline">Probar</Button>} /></div> },
      { id: "footer", label: "Con nota al pie", note: "Lo que hay que saber antes de cambiarlo, al final.", code: '<SettingsBlock footer="Los cambios valen para las citas nuevas.">', render: () => <Miniature {...SMALL}><Reminders variant="card" footer="Los cambios valen para las citas nuevas." /></Miniature> },
    ],
  },
  anatomy: {
    lead: "Un título para el grupo y una fila por ajuste: qué es a la izquierda, el control a la derecha.",
    render: () => (
      <Pinned className="w-72 max-w-full" pins={[{ left: "-5%", top: "8%" }, { left: "105%", top: "8%" }, { left: "-5%", top: "42%" }, { left: "105%", top: "42%" }, { left: "-5%", top: "94%" }]}>
        <Reminders variant="card" action={<Button size="sm" variant="outline">Probar</Button>} footer="Los cambios valen para las citas nuevas." />
      </Pinned>
    ),
    marks: [
      "El título del grupo y, debajo, para qué sirven estos ajustes.",
      "La acción del grupo, a la derecha del título.",
      "El nombre del ajuste. Tocarlo enfoca el control; en `plain` lleva debajo qué cambia.",
      "El control, siempre en la misma vertical.",
      "La nota al pie, para lo que vale en todo el grupo.",
    ],
  },
  sizes: {
    lead: "La distribución de una fila (layout): la hereda del bloque o se fija en la fila.",
    items: [
      { id: "columns", label: "columns", note: "Nombre en columna fija. La de `plain`.", render: () => <div className="w-[min(27rem,70vw)] text-left"><SettingsRow layout="columns" label="Nombre de la sucursal" hint="Como lo ve el cliente."><Input defaultValue="Sucursal Centro" aria-label="Nombre de la sucursal" /></SettingsRow></div> },
      { id: "inline", label: "inline", note: "Todo en una línea. La de `card`; no pinta la ayuda.", render: () => <div className="w-[300px] max-w-full rounded-xl border border-border/70 bg-surface"><SettingsSwitch layout="inline" label="Avisar un día antes" checked onCheckedChange={noop} /></div> },
      { id: "stacked", label: "stacked", note: "El control debajo, para textos largos.", render: () => <div className="w-[300px] max-w-full rounded-xl border border-border/70 bg-surface"><SettingsRow layout="stacked" label="Mensaje" hint="Hasta 160 letras."><Input defaultValue="Te esperamos mañana" aria-label="Mensaje" /></SettingsRow></div> },
    ],
  },
  cases: {
    lead: "Cualquier control cabe a la derecha.",
    items: [
      { id: "icon", label: "Con icono", note: "Para distinguir ajustes de un vistazo en una lista larga.", code: '<SettingsSwitch icon={Bell} label="Avisar un día antes" … />', render: () => <Miniature {...SMALL}><Reminders variant="card" icons /></Miniature> },
      { id: "select", label: "Con una lista", note: "SingleSelect ocupa la columna del control.", code: '<SettingsRow label="Por dónde" htmlFor="channel">\n  <SingleSelect id="channel" options={CHANNELS} … />\n</SettingsRow>', render: () => <div className="w-full max-w-md"><SettingsRow label="Por dónde" hint="Un solo canal." htmlFor="case-channel"><SingleSelect id="case-channel" options={CHANNELS} value="sms" onValueChange={noop} /></SettingsRow></div> },
      { id: "button", label: "Con un botón", note: "Cuando el ajuste se edita en otro sitio.", code: '<SettingsRow label="Horario de la sucursal"><Button size="sm" variant="outline">Editar</Button></SettingsRow>', render: () => <div className="w-full max-w-md"><SettingsRow label="Horario de la sucursal" hint="Lun a sáb, 9 a 7."><Button size="sm" variant="outline">Editar</Button></SettingsRow></div> },
    ],
  },
  states: {
    items: [
      { id: "on", label: "Encendido", render: () => <Miniature {...SMALL}><Reminders variant="card" /></Miniature> },
      { id: "off", label: "Apagado", note: "Lo que depende de él se esconde o se apaga.", render: () => <Miniature {...SMALL}><Reminders variant="card" on={false} /></Miniature> },
      { id: "disabled", label: "Sin permiso", note: "Se ve cómo está, pero no se cambia.", render: () => <Miniature {...SMALL}><Reminders variant="card" disabled footer="Solo el dueño puede cambiarlo." /></Miniature> },
    ],
  },
  inAction: { lead: "Encender los recordatorios: sus ajustes aparecen al encenderlo y la frase de abajo dice qué va a pasar.", hint: "Apaga el interruptor o cambia las horas", render: () => <SettingsScene /> },
  rules: [
    {
      title: "La ayuda dice qué cambia",
      bad: { note: "Explica el interruptor, no el ajuste.", render: () => <Miniature width={420} height={64} scale={0.6}><SettingsSwitch label="Recordatorios" hint="Enciende o apaga esta opción." checked onCheckedChange={noop} /></Miniature> },
      good: { note: "Dice qué pasa si se enciende.", render: () => <Miniature width={420} height={64} scale={0.6}><SettingsSwitch label="Enviar recordatorio" hint="Baja las citas a las que nadie llega." checked onCheckedChange={noop} /></Miniature> },
    },
    {
      title: "Nada de caja dentro de caja",
      bad: { note: "`card` dentro de una tarjeta: dos bordes para las mismas filas.", render: () => <Miniature width={380} height={210} scale={0.75}><div className="rounded-2xl border border-border bg-surface p-4 shadow-card"><Reminders variant="card" /></div></Miniature> },
      good: { note: "En una tarjeta o un cajón, el bloque va en `plain`.", render: () => <div className="w-[440px] max-w-full text-left"><div className="rounded-2xl border border-border bg-surface p-4 shadow-card"><Reminders /></div></div> },
    },
    {
      title: "Un nombre corto que se entiende solo",
      bad: { note: "Una pregunta entera como nombre: la fila crece y no se encuentra.", render: () => <div className="w-[300px] max-w-full rounded-xl border border-border/70 bg-surface"><SettingsSwitch layout="inline" label="¿Quieres que el sistema le avise al cliente un día antes?" checked onCheckedChange={noop} /></div> },
      good: { note: "Verbo y qué: el resto va en la ayuda.", render: () => <div className="w-[300px] max-w-full rounded-xl border border-border/70 bg-surface"><SettingsSwitch layout="inline" label="Avisar un día antes" checked onCheckedChange={noop} /></div> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "pasa de un control al siguiente; los nombres no toman el foco" },
    { key: "Espacio", does: "enciende o apaga el interruptor que tiene el foco" },
    { key: "Flechas", does: "en un número, suben y bajan; en una lista, recorren sus opciones" },
  ],
  checks: [
    { id: "for", title: "El nombre enfoca el control", detail: "Cada fila con control propio lleva su id en `htmlFor`.", code: 'htmlFor="days"' },
    { id: "hint", title: "La ayuda va visible en plain", detail: "En `inline` no se pinta: si es imprescindible, usa `stacked` o el pie.", code: 'layout="stacked"' },
    { id: "group", title: "Agrupado por intención", detail: "Juntos los que resuelven lo mismo, no los que usan el mismo control.", code: 'title="Recordatorios"' },
    { id: "save", title: "Se sabe cuándo se guarda", detail: "Al cambiar o con un Guardar al pie, pero igual en toda la pantalla.", code: "<SaveIndicator … />" },
    { id: "phone", title: "En celular se apila", detail: "A 375 px el control baja debajo de su nombre y ocupa el ancho.", code: 'variant="plain"' },
  ],
  history: [
    { date: "23 dic 2026", title: "El interruptor, a la derecha en el teléfono", body: "Al apilarse la fila, el interruptor se queda junto a su nombre. Los demás controles bajan." },
    { date: "18 dic 2026", title: "Ficha completa", body: "Tipos, anatomía, distribuciones, casos, estados, escena, haz y evita y lista propia." },
    { date: "18 dic 2026", title: "Una sola fila de ajustes", body: "Reúne las filas que Configuración, Fidelización y el calendario tenían por separado." },
  ],
};
