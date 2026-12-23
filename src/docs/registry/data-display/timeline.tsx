import { CalendarCheck } from "@/icons/glyphs/CalendarCheck";
import { Clock } from "@/icons/glyphs/Clock";
import { MessageSquare } from "@/icons/glyphs/MessageSquare";
import { Pencil } from "@/icons/glyphs/Pencil";
import { UserPlus } from "@/icons/glyphs/UserPlus";
import { XCircle } from "@/icons/glyphs/XCircle";
import { Timeline, TimelineItem, type TimelineAlign } from "@/components/data-display/Timeline";
import { Badge } from "@/components/ui/badge";
import { defineEntry, definePlayground } from "../types";
import { timelineVisual } from "./visuals/listVisuals";

const TONES = ["default", "primary", "positive", "negative", "warning"] as const;
type Tone = (typeof TONES)[number];
type Align = TimelineAlign;

function AppointmentHistory({ align = "left" }: { align?: Align }) {
  return (
    <Timeline align={align} className="w-full max-w-md">
      <TimelineItem icon={<UserPlus />} tone="primary" title="Primera reserva" time="12 dic, 9:14 a. m." description="Llegó desde Instagram." />
      <TimelineItem icon={<MessageSquare />} title="Recordatorio enviado" time="13 dic, 10:02 a. m." />
      <TimelineItem icon={<CalendarCheck />} tone="positive" title="Vino a su cita" time="14 dic, 3:30 p. m.">
        <blockquote className="rounded-lg border border-border/60 bg-surface-subtle px-3 py-2 text-xs text-text-secondary">
          «Muy buen corte. Vuelvo en un mes.»
        </blockquote>
      </TimelineItem>
      <TimelineItem icon={<Clock />} tone="warning" title="Falta agendar la próxima" time="Antes del 14 ene" />
    </Timeline>
  );
}

export const timelineEntry = defineEntry({
  id: "timeline",
  name: "Timeline",
  group: "data-display",
  description:
    "Línea de tiempo de eventos: un punto o icono de 24px sobre una línea vertical continua, con título, hora y una descripción o cuerpo opcional. Úsala para historiales (de una cita, de un cliente) y registros de actividad.",
  importPath: 'import { Timeline, TimelineItem } from "@/components/data-display/Timeline"',
  sourcePath: "src/components/data-display/Timeline.tsx",
  status: "stable",
  tags: ["history", "activity"],
  playground: definePlayground({
    controls: {
      tone: { type: "select", options: TONES, default: "primary" },
      withIcon: { type: "boolean", label: "Con icono", default: true },
      withTime: { type: "boolean", label: "Con hora", default: true },
      description: { type: "text", default: "Llega un día antes de la cita." },
    },
    layout: "stretch",
    render: ({ tone, withIcon, withTime, description }) => (
      <Timeline className="max-w-md">
        <TimelineItem
          icon={withIcon ? <MessageSquare /> : undefined}
          tone={tone as Tone}
          title="Recordatorio por SMS"
          time={withTime ? "13 dic, 10:02 a. m." : undefined}
          description={description || undefined}
        />
        <TimelineItem title="Cita confirmada" time={withTime ? "12 dic, 4:40 p. m." : undefined} />
        <TimelineItem icon={withIcon ? <UserPlus /> : undefined} title="Reservó en línea" time={withTime ? "12 dic, 9:14 a. m." : undefined} />
      </Timeline>
    ),
    code: ({ tone, withIcon, withTime, description }) => {
      const attrs = [
        withIcon ? "icon={<MessageSquare />}" : "",
        tone !== "default" ? `tone="${tone}"` : "",
        'title="Recordatorio por SMS"',
        withTime ? 'time="13 dic, 10:02 a. m."' : "",
        description ? `description="${description}"` : "",
      ].filter(Boolean);
      return `<Timeline>
  <TimelineItem
    ${attrs.join("\n    ")}
  />
  <TimelineItem title="Cita confirmada" ${withTime ? 'time="12 dic, 4:40 p. m." ' : ""}/>
  <TimelineItem ${withIcon ? "icon={<UserPlus />} " : ""}title="Reservó en línea" ${withTime ? 'time="12 dic, 9:14 a. m." ' : ""}/>
</Timeline>`;
    },
  }),
  examples: [
    {
      id: "candidate",
      title: "Historial de una cita",
      description: "Los tonos señalan el hito (`primary` al reservar, `positive` si vino, `warning` si hay algo pendiente). El cuerpo admite cualquier nodo: aquí, lo que escribió el cliente.",
      layout: "start",
      code: `<Timeline>
  <TimelineItem icon={<UserPlus />} tone="primary" title="Primera reserva" time="12 dic, 9:14 a. m." description="Llegó desde Instagram." />
  <TimelineItem icon={<MessageSquare />} title="Recordatorio enviado" time="13 dic, 10:02 a. m." />
  <TimelineItem icon={<CalendarCheck />} tone="positive" title="Vino a su cita" time="14 dic, 3:30 p. m.">
    <blockquote>«Muy buen corte. Vuelvo en un mes.»</blockquote>
  </TimelineItem>
  <TimelineItem icon={<Clock />} tone="warning" title="Falta agendar la próxima" time="Antes del 14 ene" />
</Timeline>`,
      render: () => <AppointmentHistory />,
    },
    {
      id: "tones",
      title: "Tonos",
      description: "Sin icono, el punto es un círculo sólido del color del tono. Reserva `negative` para lo que falló o se perdió.",
      layout: "start",
      code: `<TimelineItem tone="default" title="Nota agregada" />
<TimelineItem tone="primary" title="Cita creada" />
<TimelineItem tone="positive" title="Cita confirmada" />
<TimelineItem tone="warning" title="Llega 12 min tarde" />
<TimelineItem tone="negative" icon={<XCircle />} title="No vino" />`,
      render: () => (
        <Timeline className="w-72">
          <TimelineItem tone="default" icon={<MessageSquare />} title="Nota agregada" time="Hoy" />
          <TimelineItem tone="primary" title="Cita creada" time="Ayer" />
          <TimelineItem tone="positive" title="Cita confirmada" time="Lun" />
          <TimelineItem tone="warning" title="Llega 12 min tarde" time="Vie" />
          <TimelineItem tone="negative" icon={<XCircle />} title="No vino" time="Jue" />
        </Timeline>
      ),
    },
    {
      id: "alternate",
      title: "Alternada",
      description: "`align=\"alternate\"` reparte los eventos a ambos lados de la línea; funciona bien en resúmenes anchos, no en paneles estrechos.",
      layout: "stretch",
      code: `<Timeline align="alternate">
  <TimelineItem … />
</Timeline>`,
      render: () => <AppointmentHistory align="alternate" />,
    },
    {
      id: "with-body",
      title: "Con cuerpo enriquecido",
      description: "El `children` va bajo la descripción: badges, adjuntos o un resumen del cambio.",
      layout: "start",
      code: `<TimelineItem icon={<Pencil />} title="Cambió los servicios" time="Hace 2 h" description="Se agregaron 2 a la cita.">
  <div className="flex flex-wrap gap-1.5">
    <Badge variant="secondary">Arreglo de barba</Badge>
    <Badge variant="secondary">Perfilado de cejas</Badge>
  </div>
</TimelineItem>`,
      render: () => (
        <Timeline className="w-full max-w-md">
          <TimelineItem icon={<Pencil />} tone="primary" title="Cambió los servicios" time="Hace 2 h" description="Se agregaron 2 a la cita.">
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="secondary">Arreglo de barba</Badge>
              <Badge variant="secondary">Perfilado de cejas</Badge>
            </div>
          </TimelineItem>
          <TimelineItem title="Cita creada" time="Ayer" />
        </Timeline>
      ),
    },
  ],
  props: [
    { name: "Timeline.align", type: '"left" | "alternate"', default: '"left"', description: "Lado de los eventos respecto a la línea." },
    { name: "TimelineItem.icon", type: "React.ReactNode", description: "Icono de 12px dentro del punto. Sin él se dibuja un punto sólido." },
    { name: "TimelineItem.tone", type: '"default" | "primary" | "positive" | "negative" | "warning"', default: '"default"', description: "Color del punto y del icono." },
    { name: "TimelineItem.title", type: "React.ReactNode", description: "Qué pasó, en pocas palabras." },
    { name: "TimelineItem.time", type: "React.ReactNode", description: "Fecha u hora, alineada a la derecha con dígitos tabulares." },
    { name: "TimelineItem.description", type: "React.ReactNode", description: "Una línea de contexto bajo el título." },
    { name: "TimelineItem.children", type: "React.ReactNode", description: "Cuerpo libre bajo la descripción." },
  ],
  choose: {
    when: ["Se cuenta qué pasó y cuándo: el historial de un cliente, la actividad de una cita."],
    instead: [
      { need: "Son pasos por completar", use: "stepper" },
      { need: "Son muchos registros que se buscan o filtran", use: "data-list-block" },
      { need: "Es un camino con etapas y vuelta", use: "journey-loop" },
    ],
  },
  guidelines: {
    do: ["Ordena del más reciente al más antiguo salvo que el flujo sea cronológico (un historial de una cita).", "Escribe títulos en pasado y con sujeto («Recordatorio enviado a Andrés»).", "Usa la hora relativa («hace 2 h») en actividad reciente y la fecha absoluta en historiales."],
    dont: ["No mezcles más de dos tonos de color en la misma lista si no son estados reales.", "No pongas formularios dentro del cuerpo; enlaza a la pantalla correspondiente.", "No uses `alternate` en columnas de menos de 480px."],
  },
  related: ["status-badge", "stepper", "badge", "avatar"],
  visual: timelineVisual,
});
