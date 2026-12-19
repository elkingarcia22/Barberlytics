import * as React from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { LoadingRegion, SkeletonCards, SkeletonChart, SkeletonDetail, SkeletonList, SkeletonMetricRow, SkeletonTable } from "@/components/feedback";
import { cn } from "@/lib/utils";
import { AgendaGridSkeleton } from "@/components/scheduling";
import { saveBootSnapshot } from "./bootSnapshot";

/**
 * La silueta de cada pantalla mientras carga (la ruta perezosa, la sesión, el arranque): la misma
 * cabecera, pestañas, filtros y bloques que va a traer, en su orden y con su alto. Así al llegar el
 * contenido ocupa el mismo sitio y no parece que se cargó «otra» página. Se elige por la ruta; una
 * pantalla nueva sin silueta propia cae en la genérica (título, cifras y tabla).
 */

const range = (count: number) => Array.from({ length: count }, (_, index) => index);

/* ── Piezas de la cabecera y los filtros ──────────────────────────────────────────────── */

interface HeaderProps {
  /** Botones de la cabecera a la derecha (Libro de pagos, Cierre de caja…). */
  actions?: number;
  /** El botón del agente (Clipper), una píldora al final. */
  agent?: boolean;
}

/** Título y la descripción en una línea; a la derecha, las acciones y el agente. */
function Header({ actions = 0, agent = true }: HeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <Skeleton className="h-7 w-44" />
        <Skeleton className="h-3.5 w-96 max-w-full" />
      </div>
      <div className="flex items-center gap-2">
        {range(actions).map((index) => (
          <Skeleton key={index} className="h-8 w-28 rounded-lg max-sm:hidden" />
        ))}
        {agent && <Skeleton className="h-9 w-24 rounded-full" />}
      </div>
    </div>
  );
}

/** La pista de pestañas del módulo; la primera, la activa, un poco más marcada. */
function Tabs({ count }: { count: number }) {
  return (
    <div className="flex w-fit max-w-full gap-1 overflow-hidden rounded-xl border border-border/60 p-1">
      {range(count).map((index) => (
        <Skeleton key={index} className={cn("h-8 shrink-0 rounded-lg", index === 0 ? "w-24" : "w-20 opacity-50")} />
      ))}
    </div>
  );
}

/** El periodo: día · semana · mes y la fecha con sus flechas. */
function Period({ segmented = true }: { segmented?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {segmented && <Skeleton className="h-9 w-44 rounded-lg" />}
      <div className="flex items-center gap-2">
        <Skeleton className="size-7 rounded-full" />
        <Skeleton className="h-4 w-36" />
        <Skeleton className="size-7 rounded-full" />
      </div>
    </div>
  );
}

/** Una fila de selects (sucursal, barbero, forma de pago…). */
function Selects({ count }: { count: number }) {
  return (
    <div className="flex flex-wrap gap-2">
      {range(count).map((index) => (
        <Skeleton key={index} className="h-10 w-44 rounded-lg max-sm:w-full" />
      ))}
    </div>
  );
}

/** Las fichas que filtran (`FilterTiles`: categorías, estados, roles): cinco por fila, o seis si son más; en celular, una fila. */
function Tiles({ count, title = true }: { count: number; title?: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      {title && <Skeleton className="h-4 w-40" />}
      <div className={cn("flex gap-stack overflow-hidden sm:grid sm:grid-cols-3", count <= 5 ? "xl:grid-cols-5" : "xl:grid-cols-6")}>
        {range(count).map((index) => (
          <div key={index} className="flex w-44 shrink-0 items-center gap-2 rounded-xl border border-border/60 p-2 sm:w-auto">
            <Skeleton className="size-6 shrink-0 rounded-md" />
            <Skeleton className="h-3.5 flex-1" />
            <Skeleton className="h-4 w-6 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** «Por atender» cerrado: el chip del tono, título y detalle, y el «Ver los temas». */
function Attention() {
  return (
    <Card className="flex items-center gap-3 border-l-2 px-card py-3">
      <Skeleton className="size-8 shrink-0 rounded-lg" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <Skeleton className="h-4 w-56 max-w-full" />
        <Skeleton className="h-3 w-40 max-w-full" />
      </div>
      <Skeleton className="h-3.5 w-20" />
    </Card>
  );
}

/** Un resumen de texto (el «Cómo te fue» de Métricas, la barra de estado de Nómina). */
function Summary({ lines = 3 }: { lines?: number }) {
  return (
    <Card className="flex flex-col gap-3 p-card">
      <Skeleton className="h-5 w-52" />
      {range(lines).map((index) => (
        <Skeleton key={index} className={cn("h-3.5", index === lines - 1 ? "w-3/5" : "w-full")} />
      ))}
    </Card>
  );
}

function Page({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-section">{children}</div>;
}

/* ── Por pantalla ──────────────────────────────────────────────────────────────────────── */

const calendar = (
  <div className="flex flex-col gap-3">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Skeleton className="h-8 w-32 rounded-lg" />
        <Period segmented={false} />
        <Skeleton className="h-8 w-20 rounded-lg" />
      </div>
      <div className="flex items-center gap-2">
        <Skeleton className="h-8 w-32 rounded-lg" />
        <Skeleton className="h-8 w-20 rounded-lg" />
      </div>
    </div>
    <AgendaGridSkeleton columns={5} hours={9} />
  </div>
);

const metrics = (
  <Page>
    <Header />
    <Summary />
    <Tabs count={5} />
    <Period />
    <Selects count={2} />
    <SkeletonMetricRow count={4} />
    <SkeletonChart shape="line" height={240} />
  </Page>
);

const customersList = (
  <Page>
    <Header agent={false} />
    <Tabs count={4} />
    <SkeletonMetricRow />
    <Attention />
    <SkeletonTable rows={8} />
  </Page>
);

const customersFollowUps = (
  <Page>
    <Header />
    <Tabs count={4} />
    <SkeletonMetricRow />
    <Attention />
    <Card className="p-card">
      <SkeletonList rows={6} />
    </Card>
  </Page>
);

const customersInsights = (
  <Page>
    <Header agent={false} />
    <Tabs count={4} />
    <Tiles count={4} title={false} />
    <Selects count={3} />
    <SkeletonMetricRow count={4} />
    <div className="grid gap-stack lg:grid-cols-[2fr_1fr]">
      <SkeletonChart shape="bar" height={240} />
      <SkeletonChart shape="donut" height={240} />
    </div>
  </Page>
);

const detail = (
  <Page>
    <SkeletonDetail />
  </Page>
);

const loyaltyList = (
  <Page>
    <Header agent={false} />
    <Tabs count={4} />
    <SkeletonTable rows={8} />
  </Page>
);

const loyaltySummary = (
  <Page>
    <Header agent={false} />
    <Tabs count={4} />
    <Card className="flex flex-wrap items-center gap-3 p-card">
      <Skeleton className="h-4 w-16" />
      <Selects count={4} />
    </Card>
    <SkeletonMetricRow count={4} />
    <div className="grid gap-stack lg:grid-cols-2">
      <SkeletonChart shape="line" height={220} />
      <SkeletonChart shape="bar" height={220} />
    </div>
  </Page>
);

const catalog = (
  <Page>
    <Header />
    <Tabs count={2} />
    <Tiles count={6} />
    <SkeletonMetricRow />
    <Attention />
    <SkeletonTable rows={8} />
  </Page>
);

const transactions = (
  <Page>
    <Header actions={3} />
    <div className="flex flex-wrap items-center justify-between gap-stack">
      <Period />
      <Selects count={3} />
    </div>
    <SkeletonMetricRow count={4} />
    <Tiles count={5} />
    <SkeletonTable rows={8} />
  </Page>
);

const expenses = (
  <Page>
    <Header agent={false} />
    <Tabs count={4} />
    <Period segmented={false} />
    <SkeletonMetricRow />
    <SkeletonTable rows={8} />
  </Page>
);

const payroll = (
  <Page>
    <Header />
    <Period segmented={false} />
    <Summary lines={1} />
    <SkeletonMetricRow count={4} />
    <SkeletonTable rows={6} />
  </Page>
);

const myPay = (
  <Page>
    <Header actions={2} />
    <Tabs count={3} />
    <Period segmented={false} />
    <SkeletonMetricRow count={4} />
    <SkeletonTable rows={6} />
  </Page>
);

const portfolio = (
  <Page>
    <Header />
    <SkeletonMetricRow />
    <Card className="p-card">
      <SkeletonList rows={6} />
    </Card>
  </Page>
);

const team = (
  <Page>
    <Header agent={false} />
    <Tiles count={6} />
    <SkeletonMetricRow />
    <Attention />
    <SkeletonTable rows={6} />
  </Page>
);

const teamSection = (
  <Page>
    <Header agent={false} />
    <SkeletonCards count={6} height="h-40" />
  </Page>
);

/** Horas de trabajo: sus pestañas, la semana y la rejilla de turnos. */
const workHours = (
  <Page>
    <Header />
    <Tabs count={4} />
    <Period segmented={false} />
    <SkeletonTable rows={8} />
  </Page>
);

/** Ausencias, la fila y el orden: dos pestañas y su lista. */
const tabbedList = (
  <Page>
    <Header actions={1} />
    <Tabs count={2} />
    <Card className="p-card">
      <SkeletonList rows={6} />
    </Card>
  </Page>
);

const simpleList = (
  <Page>
    <Header agent={false} />
    <Card className="p-card">
      <SkeletonList rows={8} />
    </Card>
  </Page>
);

/** El índice de Configuración: dos columnas de secciones, cada una una fila con icono, nombre y detalle. */
const settingsHome = (
  <Page>
    <Header />
    <div className="grid gap-x-stack gap-y-section md:grid-cols-2">
      {range(2).map((column) => (
        <div key={column} className="flex flex-col gap-3">
          <Skeleton className="h-4 w-24" />
          {range(7).map((index) => (
            <Card key={index} className="flex items-center gap-3 px-4 py-3.5">
              <Skeleton className="size-8 shrink-0 rounded-lg" />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <Skeleton className="h-3.5 w-32" />
                <Skeleton className="h-3 w-4/5" />
              </div>
              <Skeleton className="size-4 rounded" />
            </Card>
          ))}
        </div>
      ))}
    </div>
  </Page>
);

/** Una sección de Configuración: el título y su formulario. */
const settingsSection = (
  <Page>
    <Header agent={false} />
    <Card className="flex flex-col gap-5 p-card">
      {range(5).map((index) => (
        <div key={index} className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      ))}
    </Card>
  </Page>
);

/** El sistema de diseño: la página (título, entrada y sus bloques) y a la derecha el índice «En esta página». */
const docs = (
  <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_13rem]">
    <Page>
      <div className="flex flex-col gap-2.5">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-3.5 w-[28rem] max-w-full" />
      </div>
      {range(2).map((index) => (
        <div key={index} className="flex flex-col gap-3">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-3.5 w-80 max-w-full" />
          <Card className="h-72" />
        </div>
      ))}
    </Page>
    <div className="hidden flex-col gap-3 lg:flex">
      <Skeleton className="h-8 w-full rounded-xl" />
      {range(5).map((index) => (
        <Skeleton key={index} className={cn("ml-4 h-3", index % 2 ? "w-20" : "w-24")} />
      ))}
      {range(3).map((index) => (
        <Skeleton key={`g${index}`} className="h-4 w-28" />
      ))}
    </div>
  </div>
);

const fallback = (
  <Page>
    <Header />
    <SkeletonMetricRow />
    <SkeletonTable />
  </Page>
);

/** Las rutas, de la más concreta a la más general: gana la primera que encaja. */
const ROUTES: readonly { match: RegExp; skeleton: React.ReactNode }[] = [
  { match: /^\/docs/, skeleton: docs },
  { match: /^\/calendario/, skeleton: calendar },
  { match: /^\/(metricas|dashboard)?\/?$/, skeleton: metrics },
  { match: /^\/clientes\/seguimiento/, skeleton: customersFollowUps },
  { match: /^\/clientes\/(barberos|metricas|retencion)/, skeleton: customersInsights },
  { match: /^\/clientes\/[^/]+/, skeleton: detail },
  { match: /^\/clientes/, skeleton: customersList },
  { match: /^\/fidelizacion\/metricas/, skeleton: loyaltySummary },
  { match: /^\/fidelizacion\/campanas\/[^/]+/, skeleton: detail },
  { match: /^\/fidelizacion/, skeleton: loyaltyList },
  { match: /^\/servicios\/orden/, skeleton: simpleList },
  { match: /^\/(servicios|productos)\/[^/]+/, skeleton: detail },
  { match: /^\/servicios/, skeleton: catalog },
  { match: /^\/productos/, skeleton: catalog },
  { match: /^\/transacciones/, skeleton: transactions },
  { match: /^\/gastos/, skeleton: expenses },
  { match: /^\/nomina/, skeleton: payroll },
  { match: /^\/mi-pago/, skeleton: myPay },
  { match: /^\/mi-cartera/, skeleton: portfolio },
  { match: /^\/usuarios\/miembros\/[^/]+/, skeleton: detail },
  { match: /^\/usuarios\/horarios/, skeleton: workHours },
  { match: /^\/usuarios\/(ausencias|fila|orden)/, skeleton: tabbedList },
  { match: /^\/usuarios\/niveles/, skeleton: simpleList },
  { match: /^\/usuarios\/.+/, skeleton: teamSection },
  { match: /^\/usuarios/, skeleton: team },
  { match: /^\/configuracion\/.+/, skeleton: settingsSection },
  { match: /^\/configuracion/, skeleton: settingsHome },
];

export function RouteSkeleton({ pathname, label }: { pathname: string; label?: string }) {
  const skeleton = ROUTES.find((route) => route.match.test(pathname))?.skeleton ?? fallback;
  const ref = React.useRef<HTMLDivElement>(null);
  // La foto para la próxima carga (`public/boot-skeleton.js` la dibuja antes de que llegue el
  // JavaScript). Se toma ya, en el siguiente cuadro: la geometría no espera al fundido.
  React.useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (ref.current) saveBootSnapshot(ref.current, pathname);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);
  return (
    <LoadingRegion ref={ref} label={label} className="skeleton-instant w-full">
      {skeleton}
    </LoadingRegion>
  );
}
