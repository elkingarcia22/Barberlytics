import * as React from "react";
import { NavRow, PanelSubpage } from "@/components/panel";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { defineEntry, definePlayground } from "../types";
import { panelSubpageVisual } from "./visuals/panelVisuals";

function Demo() {
  const [inside, setInside] = React.useState(false);
  return (
    <div className="w-full max-w-sm">
      {inside ? (
        <PanelSubpage title="Enviar recibo" onBack={() => setInside(false)}>
          <Text tone="secondary">El formulario va aquí, dentro del mismo panel.</Text>
        </PanelSubpage>
      ) : (
        <NavRow icon="mail" title="Enviar recibo" description="Por correo o SMS" onClick={() => setInside(true)} />
      )}
    </div>
  );
}

/** La subpágina del playground: se entra desde su fila y se sale con «Volver». */
function PlaygroundDemo({ title, withAside, startInside }: { title: string; withAside: boolean; startInside: boolean }) {
  const [inside, setInside] = React.useState(startInside);
  if (!inside) {
    return (
      <div className="w-full max-w-sm">
        <NavRow icon="mail" title={title} description="Por correo o SMS" onClick={() => setInside(true)} />
      </div>
    );
  }
  return (
    <div className="w-full max-w-sm">
      <PanelSubpage title={title} onBack={() => setInside(false)} aside={withAside ? <Button variant="link" size="sm" className="h-auto p-0">Vista previa</Button> : undefined}>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="subpage-mail">Correo de Julián Torres</Label>
          <Input id="subpage-mail" type="email" defaultValue="julian.torres@correo.com" />
        </div>
        <Button className="mt-4 w-full" onClick={() => setInside(false)}>Enviar recibo</Button>
      </PanelSubpage>
    </div>
  );
}

export const panelSubpageEntry = defineEntry({
  id: "panel-subpage",
  name: "PanelSubpage",
  group: "layout",
  description: "Una página dentro del panel: entra desde el lado, con «Volver» y su título. Para formularios cortos sin salir de lo que se está viendo (reagendar, enviar un recibo).",
  importPath: 'import { PanelSubpage } from "@/components/panel"',
  sourcePath: "src/components/panel/PanelSubpage.tsx",
  status: "beta",
  tags: ["panel", "navigation"],
  playground: definePlayground({
    layout: "start",
    controls: {
      title: { type: "text", label: "Título", default: "Enviar recibo" },
      withAside: { type: "boolean", label: "Con acción al lado", default: false },
      startInside: { type: "boolean", label: "Dentro de la página", default: true },
    },
    render: ({ title, withAside, startInside }) => <PlaygroundDemo key={String(startInside)} title={title} withAside={withAside} startInside={startInside} />,
    code: ({ title, withAside }) => `const [inside, setInside] = React.useState(false);

{inside ? (
  <PanelSubpage title="${title}" onBack={() => setInside(false)}${withAside ? ' aside={<Button variant="link" size="sm">Vista previa</Button>}' : ""}>
    <Label htmlFor="correo">Correo de Julián Torres</Label>
    <Input id="correo" type="email" />
    <Button onClick={enviar}>Enviar recibo</Button>
  </PanelSubpage>
) : (
  <NavRow icon="mail" title="${title}" description="Por correo o SMS" onClick={() => setInside(true)} />
)}`,
  }),
  examples: [{ id: "basic", title: "Desde una NavRow", layout: "start", code: `<PanelSubpage title="Enviar recibo" onBack={back}>…</PanelSubpage>`, render: () => <Demo /> }],
  props: [
    { name: "title", type: "string", description: "El título de la página." },
    { name: "onBack", type: "() => void", description: "«Volver»; recibe el foco al entrar." },
    { name: "aside", type: "ReactNode", description: "Una acción a la derecha del título." },
  ],
  choose: {
    when: ["Un formulario corto se abre dentro del panel, sin perder lo que se estaba viendo."],
    instead: [
      { need: "Es una tarea aparte con su propio panel", use: "drawer-shell" },
      { need: "Es un sí o no", use: "confirm-dialog" },
    ],
  },
  guidelines: { do: ["Un solo botón principal en la página."], dont: ["No anides subpáginas más de un nivel."] },
  visual: panelSubpageVisual,
  related: ["nav-row", "panel-card"],
});
