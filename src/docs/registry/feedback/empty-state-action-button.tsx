import * as React from "react";
import { Loader2 } from "@/icons/glyphs/Loader2";
import { Plus } from "@/icons/glyphs/Plus";
import { Sparkles } from "@/icons/glyphs/Sparkles";
import { Upload } from "@/icons/glyphs/Upload";
import { EmptyStateActionButton } from "@/components/feedback/EmptyStateActionButton";
import { EmptyState } from "@/components/feedback/EmptyState";
import { defineEntry, definePlayground } from "../types";
import { emptyStateActionButtonVisual } from "./visuals";

function LoadingActionDemo() {
  const [isLoading, setIsLoading] = React.useState(false);
  const start = () => {
    setIsLoading(true);
    window.setTimeout(() => setIsLoading(false), 1500);
  };
  return (
    <EmptyStateActionButton icon={isLoading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />} disabled={isLoading} onClick={start}>
      {isLoading ? "Generando…" : "Sugerir con IA"}
    </EmptyStateActionButton>
  );
}

export const emptyStateActionButtonEntry = defineEntry({
  id: "empty-state-action-button",
  name: "EmptyStateActionButton",
  group: "feedback",
  description:
    "La acción secundaria dentro de un estado vacío. Es una píldora de contorno que invita a crear el primero sin competir con la acción primaria de la página. Comparte el hover de borde y tinte con su alternativa de IA para que ambas se lean como un par.",
  importPath: 'import { EmptyStateActionButton } from "@/components/feedback/EmptyStateActionButton"',
  sourcePath: "src/components/feedback/EmptyStateActionButton.tsx",
  status: "stable",
  tags: ["button"],
  playground: definePlayground({
    controls: {
      label: { type: "text", default: "Crear servicio" },
      withIcon: { type: "boolean", label: "Con icono", default: true },
      disabled: { type: "boolean", default: false },
    },
    render: ({ label, withIcon, disabled }) => (
      <EmptyStateActionButton icon={withIcon ? <Plus className="size-4" /> : undefined} disabled={disabled}>
        {label}
      </EmptyStateActionButton>
    ),
    code: ({ label, withIcon, disabled }) => {
      const attrs = [withIcon ? 'icon={<Plus className="size-4" />}' : "", disabled ? "disabled" : ""].filter(Boolean).join(" ");
      return `<EmptyStateActionButton${attrs ? ` ${attrs}` : ""}>${label}</EmptyStateActionButton>`;
    },
  }),
  examples: [
    {
      id: "pair",
      title: "Par de opciones",
      description: "Dos botones con el mismo peso visual dentro de `EmptyState`.",
      layout: "stretch",
      code: `<EmptyState
  title="Aún no hay servicios"
  description="Crea el primero o importa el catálogo de otra sucursal."
  action={
    <div className="flex flex-wrap justify-center gap-2">
      <EmptyStateActionButton icon={<Plus className="size-4" />}>Crear servicio</EmptyStateActionButton>
      <EmptyStateActionButton icon={<Upload className="size-4" />}>Importar catálogo</EmptyStateActionButton>
    </div>
  }
/>`,
      render: () => (
        <EmptyState
          title="Aún no hay servicios"
          description="Crea el primero o importa el catálogo de otra sucursal."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <EmptyStateActionButton icon={<Plus className="size-4" />}>Crear servicio</EmptyStateActionButton>
              <EmptyStateActionButton icon={<Upload className="size-4" />}>Importar catálogo</EmptyStateActionButton>
            </div>
          }
        />
      ),
    },
    {
      id: "loading",
      title: "Cargando",
      description: "Es un `<button>` nativo: `disabled` y el icono se controlan desde fuera.",
      code: `const [isLoading, setIsLoading] = React.useState(false);

<EmptyStateActionButton
  icon={isLoading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
  disabled={isLoading}
  onClick={start}
>
  {isLoading ? "Generando…" : "Sugerir con IA"}
</EmptyStateActionButton>`,
      render: () => <LoadingActionDemo />,
    },
    {
      id: "plain",
      title: "Sin icono",
      code: `<EmptyStateActionButton>Ver plantillas</EmptyStateActionButton>`,
      render: () => <EmptyStateActionButton>Ver plantillas</EmptyStateActionButton>,
    },
  ],
  props: [
    { name: "icon", type: "React.ReactNode", description: "Icono a la izquierda del texto; pásalo ya con su tamaño (`size-4`)." },
    { name: "children", type: "React.ReactNode", description: "El texto del botón." },
    { name: "className", type: "string", description: "Clases extra sobre el botón." },
    { name: "...props", type: "React.ButtonHTMLAttributes<HTMLButtonElement>", description: "`onClick`, `disabled` y cualquier atributo nativo de <button>." },
  ],
  choose: {
    when: ["Dentro de un estado vacío, para crear o importar lo primero."],
    instead: [
      { need: "Es la acción principal de la pantalla", use: "button" },
      { need: "La acción la hace la IA", use: "ai-button" },
    ],
  },
  guidelines: {
    do: ["Úsalo solo dentro de un estado vacío, como invitación a crear el primero.", "Combínalo en pares (manual + IA, crear + importar) con el mismo peso."],
    dont: ["No mezcles un `Button` relleno y este contorno en el mismo par: rompe la equivalencia."],
  },
  related: ["empty-state", "button", "ai-button"],
  visual: emptyStateActionButtonVisual,
});
