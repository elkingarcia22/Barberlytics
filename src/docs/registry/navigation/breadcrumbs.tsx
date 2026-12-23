import * as React from "react";
import { ArrowLeft } from "@/icons/glyphs/ArrowLeft";
import { FolderOpen } from "@/icons/glyphs/FolderOpen";
import { Breadcrumbs } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { defineEntry, definePlayground } from "../types";
import { breadcrumbsVisual } from "./visuals";

const TREE: Record<string, string[]> = {
  Aprendizaje: ["Catálogo", "Mis cursos", "Certificados"],
  Catálogo: ["Liderazgo", "Datos", "Ventas"],
  Liderazgo: ["Conversaciones claras", "Delegación"],
};

function DrillDownDemo() {
  const [path, setPath] = React.useState<string[]>(["Aprendizaje"]);
  const current = path[path.length - 1];
  const children = TREE[current] ?? [];
  return (
    <div className="w-full max-w-md space-y-4 rounded-xl border border-border/60 bg-surface p-4">
      <div className="flex items-center justify-between gap-3">
        <Breadcrumbs items={path} />
        <Button variant="ghost" size="xs" disabled={path.length === 1} onClick={() => setPath((prev) => prev.slice(0, -1))}>
          <ArrowLeft /> Volver
        </Button>
      </div>
      <ul className="space-y-1">
        {children.length === 0 && <li className="text-[13px] text-text-muted">Sin subcarpetas.</li>}
        {children.map((child) => (
          <li key={child}>
            <button
              type="button"
              onClick={() => setPath((prev) => [...prev, child])}
              className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] text-text-secondary transition-colors hover:bg-accent hover:text-text-primary"
            >
              <FolderOpen className="size-4 text-text-muted" /> {child}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const breadcrumbsEntry = defineEntry({
  id: "breadcrumbs",
  name: "Breadcrumbs",
  group: "navigation",
  description:
    "El rastro de dónde está la persona dentro de una jerarquía, con el último tramo resaltado como página actual. Cada tramo es un texto o un { label, onClick } cuando lleva a algún sitio; el componente se encarga del separador y del contraste entre niveles.",
  importPath: 'import { Breadcrumbs } from "@/components/navigation"',
  sourcePath: "src/components/navigation/Breadcrumbs.tsx",
  status: "stable",
  tags: ["nav", "aria-label"],
  playground: definePlayground({
    controls: {
      depth: { type: "number", label: "Niveles", default: 3, min: 1, max: 5, step: 1 },
      last: { type: "text", label: "Página actual", default: "Conversaciones claras" },
    },
    render: ({ depth, last }) => {
      const base = ["Inicio", "Aprendizaje", "Catálogo", "Liderazgo"];
      return <Breadcrumbs items={[...base.slice(0, Math.max(0, depth - 1)), last]} />;
    },
    code: ({ depth, last }) => {
      const base = ["Inicio", "Aprendizaje", "Catálogo", "Liderazgo"];
      const items = [...base.slice(0, Math.max(0, depth - 1)), last].map((item) => `"${item}"`).join(", ");
      return `<Breadcrumbs items={[${items}]} />`;
    },
  }),
  examples: [
    {
      id: "basic",
      title: "Básico",
      description: "Tres niveles: el último se pinta como texto primario y sin separador.",
      code: `<Breadcrumbs items={["Empresa", "Usuarios", "Elena Martínez"]} />`,
      render: () => <Breadcrumbs items={["Empresa", "Usuarios", "Elena Martínez"]} />,
    },
    {
      id: "navigable",
      title: "Con navegación",
      description: "Un tramo con `onClick` se vuelve clicable; sin él, se queda como contexto sin destino propio.",
      code: `<Breadcrumbs
  items={[
    { label: "Empresa", onClick: () => navigate("/empresa") },
    { label: "Usuarios", onClick: () => navigate("/empresa/usuarios") },
    "Elena Martínez",
  ]}
/>`,
      render: () => (
        <Breadcrumbs
          items={[
            { label: "Empresa", onClick: () => {} },
            { label: "Usuarios", onClick: () => {} },
            "Elena Martínez",
          ]}
        />
      ),
    },
    {
      id: "drill-down",
      title: "Navegación controlada",
      description: "El rastro crece al entrar en una carpeta y se recorta con «Volver». El componente solo recibe la lista.",
      code: `const [path, setPath] = React.useState(["Aprendizaje"]);

<Breadcrumbs items={path} />
<Button variant="ghost" size="xs" onClick={() => setPath((p) => p.slice(0, -1))}>
  <ArrowLeft /> Volver
</Button>
<button onClick={() => setPath((p) => [...p, "Catálogo"])}>Catálogo</button>`,
      render: () => <DrillDownDemo />,
    },
    {
      id: "in-header",
      title: "Sobre un encabezado de página",
      description: "Va justo encima del título, en el mismo bloque, para no competir con él.",
      code: `<header className="space-y-1">
  <Breadcrumbs items={["Desempeño", "Evaluaciones 360", "Ciclo 2026-Q1"]} />
  <h1 className="text-xl font-bold text-text-primary">Ciclo 2026-Q1</h1>
</header>`,
      render: () => (
        <header className="space-y-1">
          <Breadcrumbs items={["Desempeño", "Evaluaciones 360", "Ciclo 2026-Q1"]} />
          <h1 className="text-xl font-bold text-text-primary">Ciclo 2026-Q1</h1>
        </header>
      ),
    },
  ],
  props: [
    {
      name: "items",
      type: "(string | { label: string; onClick?: () => void })[]",
      description: "Cada nivel, de la raíz a la página actual. Un string es solo contexto; con `onClick` el tramo navega. El último elemento nunca es clicable, aunque traiga `onClick`.",
    },
    {
      name: "back",
      type: "boolean",
      default: "true",
      description: "Por debajo de 1024px, dentro del marco, las migas son el título de la pantalla con «Atrás» al tramo anterior que navega. Con `false` queda solo el título, para una pantalla que es raíz de su pestaña.",
    },
    { name: "className", type: "string", description: "Clases extra para el <nav>." },
    { name: "...props", type: 'React.HTMLAttributes<HTMLDivElement>', description: "Cualquier atributo nativo; el `aria-label` ya viene puesto." },
  ],
  choose: {
    when: ["La pantalla está a dos niveles o más de profundidad."],
    instead: [
      { need: "Cambia de sección", use: "thema-tabs" },
      { need: "Son pasos de un proceso", use: "stepper" },
    ],
  },
  guidelines: {
    do: ["Mantén las etiquetas cortas y en el mismo orden que la jerarquía real.", "Colócalo encima del título de la página, nunca dentro del contenido.", "Pon `onClick` en todo tramo que tenga página propia; déjalo como texto solo cuando de verdad no la tiene (una categoría, un grupo sin pantalla)."],
    dont: ["No superes cinco niveles; a partir de ahí colapsa los intermedios."],
  },
  visual: breadcrumbsVisual,
  related: ["thema-product-header", "page-header", "header"],
});
