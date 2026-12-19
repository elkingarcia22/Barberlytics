import * as React from "react";
import { BarListSkeleton } from "@/components/charts";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { SkeletonAttentionCenter, SkeletonFilterRow, SkeletonTabbedDrawer, Spinner } from "@/components/feedback";
import { ThemaTabs } from "@/components/navigation/ThemaTabs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { DocVisual } from "../../types";
import { Miniature, Pinned } from "../../layout/visuals/shared";

/** La ficha de ScreenSkeletons: lo que se ve de Clientes y de un cajón de ajustes mientras llegan. */

const LOAD_MS = 1600;
const DRAWER = { width: 380, height: 318, scale: 0.6 } as const;

const RULES = ["Cumpleaños", "Primera visita", "No ha vuelto en 60 días", "Dejó una mala nota"] as const;

function LoadedDrawer() {
  return (
    <div className="flex flex-col gap-4">
      <ThemaTabs className="mb-0" activeTabId="moments" onTabChange={() => undefined} tabs={[{ id: "moments", label: "Momentos" }, { id: "messages", label: "Mensajes" }]} />
      <ListItemGroup>
        {RULES.map((rule) => (
          <ListItem key={rule} size="sm" title={rule} description="Se envía por mensaje" />
        ))}
      </ListItemGroup>
    </div>
  );
}

/** Vuelve a cargar el cajón: la silueta y lo que llega ocupan el mismo sitio. */
function ReloadScene() {
  const [loading, setLoading] = React.useState(true);
  React.useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => setLoading(false), LOAD_MS);
    return () => window.clearTimeout(timer);
  }, [loading]);
  return (
    <div className="flex w-full max-w-md flex-col gap-4 text-left">
      <div className="min-h-[17rem] rounded-2xl border border-border/60 bg-surface p-4 shadow-card">{loading ? <SkeletonTabbedDrawer rows={4} /> : <LoadedDrawer />}</div>
      <Button variant="outline" size="sm" className="self-start" disabled={loading} onClick={() => setLoading(true)}>
        Cargar otra vez
      </Button>
    </div>
  );
}

export const screenSkeletonsVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Cuatro trozos de pantalla que se repiten. Toca uno.",
    items: [
      { id: "attention", label: "Avisos", note: "Un AttentionCenter cerrado: su tarjeta, el tono y las dos líneas.", code: "<SkeletonAttentionCenter />", render: () => <SkeletonAttentionCenter className="w-80" /> },
      { id: "filters", label: "Fila de filtros", note: "Tantos filtros como tendrá la pantalla, con anchos distintos.", code: "<SkeletonFilterRow count={3} />", render: () => <Miniature width={600} height={40} scale={0.55}><SkeletonFilterRow count={3} /></Miniature> },
      { id: "drawer", label: "Cajón con pestañas", note: "La tira de pestañas y, debajo, una lista o un formulario.", code: '<SkeletonTabbedDrawer tabs={2} body="list" rows={4} />', render: () => <Miniature {...DRAWER}><SkeletonTabbedDrawer rows={4} /></Miniature> },
      { id: "bars", label: "Lista de barras", note: "Vive con las gráficas y pinta el título de verdad.", code: '<BarListSkeleton title="Por qué no volvieron" />', render: () => <Miniature {...DRAWER}><BarListSkeleton title="Por qué no volvieron" rows={4} /></Miniature> },
    ],
  },
  anatomy: {
    lead: "El marco es el real; lo que espera es solo el contenido.",
    render: () => (
      <Pinned className="w-full max-w-sm" pins={[{ left: "-3%", top: "8%" }, { left: "-3%", top: "45%" }, { left: "103%", top: "70%" }]}>
        <SkeletonTabbedDrawer rows={4} />
      </Pinned>
    ),
    marks: [
      "La tira de pestañas, con las que de verdad tendrá.",
      "Las filas: la misma altura y separación que la lista que llega.",
      "Todo es una región de carga: el lector de pantalla oye «Cargando» una vez.",
    ],
  },
  cases: {
    lead: "Lo que se ajusta para que se parezca a lo que viene.",
    items: [
      { id: "form", label: "Un formulario", note: "`body=\"form\"`: campos con su etiqueta en vez de filas.", code: '<SkeletonTabbedDrawer body="form" rows={3} />', render: () => <Miniature {...DRAWER}><SkeletonTabbedDrawer body="form" rows={3} /></Miniature> },
      { id: "tabs", label: "Tres pestañas", note: "Las que tendrá la pantalla, no más.", code: "<SkeletonTabbedDrawer tabs={3} rows={3} />", render: () => <Miniature {...DRAWER}><SkeletonTabbedDrawer tabs={3} rows={3} /></Miniature> },
      { id: "boundary", label: "Con QueryBoundary", note: "Cargando, vacío y error ocupan el mismo sitio.", code: "<QueryBoundary query={query} skeleton={<SkeletonAttentionCenter />}>…</QueryBoundary>", render: () => <SkeletonAttentionCenter className="w-72" /> },
    ],
  },
  states: {
    lead: "Del hueco al contenido, sin que nada salte.",
    items: [
      { id: "loading", label: "Cargando", render: () => <Miniature {...DRAWER}><SkeletonTabbedDrawer rows={4} /></Miniature> },
      { id: "ready", label: "Llegó", note: "El contenido cae donde estaba su silueta.", render: () => <Miniature {...DRAWER}><LoadedDrawer /></Miniature> },
    ],
  },
  inAction: { lead: "Abrir los momentos de Fidelización: primero la silueta, después las reglas en el mismo sitio.", hint: "Toca «Cargar otra vez»", render: () => <ReloadScene /> },
  rules: [
    {
      title: "La silueta de lo que llega",
      bad: { note: "Un bloque gris: al llegar la lista, todo salta de sitio.", render: () => <Miniature {...DRAWER}><Skeleton className="h-56 w-full rounded-xl" /></Miniature> },
      good: { note: "Pestañas y filas: el ojo ya sabe dónde va a leer.", render: () => <Miniature {...DRAWER}><SkeletonTabbedDrawer rows={4} /></Miniature> },
    },
    {
      title: "Una pantalla espera con silueta, no girando",
      bad: { note: "Un girador en medio del vacío: no dice qué viene.", render: () => <Card className="flex h-32 w-72 items-center justify-center"><Spinner /></Card> },
      good: { note: "El girador se queda para una acción, como guardar.", render: () => <SkeletonAttentionCenter className="w-72" /> },
    },
    {
      title: "Lo que ya se sabe se pinta",
      bad: { note: "El título también espera, aunque siempre es el mismo.", render: () => <Miniature {...DRAWER}><Card className="flex flex-col gap-3 px-card"><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-4/5" /><Skeleton className="h-3 w-3/5" /></Card></Miniature> },
      good: { note: "El título sale de una vez; solo esperan las barras.", render: () => <Miniature {...DRAWER}><BarListSkeleton title="Por qué no volvieron" rows={4} /></Miniature> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "se salta la silueta: no tiene nada que tocar" },
    { key: "Lector de pantalla", does: "oye «Cargando» una sola vez, no cada barra" },
  ],
  checks: [
    { id: "shape", title: "Se parece a lo que llega", detail: "Las mismas filas, pestañas y alturas.", code: "rows={4} tabs={2}" },
    { id: "jump", title: "Nada salta", detail: "Al llegar el dato, la tarjeta mide lo mismo.", code: "<QueryBoundary skeleton={…}>" },
    { id: "title", title: "Lo conocido va de verdad", detail: "El título no espera si ya se sabe.", code: '<BarListSkeleton title="…" />' },
    { id: "motion", title: "Se queda quieta si se pide", detail: "Con movimiento reducido el brillo no corre.", code: "motion-reduce:animate-none" },
    { id: "reuse", title: "Sin otra silueta igual", detail: "Antes de dibujar una, mira si está aquí o en Skeleton.", code: '<SkeletonFor preset="list" />' },
  ],
  history: [
    { date: "18 dic 2026", title: "Ficha completa", body: "Tipos, anatomía, casos, estados, escena, haz y evita y lista propia." },
    { date: "18 dic 2026", title: "Pasan de los módulos al sistema", body: "Las siluetas repetidas de Clientes y Fidelización pasan al sistema." },
  ],
};
