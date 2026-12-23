import * as React from "react";
import { AlertTriangle } from "@/icons/glyphs/AlertTriangle";
import { BellRing } from "@/icons/glyphs/BellRing";
import { Banknote } from "@/icons/glyphs/Banknote";
import { CheckCircle2 } from "@/icons/glyphs/CheckCircle2";
import { Clock } from "@/icons/glyphs/Clock";
import { Info } from "@/icons/glyphs/Info";
import { UserX } from "@/icons/glyphs/UserX";
import { AttentionAction, AttentionStrip, type AttentionTone } from "@/components/feedback/AttentionStrip";
import { defineEntry, definePlayground } from "../types";
import { attentionStripVisual } from "./visuals";

const TONES = ["brand", "positive", "warning", "negative", "neutral"] as const;

function FilterStripDemo() {
  const [active, setActive] = React.useState<string | null>(null);
  const toggle = (id: string) => setActive((current) => (current === id ? null : id));
  return (
    <div className="space-y-3">
      <AttentionStrip
        label="Citas por atender"
        icon={AlertTriangle}
        title="6 citas piden atención"
        detail="Toca un motivo para filtrar la agenda"
      >
        <AttentionAction icon={Clock} label="Sin confirmar" hint="No respondieron el recordatorio." value={4} tone="warning" active={active === "unconfirmed"} onClick={() => toggle("unconfirmed")} />
        <AttentionAction icon={Banknote} label="Sin cobrar" hint="La cuenta sigue abierta." value={2} tone="negative" active={active === "unpaid"} onClick={() => toggle("unpaid")} />
      </AttentionStrip>
      <p className="text-[12px] text-text-muted">Filtro activo: {active === "unconfirmed" ? "sin confirmar" : active === "unpaid" ? "sin cobrar" : "ninguno"}</p>
    </div>
  );
}

export const attentionStripEntry = defineEntry({
  id: "attention-strip",
  name: "AttentionStrip",
  group: "feedback",
  description:
    "La franja de avisos: una sola fila que dice cuánto reclama atención y ofrece un botón por motivo. El ánimo va en el filete lateral y el disco del icono, no en un lavado de color sobre toda la fila.",
  importPath: 'import { AttentionStrip, AttentionAction } from "@/components/feedback/AttentionStrip"',
  sourcePath: "src/components/feedback/AttentionStrip.tsx",
  status: "stable",
  tags: ["tooltip", "aria-pressed"],
  playground: definePlayground({
    controls: {
      tone: { type: "select", options: TONES, default: "warning" },
      title: { type: "text", default: "6 citas piden atención" },
      detail: { type: "text", default: "Revisa antes de abrir" },
      withActions: { type: "boolean", label: "Con acciones", default: true },
    },
    layout: "stretch",
    render: ({ tone, title, detail, withActions }) => (
      <AttentionStrip label="Avisos" icon={BellRing} tone={tone as AttentionTone} title={title} detail={detail}>
        {withActions && (
          <>
            <AttentionAction icon={Clock} label="Sin confirmar" hint="No respondieron el recordatorio." value={4} tone="warning" onClick={() => {}} />
            <AttentionAction icon={Banknote} label="Sin cobrar" hint="La cuenta sigue abierta." value={2} tone="negative" onClick={() => {}} />
          </>
        )}
      </AttentionStrip>
    ),
    code: ({ tone, title, detail, withActions }) => {
      const toneAttr = tone !== "warning" ? ` tone="${tone}"` : "";
      const open = `<AttentionStrip label="Avisos" icon={BellRing}${toneAttr} title="${title}" detail="${detail}"`;
      if (!withActions) return `${open} />`;
      return `${open}>
  <AttentionAction icon={Clock} label="Sin confirmar" hint="No respondieron el recordatorio." value={4} tone="warning" onClick={filterUnconfirmed} />
  <AttentionAction icon={Banknote} label="Sin cobrar" hint="La cuenta sigue abierta." value={2} tone="negative" onClick={filterUnpaid} />
</AttentionStrip>`;
    },
  }),
  examples: [
    {
      id: "as-filter",
      title: "Acciones como filtro",
      description: "Con `active` el botón se pinta encendido: el aviso además es un filtro puesto.",
      layout: "stretch",
      code: `const [active, setActive] = React.useState<string | null>(null);
const toggle = (id: string) => setActive((current) => (current === id ? null : id));

<AttentionStrip label="Citas por atender" icon={AlertTriangle} title="6 citas piden atención" detail="Toca un motivo para filtrar la agenda">
  <AttentionAction icon={Clock} label="Sin confirmar" hint="No respondieron el recordatorio." value={4} tone="warning" active={active === "unconfirmed"} onClick={() => toggle("unconfirmed")} />
  <AttentionAction icon={Banknote} label="Sin cobrar" hint="La cuenta sigue abierta." value={2} tone="negative" active={active === "unpaid"} onClick={() => toggle("unpaid")} />
</AttentionStrip>`,
      render: () => <FilterStripDemo />,
    },
    {
      id: "tones",
      title: "Tonos",
      description: "El tono cambia solo el filete y el disco del icono; la superficie es la misma que la de las tarjetas.",
      layout: "stretch",
      code: `<AttentionStrip label="Todo al día" icon={CheckCircle2} tone="positive" title="Todo al día" detail="No queda nada por confirmar" />
<AttentionStrip label="Novedad" icon={Info} tone="brand" title="Ya puedes vender paquetes" detail="Ármalos desde Servicios" />
<AttentionStrip label="Cierre" icon={AlertTriangle} tone="negative" title="La caja de ayer sigue abierta" detail="Faltan $120.000 por cuadrar" />
<AttentionStrip label="Cerrado" icon={Clock} tone="neutral" title="El 25 no se abre" detail="La reserva en línea está cerrada" />`,
      render: () => (
        <div className="space-y-3">
          <AttentionStrip label="Todo al día" icon={CheckCircle2} tone="positive" title="Todo al día" detail="No queda nada por confirmar" />
          <AttentionStrip label="Novedad" icon={Info} tone="brand" title="Ya puedes vender paquetes" detail="Ármalos desde Servicios" />
          <AttentionStrip label="Cierre" icon={AlertTriangle} tone="negative" title="La caja de ayer sigue abierta" detail="Faltan $120.000 por cuadrar" />
          <AttentionStrip label="Cerrado" icon={Clock} tone="neutral" title="El 25 no se abre" detail="La reserva en línea está cerrada" />
        </div>
      ),
    },
    {
      id: "action-tones",
      title: "Tono por acción",
      description: "Cada `AttentionAction` colorea su propio icono según el motivo; la cifra se formatea con separador de miles.",
      layout: "stretch",
      code: `<AttentionStrip label="Recordatorios" icon={BellRing} tone="brand" title="1.240 recordatorios este mes" detail="Agrupados por resultado">
  <AttentionAction icon={CheckCircle2} label="Confirmados" hint="Respondieron que vienen." value={1024} tone="positive" onClick={goConfirmed} />
  <AttentionAction icon={Clock} label="Sin respuesta" hint="Les llegó y no respondieron." value={198} tone="warning" onClick={goUnanswered} />
  <AttentionAction icon={UserX} label="No llegaron" hint="El número no es válido." value={18} tone="negative" onClick={goFailed} />
</AttentionStrip>`,
      render: () => (
        <AttentionStrip label="Recordatorios" icon={BellRing} tone="brand" title="1.240 recordatorios este mes" detail="Agrupados por resultado">
          <AttentionAction icon={CheckCircle2} label="Confirmados" hint="Respondieron que vienen." value={1024} tone="positive" onClick={() => {}} />
          <AttentionAction icon={Clock} label="Sin respuesta" hint="Les llegó y no respondieron." value={198} tone="warning" onClick={() => {}} />
          <AttentionAction icon={UserX} label="No llegaron" hint="El número no es válido." value={18} tone="negative" onClick={() => {}} />
        </AttentionStrip>
      ),
    },
  ],
  props: [
    { name: "label", type: "string", description: "Cómo se anuncia el grupo a un lector de pantalla (`aria-label`)." },
    { name: "icon", type: "GlyphIcon", description: "Icono del disco a la izquierda de la franja." },
    { name: "tone", type: '"brand" | "positive" | "warning" | "negative" | "neutral"', default: '"warning"', description: "Color del filete lateral y del disco del icono." },
    { name: "title", type: "string", description: "La cifra de arriba: cuánto reclama atención." },
    { name: "detail", type: "string", description: "La línea de abajo: qué hacer con la fila." },
    { name: "children", type: "React.ReactNode", description: "Los botones, un `AttentionAction` por motivo." },
    { name: "AttentionAction.icon", type: "GlyphIcon", description: "Icono del motivo; se colorea con `tone`." },
    { name: "AttentionAction.label", type: "string", description: "Nombre del motivo." },
    { name: "AttentionAction.hint", type: "string", description: "Explicación del aviso, mostrada en un tooltip." },
    { name: "AttentionAction.value", type: "number", description: "Cifra del motivo, formateada con separador de miles (es-CO)." },
    { name: "AttentionAction.tone", type: "AttentionTone", default: '"brand"', description: "Color del icono del botón cuando no está activo." },
    { name: "AttentionAction.active", type: "boolean", default: "false", description: "Se pinta encendido cuando el aviso es además un filtro puesto." },
    { name: "AttentionAction.onClick", type: "() => void", description: "Qué pasa al pulsar el motivo." },
  ],
  choose: {
    when: ["Hay un aviso con su decisión: una propuesta que se aplica o se descarta."],
    instead: [
      { need: "Son varios temas con sus casos", use: "attention-center" },
      { need: "Es un mensaje de sistema o un error", use: "alert" },
      { need: "Confirma algo que acaba de pasar", use: "thema-toaster" },
    ],
  },
  guidelines: {
    do: ["Una sola franja por bloque: agrupa varios motivos dentro con `AttentionAction`.", "Usa `active` cuando el aviso filtra la lista que está debajo.", "Escribe `hint` como una frase completa: es lo que explica el aviso."],
    dont: ["No apiles varias franjas del mismo tono para decir lo mismo.", "No pongas más de tres o cuatro acciones: la fila se vuelve una barra de menú."],
  },
  related: ["attention-center", "alert", "badge", "button", "tooltip"],
  visual: attentionStripVisual,
});
