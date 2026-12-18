import * as React from "react";
import { ARROW_PATH, BARBER_PATH, LOGO_METRICS, LOGO_X, LYTICS_PATH, WORDMARK_BOX } from "@/components/ui/barberlyticsLogoPaths";
import { SegmentedControl } from "@/components/selection";
import { GlowCard } from "../DosBits";

/*
 * Medidas reales del logotipo (Nunito ExtraBlack vectorizada), todas en `LOGO_METRICS`. La «x»
 * es la altura de la «B»; la punta de la flecha llega a la altura de las minúsculas y el pulso
 * baja 1 x por debajo de la línea base.
 */
const M = LOGO_METRICS;
const W = WORDMARK_BOX.w;
const FIG = { label: W * 0.0148, stroke: W * 0.0013, dash: `${W * 0.006} ${W * 0.006}`, gap: W * 0.02, labelWidth: W * 0.27 };


function AnatomyFigure() {
  const guide = (y: number, label: string) => (
    <g>
      <line x1={M.left - FIG.gap} x2={M.right + FIG.gap} y1={y} y2={y} stroke="currentColor" strokeOpacity={0.35} strokeWidth={FIG.stroke} strokeDasharray={FIG.dash} />
      <text x={M.right + FIG.gap * 1.5} y={y + FIG.label / 3} fontSize={FIG.label} fill="currentColor" fillOpacity={0.75}>
        {label}
      </text>
    </g>
  );
  return (
    <svg
      viewBox={`${M.left - FIG.gap * 3} ${WORDMARK_BOX.y - FIG.gap * 2} ${W + FIG.gap * 4.5 + FIG.labelWidth} ${WORDMARK_BOX.h + FIG.gap * 4}`}
      className="w-full text-text-secondary"
      role="img"
      aria-label="Anatomía del logotipo: altura de mayúscula, altura de las minúsculas, línea base y fondo del pulso"
    >
      <path d={BARBER_PATH} fill="currentColor" fillOpacity={0.28} />
      <path d={LYTICS_PATH} fill="currentColor" fillOpacity={0.55} />
      <path d={ARROW_PATH} fill="var(--color-brand)" />
      {guide(M.capTop, "mayúsculas · x")}
      {guide(M.xHeight, "minúsculas · punta de la flecha")}
      {guide(M.baseline, "línea base")}
      {guide(M.pulseBottom, "fondo del pulso · −1 x")}
      <line x1={M.left - FIG.gap} x2={M.left - FIG.gap} y1={M.capTop} y2={M.baseline} stroke="var(--color-brand)" strokeWidth={FIG.stroke * 1.5} />
      <text x={M.left - FIG.gap * 1.6} y={(M.capTop + M.baseline) / 2 + FIG.label / 3} fontSize={FIG.label} fill="var(--color-brand)" textAnchor="end" fontWeight={700}>
        x
      </text>
    </svg>
  );
}

/** Espacio de respeto: un «x» (la altura de la «B») por cada lado. */
function ClearSpaceFigure() {
  const pad = LOGO_X;
  const box = { x: WORDMARK_BOX.x - pad, y: WORDMARK_BOX.y - pad, w: WORDMARK_BOX.w + pad * 2, h: WORDMARK_BOX.h + pad * 2 };
  const corners = [
    [box.x, box.y],
    [box.x + box.w - pad, box.y],
    [box.x, box.y + box.h - pad],
    [box.x + box.w - pad, box.y + box.h - pad],
  ];
  return (
    <svg viewBox={`${box.x - FIG.gap} ${box.y - FIG.gap} ${box.w + FIG.gap * 2} ${box.h + FIG.gap * 2}`} className="w-full text-text-secondary" role="img" aria-label="Espacio de respeto alrededor del logotipo">
      <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="none" stroke="currentColor" strokeOpacity={0.4} strokeWidth={FIG.stroke} strokeDasharray={FIG.dash} />
      {corners.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={pad} height={pad} fill="var(--color-brand)" fillOpacity={0.12} stroke="var(--color-brand)" strokeOpacity={0.5} strokeWidth={FIG.stroke / 2} />
      ))}
      <path d={BARBER_PATH} fill="currentColor" />
      <path d={LYTICS_PATH} fill="currentColor" fillOpacity={0.6} />
      <path d={ARROW_PATH} fill="currentColor" fillOpacity={0.6} />
    </svg>
  );
}

const MEASURES = [
  { label: "La punta llega", value: "a las minúsculas", text: "La flecha termina a la altura de la «a» y la «c»: remata el nombre sin competir con la «B» ni con la «l»." },
  { label: "El pulso baja", value: "1 x", text: "por debajo de la línea base, más que el descendente de la «y». Arranca bajo la «i»: por eso el logo necesita aire abajo." },
  { label: "Espacio de respeto", value: "1 x", text: "por cada lado, libre de texto, iconos y bordes. En el componente equivale a 0,5 × height." },
];

/** Las medidas en «x»: anatomía con sus guías o el aire de respeto, a elección. */
export function BrandAnatomy() {
  const [view, setView] = React.useState<"anatomy" | "space">("anatomy");
  return (
    <div className="space-y-6">
      <GlowCard className="space-y-5 p-6">
        <SegmentedControl
          label="Qué medir"
          size="sm"
          options={[
            { value: "anatomy", label: "Alturas" },
            { value: "space", label: "Aire" },
          ]}
          value={view}
          onChange={(value) => setView(value as "anatomy" | "space")}
        />
        <div key={view} className="dos-rise text-text-primary">
          {view === "anatomy" ? <AnatomyFigure /> : <ClearSpaceFigure />}
        </div>
      </GlowCard>
      <div className="grid gap-6 md:grid-cols-3">
        {MEASURES.map((item) => (
          <div key={item.label}>
            <p className="text-xs text-text-muted">{item.label}</p>
            <p className="font-heading text-2xl font-bold text-text-primary">{item.value}</p>
            <p className="mt-1 text-sm text-text-secondary">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
