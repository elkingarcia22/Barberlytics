import { AiGeneratedBadge } from "@/components/ai-interaction";
import { Card, CardContent } from "@/components/ui/card";
import { defineEntry, definePlayground } from "../types";
import { aiGeneratedBadgeVisual } from "./visuals/aiInteractionVisuals";

function LabeledRow({ label, withBadge, children }: { label: string; withBadge?: boolean; children: string }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1.5">
        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-text-muted">{label}</span>
        {withBadge && <AiGeneratedBadge />}
      </div>
      <p className="text-sm text-text-primary">{children}</p>
    </div>
  );
}

/** Los dos sitios donde va la marca: el rótulo en versalitas o la etiqueta de un campo. */
const PLACES = ["rótulo", "campo"] as const;

export const aiGeneratedBadgeEntry = defineEntry({
  id: "ai-generated-badge",
  name: "AiGeneratedBadge",
  group: "ai",
  description:
    "Marca de procedencia: este contenido lo escribió la IA. Es solo la chispa con el degradado de IA y un tooltip que guarda la palabra; no es un estado ni una acción, y por eso no se puede pulsar ni cambia al editar.",
  importPath: 'import { AiGeneratedBadge } from "@/components/ai-interaction"',
  sourcePath: "src/components/ai-interaction/AiGeneratedBadge.tsx",
  status: "stable",
  tags: ["ia", "tooltip", "procedencia"],
  playground: definePlayground({
    controls: {
      place: { type: "select", label: "Dónde va", options: PLACES, default: "rótulo" },
      label: { type: "text", label: "Rótulo", default: "WhatsApp a Julián Torres" },
      body: { type: "text", label: "Texto de Clipper", default: "Hace 6 semanas de tu último fade. ¿Te guardo el sábado a las 9?" },
    },
    layout: "center",
    render: ({ place, label, body }) => (
      <Card className="w-full max-w-md">
        <CardContent className="space-y-1.5 pt-6">
          {place === "campo" ? (
            <div className="flex items-center gap-1.5 text-sm font-medium text-text-primary">
              {label}
              <AiGeneratedBadge />
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-text-muted">{label}</span>
              <AiGeneratedBadge />
            </div>
          )}
          <p className="text-sm text-text-primary">{body}</p>
        </CardContent>
      </Card>
    ),
    code: ({ place, label, body }) =>
      place === "campo"
        ? `<Label className="flex items-center gap-1.5">
  ${label}
  <AiGeneratedBadge />
</Label>
<Textarea defaultValue="${body}" />`
        : `<div className="flex items-center gap-1.5">
  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-text-muted">${label}</span>
  <AiGeneratedBadge />
</div>
<p className="text-sm">${body}</p>`,
  }),
  examples: [
    {
      id: "in-label",
      title: "En la línea del rótulo",
      description: "Va junto al rótulo en versalitas («MENSAJE 1»), no junto al título, para leerse como metadato y no como parte del contenido. Pasa el cursor para ver el tooltip.",
      layout: "stretch",
      code: `<div className="flex items-center gap-1.5">
  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-text-muted">Mensaje 1</span>
  <AiGeneratedBadge />
</div>
<p className="text-sm">Hola Andrés, te guardamos el sábado a las 9.</p>`,
      render: () => (
        <Card className="mx-auto w-full max-w-md">
          <CardContent className="space-y-4 pt-6">
            <LabeledRow label="Mensaje 1" withBadge>
              Hola Andrés, te guardamos el sábado a las 9.
            </LabeledRow>
            <LabeledRow label="Nota de Daniela">Prefiere la máquina en el 1 a los lados.</LabeledRow>
            <LabeledRow label="Mensaje 2" withBadge>
              Te extrañamos, Julián. ¿Vuelves esta semana?
            </LabeledRow>
          </CardContent>
        </Card>
      ),
    },
    {
      id: "multiple",
      title: "Varias instancias",
      description: "Cada badge pinta con su propio id de degradado (`React.useId`), así varias en la misma vista no se pisan.",
      code: `<AiGeneratedBadge />
<AiGeneratedBadge className="opacity-60" />
<AiGeneratedBadge className="[&_svg]:size-5" />`,
      render: () => (
        <div className="flex items-center gap-4">
          <AiGeneratedBadge />
          <AiGeneratedBadge className="opacity-60" />
          <AiGeneratedBadge className="[&_svg]:size-5" />
        </div>
      ),
    },
  ],
  props: [{ name: "className", type: "string", description: "Clases extra para el contenedor inline. El icono mide 14px por defecto." }],
  choose: {
    when: ["Un texto o un dato lo escribió la IA y hay que decirlo."],
    instead: [
      { need: "La IA todavía está trabajando", use: "ai-loader" },
      { need: "Es un estado del registro", use: "status-badge" },
    ],
  },
  guidelines: {
    do: ["Colócala junto al rótulo de la pieza, no junto al título.", "Úsala en todo contenido que redactó la IA y que aún se puede revisar.", "Deja que el tooltip diga la palabra: la chispa sola ya es la marca."],
    dont: ["No la conviertas en botón ni la uses como estado de carga.", "No la retires cuando el usuario edita el texto: sigue indicando su origen.", "No la uses en contenido escrito por personas: el degradado de IA marca procedencia."],
  },
  related: ["ai-spark-glyph", "badge", "tooltip"],
  visual: aiGeneratedBadgeVisual,
});
