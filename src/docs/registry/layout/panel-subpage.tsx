import * as React from "react";
import { NavRow, PanelSubpage } from "@/components/panel";
import { Text } from "@/components/typography";
import { defineEntry } from "../types";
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

export const panelSubpageEntry = defineEntry({
  id: "panel-subpage",
  name: "PanelSubpage",
  group: "layout",
  description: "Una página dentro del panel: entra desde el lado, con «Volver» y su título. Para formularios cortos sin salir de lo que se está viendo (reagendar, enviar un recibo).",
  importPath: 'import { PanelSubpage } from "@/components/panel"',
  sourcePath: "src/components/panel/PanelSubpage.tsx",
  status: "beta",
  tags: ["panel", "navigation"],
  examples: [{ id: "basic", title: "Desde una NavRow", layout: "start", code: `<PanelSubpage title="Enviar recibo" onBack={back}>…</PanelSubpage>`, render: () => <Demo /> }],
  props: [
    { name: "title", type: "string", description: "El título de la página." },
    { name: "onBack", type: "() => void", description: "«Volver»; recibe el foco al entrar." },
    { name: "aside", type: "ReactNode", description: "Una acción a la derecha del título." },
  ],
  guidelines: { do: ["Un solo botón principal en la página."], dont: ["No anides subpáginas más de un nivel."] },
  visual: panelSubpageVisual,
  related: ["nav-row", "panel-card"],
});
