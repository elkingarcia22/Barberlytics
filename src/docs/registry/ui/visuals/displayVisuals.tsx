import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { TEAM_PHOTOS } from "@/mocks/media";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";

/** Los bloques visuales de los primitivos que muestran (Badge, Alert, Avatar, Tabs y Tooltip). */

/* ── Badge ─────────────────────────────────────────────────────────────────────────────── */

const APPOINTMENTS = [
  { time: "09:00", name: "Carlos Rojas", status: "Atendido", variant: "positive" },
  { time: "10:30", name: "Andrés Gómez", status: "Confirmada", variant: "info" },
  { time: "11:15", name: "Julián Mora", status: "Llega tarde", variant: "warning" },
  { time: "12:00", name: "Felipe Díaz", status: "No asistió", variant: "negative" },
] as const;

function DayList() {
  const [filter, setFilter] = React.useState<string | null>(null);
  const rows = APPOINTMENTS.filter((row) => !filter || row.status === filter);
  return (
    <div className="w-full max-w-sm rounded-3xl border border-border/60 bg-surface shadow-premium">
      <div className="flex items-center justify-between border-b border-border/60 px-5 py-4">
        <p className="text-sm font-semibold text-text-primary">Hoy · Mateo</p>
        {filter && (
          <Button variant="ghost" size="xs" onClick={() => setFilter(null)}>
            Ver todas
          </Button>
        )}
      </div>
      <ul className="divide-y divide-border/60">
        {rows.map((row) => (
          <li key={row.time} className="dos-rise flex items-center justify-between gap-3 px-5 py-3">
            <span className="flex flex-col">
              <span className="text-sm font-medium text-text-primary">{row.name}</span>
              <span className="text-xs tabular-nums text-text-muted">{row.time}</span>
            </span>
            <button type="button" onClick={() => setFilter(row.status)} className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Badge variant={row.variant}>{row.status}</Badge>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const badgeVisual: DocVisual = {
  variants: {
    lead: "Las de estado dicen cómo va algo; las demás clasifican. Toca una.",
    items: [
      { id: "positive", label: "Positivo", note: "Terminado o al día: atendido, pagado, activo.", code: '<Badge variant="positive">Atendido</Badge>', render: () => <Badge variant="positive">Atendido</Badge> },
      { id: "info", label: "Informativo", note: "En curso, sin alarma: confirmada, en espera.", code: '<Badge variant="info">Confirmada</Badge>', render: () => <Badge variant="info">Confirmada</Badge> },
      { id: "warning", label: "Atención", note: "Hay que mirarlo pronto: llega tarde, por vencer.", code: '<Badge variant="warning">Llega tarde</Badge>', render: () => <Badge variant="warning">Llega tarde</Badge> },
      { id: "negative", label: "Negativo", note: "Algo salió mal: no asistió, rechazado.", code: '<Badge variant="negative">No asistió</Badge>', render: () => <Badge variant="negative">No asistió</Badge> },
      { id: "default", label: "Marca", note: "Lo nuevo o destacado; con medida, uno por vista.", code: "<Badge>Nuevo</Badge>", render: () => <Badge>Nuevo</Badge> },
      { id: "secondary", label: "Secundario", note: "Categorías y filtros aplicados.", code: '<Badge variant="secondary">Barba</Badge>', render: () => <Badge variant="secondary">Barba</Badge> },
      { id: "outline", label: "Contorno", note: "Metadatos que no compiten: duración, sede.", code: '<Badge variant="outline">45 min</Badge>', render: () => <Badge variant="outline">45 min</Badge> },
      { id: "neutral", label: "Neutro", note: "Apagado o archivado.", code: '<Badge variant="neutral">Archivado</Badge>', render: () => <Badge variant="neutral">Archivado</Badge> },
    ],
  },
  inAction: { lead: "El día de un barbero: el estado de cada cita en una palabra. Toca uno para filtrar.", hint: "Toca un estado", render: () => <DayList /> },
  rules: [
    {
      title: "El estado no se dice solo con color",
      bad: { note: "Puntos de colores: quien no distingue rojo y verde no sabe cuál es cuál.", render: () => <div className="flex gap-3">{["bg-success", "bg-warning", "bg-destructive"].map((tone) => <span key={tone} className={cn("size-3 rounded-full", tone)} />)}</div> },
      good: { note: "La palabra va escrita; el color solo la refuerza.", render: () => <div className="flex flex-wrap gap-2"><Badge variant="positive">Atendido</Badge><Badge variant="warning">Llega tarde</Badge><Badge variant="negative">No asistió</Badge></div> },
    },
    {
      title: "Una o dos palabras",
      bad: { note: "Una frase en un badge se corta y deja de leerse de un vistazo.", render: () => <Badge variant="info" className="max-w-[180px]">El cliente confirmó por SMS ayer</Badge> },
      good: { note: "La palabra en el badge; el detalle, en el texto de la fila.", render: () => <div className="flex flex-col items-start gap-1"><Badge variant="info">Confirmada</Badge><span className="text-xs text-text-muted">Por SMS, ayer a las 18:20</span></div> },
    },
  ],
};

/* ── Alert ─────────────────────────────────────────────────────────────────────────────── */

function PaymentAlert() {
  const [state, setState] = React.useState<"failed" | "retrying" | "ok">("failed");
  const retry = () => {
    setState("retrying");
    window.setTimeout(() => setState("ok"), 1200);
  };
  return (
    <div className="w-full max-w-md">
      {state === "ok" ? (
        <Alert key="ok" variant="success" className="dos-rise">
          <ThemaIcon name="success" />
          <AlertTitle>Pago recibido</AlertTitle>
          <AlertDescription>La suscripción de Barberlytics queda al día hasta el 16 de enero.</AlertDescription>
        </Alert>
      ) : (
        <Alert key="failed" variant="destructive" className="dos-rise">
          <ThemaIcon name="error" />
          <AlertTitle>No pudimos cobrar la suscripción</AlertTitle>
          <AlertDescription>La tarjeta terminada en 4417 fue rechazada. La agenda online se pausa en 3 días.</AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline" onClick={retry} disabled={state === "retrying"}>
              {state === "retrying" ? "Reintentando…" : "Reintentar"}
            </Button>
          </AlertAction>
        </Alert>
      )}
    </div>
  );
}

const ALERTS = [
  { id: "info", label: "Informativo", icon: "info", title: "Nuevo horario de festivos", body: "El 25 de diciembre la sede abre de 9 a 13." },
  { id: "success", label: "Éxito", icon: "success", title: "Nómina enviada", body: "Los 8 barberos ya tienen su comprobante." },
  { id: "warning", label: "Atención", icon: "warning", title: "Quedan 3 citas sin confirmar", body: "Mañana antes de las 11." },
  { id: "destructive", label: "Error", icon: "error", title: "No se pudo enviar el SMS", body: "El número de Andrés no es válido." },
] as const;

export const alertVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El tono dice cuánto importa; el texto, qué pasó y qué hacer.",
    items: ALERTS.map((alert) => ({
      id: alert.id,
      label: alert.label,
      note: alert.body,
      code: `<Alert variant="${alert.id}">`,
      render: () => (
        <Alert variant={alert.id} className="w-[260px]">
          <ThemaIcon name={alert.icon} />
          <AlertTitle>{alert.title}</AlertTitle>
          <AlertDescription>{alert.body}</AlertDescription>
        </Alert>
      ),
    })),
  },
  inAction: { lead: "Un cobro que falló: la alerta dice qué pasó, qué sigue y deja arreglarlo ahí mismo.", hint: "Toca «Reintentar»", render: () => <PaymentAlert /> },
  rules: [
    {
      title: "Dice qué pasó y qué hacer",
      bad: { note: "«Error» no ayuda a nadie a seguir.", render: () => <Alert variant="destructive" className="w-[280px]"><ThemaIcon name="error" /><AlertTitle>Error</AlertTitle><AlertDescription>Algo salió mal.</AlertDescription></Alert> },
      good: { note: "La causa en una frase y el siguiente paso a mano.", render: () => <Alert variant="destructive" className="w-[280px]"><ThemaIcon name="error" /><AlertTitle>No se pudo enviar el SMS</AlertTitle><AlertDescription>El número de Andrés tiene 9 dígitos. Corrígelo en su ficha.</AlertDescription></Alert> },
    },
    {
      title: "Una alerta por pantalla",
      bad: { note: "Tres alertas apiladas: ninguna destaca.", render: () => <div className="flex w-[260px] flex-col gap-2">{ALERTS.slice(0, 3).map((alert) => <Alert key={alert.id} variant={alert.id}><ThemaIcon name={alert.icon} /><AlertTitle>{alert.title}</AlertTitle></Alert>)}</div> },
      good: { note: "La que importa arriba; lo demás, a Por atender.", render: () => <Alert variant="warning" className="w-[260px]"><ThemaIcon name="warning" /><AlertTitle>Quedan 3 citas sin confirmar</AlertTitle><AlertDescription>Mañana antes de las 11.</AlertDescription></Alert> },
    },
  ],
};

/* ── Avatar ────────────────────────────────────────────────────────────────────────────── */

const TEAM = [
  { name: "Mateo Ruiz", photo: TEAM_PHOTOS["team-04"] },
  { name: "Daniela Osorio", photo: TEAM_PHOTOS["team-01"] },
  { name: "Santiago Pérez", photo: TEAM_PHOTOS["team-07"] },
  { name: "Julián Mora", photo: undefined },
] as const;

const initials = (name: string) => name.split(" ").map((part) => part[0]).slice(0, 2).join("");

function Person({ name, photo, size, online }: { name: string; photo?: string; size?: "sm" | "default" | "lg"; online?: boolean }) {
  return (
    <Avatar size={size}>
      {photo && <AvatarImage src={photo} alt={name} />}
      <AvatarFallback>{initials(name)}</AvatarFallback>
      {online && <AvatarBadge className="bg-success" />}
    </Avatar>
  );
}

function TeamPicker() {
  const [picked, setPicked] = React.useState("Mateo Ruiz");
  return (
    <div className="w-full max-w-sm rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <p className="text-sm font-semibold text-text-primary">¿Con quién?</p>
      <div role="radiogroup" aria-label="Barbero" className="mt-4 grid grid-cols-4 gap-2">
        {TEAM.map((person) => (
          <button
            key={person.name}
            type="button"
            role="radio"
            aria-checked={picked === person.name}
            onClick={() => setPicked(person.name)}
            className={cn("flex flex-col items-center gap-2 rounded-2xl p-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", picked === person.name ? "bg-primary/10" : "hover:bg-muted")}
          >
            <span className={cn("rounded-full ring-2 ring-offset-2 ring-offset-surface transition-all", picked === person.name ? "ring-primary" : "ring-transparent")}>
              <Person name={person.name} photo={person.photo} size="lg" online={person.name !== "Julián Mora"} />
            </span>
            <span className="text-xs font-medium text-text-primary">{person.name.split(" ")[0]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export const avatarVisual: DocVisual = {
  sizes: {
    items: [
      { id: "sm", label: "sm", note: "Listas densas", render: () => <Person name="Mateo Ruiz" photo={TEAM[0].photo} size="sm" /> },
      { id: "default", label: "default", note: "Filas y tarjetas", render: () => <Person name="Mateo Ruiz" photo={TEAM[0].photo} /> },
      { id: "lg", label: "lg", note: "Fichas y selección", render: () => <Person name="Mateo Ruiz" photo={TEAM[0].photo} size="lg" /> },
    ],
  },
  states: {
    items: [
      { id: "photo", label: "Con foto", render: () => <Person name="Daniela Osorio" photo={TEAM[1].photo} size="lg" /> },
      { id: "initials", label: "Sin foto", note: "Las iniciales, nunca un hueco.", render: () => <Person name="Julián Mora" size="lg" /> },
      { id: "online", label: "Disponible", note: "El punto dice que atiende hoy.", render: () => <Person name="Santiago Pérez" photo={TEAM[2].photo} size="lg" online /> },
    ],
  },
  inAction: { lead: "Elegir barbero al reservar: la cara ayuda más que el nombre.", hint: "Elige un barbero", render: () => <TeamPicker /> },
  rules: [
    {
      title: "Siempre con nombre cerca",
      bad: { note: "Solo caras: no se sabe quién es quién.", render: () => <div className="flex gap-2">{TEAM.slice(0, 3).map((person) => <Person key={person.name} name={person.name} photo={person.photo} size="lg" />)}</div> },
      good: { note: "La cara reconoce; el nombre confirma. Y alt con el nombre.", render: () => <div className="flex flex-col gap-2">{TEAM.slice(0, 3).map((person) => <span key={person.name} className="flex items-center gap-2.5"><Person name={person.name} photo={person.photo} /><span className="text-sm font-medium text-text-primary">{person.name}</span></span>)}</div> },
    },
  ],
};

/* ── Tabs ──────────────────────────────────────────────────────────────────────────────── */

const TAB_DATA = [
  { id: "today", label: "Hoy", count: 12, revenue: "$540.000" },
  { id: "week", label: "Semana", count: 68, revenue: "$3,1 M" },
  { id: "month", label: "Mes", count: 284, revenue: "$12,8 M" },
] as const;

function PeriodTabs({ variant }: { variant?: "view" | "page" }) {
  return (
    <Tabs defaultValue="today" className="w-full max-w-sm">
      <TabsList variant={variant}>
        {TAB_DATA.map((tab) => (
          <TabsTrigger key={tab.id} value={tab.id}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {TAB_DATA.map((tab) => (
        <TabsContent key={tab.id} value={tab.id} className="dos-rise">
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border/60 bg-surface p-4">
              <p className="text-xs text-text-muted">Citas</p>
              <p className="font-heading text-2xl font-bold tabular-nums text-text-primary">{tab.count}</p>
            </div>
            <div className="rounded-2xl border border-border/60 bg-surface p-4">
              <p className="text-xs text-text-muted">Ingresos</p>
              <p className="font-heading text-2xl font-bold tabular-nums text-text-primary">{tab.revenue}</p>
            </div>
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}

export const tabsVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Dos pesos: cambiar la vista de un bloque o cambiar de sección en la página.",
    items: [
      { id: "view", label: "Vista", note: "Cambia lo que se ve dentro de un bloque: Hoy, Semana, Mes.", code: '<TabsList variant="view">', render: () => <PeriodTabs /> },
      { id: "page", label: "Página", note: "Las secciones de una pantalla: van arriba, una sola fila.", code: '<TabsList variant="page">', render: () => <PeriodTabs variant="page" /> },
    ],
  },
  inAction: { lead: "Las cifras del negocio por periodo: cambia de pestaña y el bloque se actualiza.", hint: "Cambia de periodo (también con las flechas)", render: () => <PeriodTabs /> },
  rules: [
    {
      title: "Pestañas para vistas hermanas, no para pasos",
      bad: { note: "«1. Datos · 2. Pago · 3. Listo» en pestañas deja saltarse pasos.", render: () => <Tabs defaultValue="a"><TabsList><TabsTrigger value="a">1. Datos</TabsTrigger><TabsTrigger value="b">2. Pago</TabsTrigger><TabsTrigger value="c">3. Listo</TabsTrigger></TabsList></Tabs> },
      good: { note: "Un recorrido con orden va con pasos y botón de seguir.", render: () => <div className="flex flex-col items-start gap-3"><div className="flex items-center gap-2 text-sm"><span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">1</span><span className="font-semibold text-text-primary">Datos</span><span className="h-px w-6 bg-border" /><span className="flex size-6 items-center justify-center rounded-full bg-muted text-xs text-text-secondary">2</span><span className="text-text-secondary">Pago</span></div><Button size="sm">Seguir</Button></div> },
    },
  ],
};

/* ── Tooltip ───────────────────────────────────────────────────────────────────────────── */

function IconToolbar() {
  const tools = [
    { icon: "edit", label: "Editar la cita" },
    { icon: "calendarAdd", label: "Reagendar" },
    { icon: "send", label: "Enviar recordatorio" },
    { icon: "download", label: "Descargar recibo" },
  ] as const;
  return (
    <div className="flex items-center gap-1 rounded-2xl border border-border/60 bg-surface p-1.5 shadow-premium">
      {tools.map((tool) => (
        <Tooltip key={tool.icon}>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" aria-label={tool.label}>
              <ThemaIcon name={tool.icon} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{tool.label}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}

export const tooltipVisual: DocVisual = {
  inAction: { lead: "La barra de una cita, solo con iconos: el tooltip dice qué hace cada uno (con el ratón o con Tab).", hint: "Pasa por los iconos o usa Tab", render: () => <IconToolbar /> },
  rules: [
    {
      title: "El tooltip aclara; no esconde lo esencial",
      bad: { note: "El precio solo aparece al pasar el ratón: en el celular no se ve nunca.", render: () => <span className="flex items-center gap-2 text-sm text-text-primary">Corte clásico <ThemaIcon name="info" className="size-4 text-text-muted" /></span> },
      good: { note: "Lo que hay que saber va a la vista; el tooltip, para el nombre de un icono.", render: () => <span className="flex items-center gap-3 text-sm text-text-primary">Corte clásico <span className="font-semibold tabular-nums">$30.000</span></span> },
    },
  ],
};
