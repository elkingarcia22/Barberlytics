import * as React from "react";
import { GuideNext, GuidePart, GuideTitle } from "./trabajo/GuidePart";
import { ParityExplorer } from "./paridad/ParityExplorer";
import { ParityFigure, type ParityFilter } from "./paridad/ParityFigure";

/**
 * «Paridad»: en qué está cada pieza en la web y en la app. Arriba, el reparto completo en una figura que
 * filtra; abajo, una pieza a la vez, viva en los dos sitios. La lista escrita está en docs/movil/MATRIZ.md.
 */
export function ParidadPage() {
  const [filter, setFilter] = React.useState<ParityFilter | null>(null);
  return (
    <article className="space-y-16 pb-16">
      <header className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <GuideTitle eyebrow="Empezar · web y app" first="Un sistema," second="dos sitios." lead="Cómo llega cada pieza al teléfono y dónde termina. Toca una franja para ver solo esas." />
        <ParityFigure filter={filter} onFilter={setFilter} />
      </header>

      <GuidePart id="piezas" n="01 — Pieza a pieza" title="La misma, en los dos" lead="Elige una: está viva en la web y en la app.">
        <ParityExplorer filter={filter} onClearFilter={() => setFilter(null)} />
      </GuidePart>

      <GuideNext
        links={[
          { icon: "phone", title: "Móvil", text: "Las reglas del teléfono.", href: "#/foundations/mobile" },
          { icon: "compass", title: "Gestos", text: "Lo que hace el dedo.", href: "#/foundations/gestures" },
          { icon: "refresh", title: "Cambios", text: "Lo último que se movió.", href: "#/guides/cambios" },
        ]}
      />
    </article>
  );
}
