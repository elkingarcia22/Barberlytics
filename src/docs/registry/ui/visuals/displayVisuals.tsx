import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { TEAM_PHOTOS } from "@/mocks/media";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";

/** Los bloques visuales de los primitivos que muestran (Badge, Alert, Avatar, Tabs y Tooltip). */

/** El número de una parte en la anatomía: se pega encima de la pieza (el padre va `relative`). */
export function AnatomyPin({ n, className }: { n: number; className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute z-raised flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-card", className)}>
      {n}
    </span>
  );
}

/** La entrada de historial que comparten todas las fichas rehechas el 17 de diciembre. */
export const MOLD_HISTORY = { date: "17 dic 2026", title: "Ficha con el molde de Botón", body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad." } as const;

/* ── Badge ─────────────────────────────────────────────────────────────────────────────── */

const APPOINTMENTS = [
  { time: "09:00", name: "Carlos Rojas", status: "Atendido", variant: "positive" },
  { time: "10:30", name: "Andrés Gómez", status: "Confirmada", variant: "info" },
  { time: "11:15", name: "Julián Mora", status: "Llega tarde", variant: "warning" },
  { time: "12:00", name: "Felipe Díaz", status: "No vino", variant: "negative" },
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
      { id: "negative", label: "Negativo", note: "Algo salió mal: no vino, rechazado.", code: '<Badge variant="negative">No vino</Badge>', render: () => <Badge variant="negative">No vino</Badge> },
      { id: "default", label: "Marca", note: "Lo nuevo o destacado; con medida, uno por vista.", code: "<Badge>Nuevo</Badge>", render: () => <Badge>Nuevo</Badge> },
      { id: "secondary", label: "Secundario", note: "Categorías y filtros aplicados.", code: '<Badge variant="secondary">Barba</Badge>', render: () => <Badge variant="secondary">Barba</Badge> },
      { id: "outline", label: "Contorno", note: "Metadatos que no compiten: duración, sucursal.", code: '<Badge variant="outline">45 min</Badge>', render: () => <Badge variant="outline">45 min</Badge> },
      { id: "neutral", label: "Neutro", note: "Apagado o archivado.", code: '<Badge variant="neutral">Archivado</Badge>', render: () => <Badge variant="neutral">Archivado</Badge> },
    ],
  },
  anatomy: {
    lead: "Una píldora de una línea: el tono, un icono opcional y la palabra.",
    render: () => (
      <span className="relative inline-flex scale-150">
        <Badge variant="positive">
          <ThemaIcon name="check" />
          Pagada
        </Badge>
        <AnatomyPin n={1} className="-left-3 -top-3 scale-[0.67]" />
        <AnatomyPin n={2} className="-bottom-4 left-1 scale-[0.67]" />
        <AnatomyPin n={3} className="-right-3 -top-3 scale-[0.67]" />
      </span>
    ),
    marks: [
      "El contenedor: 20 px de alto, radio corto y el fondo del tono (variant).",
      "El icono, opcional: va a 12 px y repite el sentido, nunca lo sustituye.",
      "La palabra: una o dos, sin salto de línea (whitespace-nowrap).",
    ],
  },
  cases: {
    lead: "Lo que se arma con un badge en la barbería.",
    items: [
      { id: "with-icon", label: "Con icono", note: "El icono va delante y a 12 px.", code: '<Badge variant="warning"><ThemaIcon name="clock" />Llega tarde</Badge>', render: () => <Badge variant="warning"><ThemaIcon name="clock" />Llega tarde</Badge> },
      { id: "count", label: "Cuenta", note: "Un número junto a un filtro o una pestaña.", code: '<Badge variant="secondary">3</Badge>', render: () => <span className="flex items-center gap-2 text-sm font-medium text-text-primary">Sin confirmar <Badge variant="secondary" className="tabular-nums">3</Badge></span> },
      { id: "link", label: "Como enlace", note: "asChild lo vuelve enlace sin perder la forma.", code: '<Badge asChild variant="outline"><a href="#">Sede Centro</a></Badge>', render: () => <Badge asChild variant="outline"><a href="#sede-centro" onClick={(event) => event.preventDefault()}>Sede Centro</a></Badge> },
    ],
  },
  inAction: { lead: "El día de un barbero: el estado de cada cita en una palabra. Toca uno para filtrar.", hint: "Toca un estado", render: () => <DayList /> },
  checks: [
    { id: "word", title: "La palabra dice el estado", detail: "El color refuerza; sin él, la palabra se sigue entendiendo.", code: '<Badge variant="negative">No asistió</Badge>' },
    { id: "short", title: "Una o dos palabras", detail: "El detalle va en el texto de la fila, no dentro del badge.", code: "Confirmada · Por SMS, ayer" },
    { id: "semantic", title: "El tono sale del significado", detail: "positive, info, warning, negative para estados; default solo para lo nuevo.", code: 'variant="warning"' },
    { id: "interactive", title: "Si se toca, es un botón", detail: "Un badge que filtra va dentro de un <button> o con asChild, con foco visible.", code: "<button><Badge>…</Badge></button>" },
    { id: "contrast", title: "Contraste de 4,5:1 o más", detail: "El texto de 12 px sobre el fondo tenue: mídelo arriba en claro y oscuro.", code: "AA · texto normal" },
  ],
  history: [
    MOLD_HISTORY,
    { date: "16 dic 2026", title: "Estados que pasan AA", body: "El texto de los tonos de estado se lee con 4,5:1 en cualquier tema y modo." },
    { date: "20 sep 2026", title: "Nace Badge", body: "Llega con el andamiaje del sistema y sus variantes de estado." },
  ],
  rules: [
    {
      title: "El estado no se dice solo con color",
      bad: { note: "Puntos de colores: quien no distingue rojo y verde no sabe cuál es cuál.", render: () => <div className="flex gap-3">{["bg-success", "bg-warning", "bg-destructive"].map((tone) => <span key={tone} className={cn("size-3 rounded-full", tone)} />)}</div> },
      good: { note: "La palabra va escrita; el color solo la refuerza.", render: () => <div className="flex flex-wrap gap-2"><Badge variant="positive">Atendido</Badge><Badge variant="warning">Llega tarde</Badge><Badge variant="negative">No vino</Badge></div> },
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
  { id: "default", label: "Neutra", icon: "notification", title: "Cambió la política de cancelación", body: "Desde el lunes se cancela hasta 2 horas antes." },
  { id: "info", label: "Informativo", icon: "info", title: "Nuevo horario de festivos", body: "El 25 de diciembre la sucursal abre de 9 a 13." },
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
  anatomy: {
    lead: "Una rejilla de dos columnas: el icono a la izquierda y el texto a su lado; la acción, arriba a la derecha.",
    render: () => (
      <div className="relative w-full max-w-[340px]">
        <Alert variant="warning">
          <ThemaIcon name="warning" />
          <AlertTitle>Quedan 3 citas sin confirmar</AlertTitle>
          <AlertDescription>Mañana antes de las 11. Un recordatorio suele bastar.</AlertDescription>
          <AlertAction>
            <Button size="xs" variant="outline">Avisar</Button>
          </AlertAction>
        </Alert>
        <AnatomyPin n={1} className="-left-2 top-3" />
        <AnatomyPin n={2} className="-top-2.5 left-12" />
        <AnatomyPin n={3} className="-bottom-2.5 left-24" />
        <AnatomyPin n={4} className="-right-2 -top-2.5" />
      </div>
    ),
    marks: [
      "El icono del tono: ocupa dos filas y toma el color de la variante.",
      "AlertTitle: qué pasó, en una frase.",
      "AlertDescription: el porqué o el siguiente paso.",
      "AlertAction, opcional: un solo botón pequeño para resolverlo ahí.",
    ],
  },
  states: {
    lead: "La misma alerta cambia cuando la persona actúa. Se recorren solos.",
    items: [
      { id: "failed", label: "Falló", note: "Qué pasó y el botón para arreglarlo.", render: () => <Alert variant="destructive" className="w-[300px]"><ThemaIcon name="error" /><AlertTitle>No pudimos cobrar</AlertTitle><AlertDescription>La tarjeta terminada en 4417 fue rechazada.</AlertDescription><AlertAction><Button size="xs" variant="outline">Reintentar</Button></AlertAction></Alert> },
      { id: "retrying", label: "Reintentando", note: "El botón se apaga mientras trabaja.", render: () => <Alert variant="destructive" className="w-[300px]"><ThemaIcon name="error" /><AlertTitle>No pudimos cobrar</AlertTitle><AlertDescription>La tarjeta terminada en 4417 fue rechazada.</AlertDescription><AlertAction><Button size="xs" variant="outline" disabled>Reintentando…</Button></AlertAction></Alert> },
      { id: "solved", label: "Resuelto", note: "Cambia de tono y pierde la acción.", render: () => <Alert variant="success" className="w-[300px]"><ThemaIcon name="success" /><AlertTitle>Pago recibido</AlertTitle><AlertDescription>La suscripción queda al día hasta el 16 de enero.</AlertDescription></Alert> },
    ],
  },
  inAction: { lead: "Un cobro que falló: la alerta dice qué pasó, qué sigue y deja arreglarlo ahí mismo.", hint: "Toca «Reintentar»", render: () => <PaymentAlert /> },
  checks: [
    { id: "role", title: "Se anuncia sola", detail: "Alert lleva role=\"alert\": el lector la lee al aparecer. Úsala para lo que de verdad interrumpe.", code: '<Alert role="alert">' },
    { id: "what-next", title: "Qué pasó y qué hacer", detail: "Título con la causa; descripción con el siguiente paso.", code: "<AlertTitle>No se pudo enviar el SMS</AlertTitle>" },
    { id: "icon", title: "Icono del tono, no solo color", detail: "El icono de error, aviso o éxito acompaña al color para quien no lo distingue.", code: '<ThemaIcon name="warning" />' },
    { id: "one", title: "Una por pantalla", detail: "Si hay varias, la que importa arriba y el resto a Por atender.", code: "AttentionCenter" },
    { id: "contrast", title: "Contraste de 4,5:1 o más", detail: "El texto de estado sobre su fondo tenue, en claro y oscuro.", code: "text-warning-text" },
  ],
  history: [
    MOLD_HISTORY,
    { date: "16 dic 2026", title: "Estados que pasan AA", body: "El texto de los tonos de estado se lee con 4,5:1 en cualquier tema y modo." },
    { date: "20 sep 2026", title: "Nace Alert", body: "Llega con el andamiaje del sistema: neutra, informativa, atención, éxito y error." },
  ],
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
            <span className={cn("rounded-full ring-2 ring-offset-2 ring-offset-surface transition", picked === person.name ? "ring-primary" : "ring-transparent")}>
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
  variants: {
    lead: "Una cara, unas iniciales o un equipo entero. Toca uno.",
    items: [
      { id: "photo", label: "Con foto", note: "La foto del barbero o del cliente, con alt con su nombre.", code: '<Avatar><AvatarImage src={foto} alt="Daniela Osorio" /><AvatarFallback>DO</AvatarFallback></Avatar>', render: () => <Person name="Daniela Osorio" photo={TEAM[1].photo} size="lg" /> },
      { id: "initials", label: "Iniciales", note: "Sin foto, las dos iniciales sobre muted: nunca un hueco.", code: "<Avatar><AvatarFallback>JM</AvatarFallback></Avatar>", render: () => <Person name="Julián Mora" size="lg" /> },
      { id: "badge", label: "Con punto", note: "AvatarBadge dice si atiende hoy.", code: '<AvatarBadge className="bg-success" />', render: () => <Person name="Santiago Pérez" photo={TEAM[2].photo} size="lg" online /> },
      { id: "group", label: "Grupo", note: "AvatarGroup solapa las caras; AvatarGroupCount resume el resto.", code: "<AvatarGroup>…<AvatarGroupCount>+3</AvatarGroupCount></AvatarGroup>", render: () => <AvatarGroup>{TEAM.slice(0, 3).map((person) => <Person key={person.name} name={person.name} photo={person.photo} />)}<AvatarGroupCount>+3</AvatarGroupCount></AvatarGroup> },
    ],
  },
  anatomy: {
    lead: "Un círculo con dos capas apiladas y un punto opcional encima.",
    render: () => (
      <span className="relative inline-flex scale-[2]">
        <Person name="Mateo Ruiz" photo={TEAM[0].photo} size="lg" online />
        <AnatomyPin n={1} className="-left-2 -top-1 scale-50" />
        <AnatomyPin n={2} className="-bottom-2 -left-2 scale-50" />
        <AnatomyPin n={3} className="-right-2.5 bottom-2 scale-50" />
      </span>
    ),
    marks: [
      "AvatarImage: la foto recortada en círculo (object-cover).",
      "AvatarFallback: las iniciales, que se ven mientras carga o si la foto falla.",
      "AvatarBadge, opcional: el punto de estado, abajo a la derecha, con anillo del fondo.",
    ],
  },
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
  checks: [
    { id: "alt", title: "La foto tiene alt con el nombre", detail: "Si el nombre ya está escrito al lado, alt=\"\" para no leerlo dos veces.", code: '<AvatarImage alt="Mateo Ruiz" />' },
    { id: "fallback", title: "Siempre con iniciales", detail: "AvatarFallback va aunque haya foto: se ve si falla o tarda.", code: "<AvatarFallback>MR</AvatarFallback>" },
    { id: "badge", title: "El punto no es la única pista", detail: "Si «disponible» importa, también va escrito cerca.", code: "Disponible hoy" },
    { id: "size", title: "El tamaño, del prop", detail: "size=\"sm\" | \"default\" | \"lg\"; no se fuerza con clases de ancho.", code: 'size="lg"' },
    { id: "clickable", title: "Si se toca, el botón lo envuelve", detail: "El avatar no es interactivo: el <button> de fuera lleva el foco y el nombre.", code: '<button aria-label="Elegir a Mateo">' },
  ],
  history: [
    MOLD_HISTORY,
    { date: "20 sep 2026", title: "Nace Avatar", body: "Foto, iniciales, punto de estado y grupo, en tres tamaños." },
  ],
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
  anatomy: {
    lead: "Una lista de disparadores con un indicador que se desliza, y un panel por cada uno.",
    render: () => (
      <div className="relative w-full max-w-sm">
        <PeriodTabs />
        <AnatomyPin n={1} className="-left-2 -top-2" />
        <AnatomyPin n={2} className="-top-2.5 left-[30px]" />
        <AnatomyPin n={3} className="-left-2 top-16" />
      </div>
    ),
    marks: [
      "TabsList: el carril que agrupa (role=\"tablist\").",
      "TabsTrigger: cada pestaña; la activa lleva el indicador y aria-selected.",
      "TabsContent: el panel de la activa; los demás no se pintan.",
    ],
  },
  states: {
    lead: "Lo que puede pasarle a una pestaña. Se recorren solos.",
    items: [
      { id: "active", label: "Activa", note: "El indicador y el texto fuerte.", render: () => <Tabs defaultValue="today"><TabsList><TabsTrigger value="today">Hoy</TabsTrigger><TabsTrigger value="week">Semana</TabsTrigger></TabsList></Tabs> },
      { id: "focus", label: "Con foco", note: "El anillo aparece al llegar con Tab.", render: () => <Tabs defaultValue="today"><TabsList><TabsTrigger value="today">Hoy</TabsTrigger><TabsTrigger value="week" className="ring-2 ring-ring ring-offset-2 ring-offset-background">Semana</TabsTrigger></TabsList></Tabs> },
      { id: "disabled", label: "Deshabilitada", note: "Mes, mientras la sucursal no tiene un mes de datos.", render: () => <Tabs defaultValue="today"><TabsList><TabsTrigger value="today">Hoy</TabsTrigger><TabsTrigger value="week">Semana</TabsTrigger><TabsTrigger value="month" disabled>Mes</TabsTrigger></TabsList></Tabs> },
    ],
  },
  inAction: { lead: "Las cifras del negocio por periodo: cambia de pestaña y el bloque se actualiza.", hint: "Cambia de periodo (también con las flechas)", render: () => <PeriodTabs /> },
  keyboard: [
    { key: "Tab", does: "entra en la pestaña activa; otro Tab salta al panel" },
    { key: "← / →", does: "pasa a la pestaña vecina y la abre" },
    { key: "Inicio / Fin", does: "va a la primera o a la última pestaña" },
  ],
  checks: [
    { id: "siblings", title: "Vistas hermanas, no pasos", detail: "Si hay un orden que seguir, son pasos con botón de seguir.", code: "Hoy · Semana · Mes" },
    { id: "variant", title: "El peso correcto", detail: "variant=\"page\" para secciones de la pantalla; \"view\" dentro de un bloque.", code: '<TabsList variant="page">' },
    { id: "short", title: "Etiquetas de una palabra", detail: "Cortas y del mismo tipo; si no caben, sobran pestañas.", code: "<TabsTrigger>Semana</TabsTrigger>" },
    { id: "value", title: "Cada trigger con su panel", detail: "El mismo value en TabsTrigger y TabsContent: así se enlazan para el lector.", code: 'value="week"' },
    { id: "contrast", title: "Contraste de 4,5:1 o más", detail: "La pestaña inactiva también se lee: mídela arriba.", code: "AA · texto normal" },
  ],
  history: [
    { date: "28 dic 2026", title: "Se ve cuál está elegida", body: "La pestaña de vista lleva el tinte de marca con su borde. Antes, dentro de un panel, su fondo desaparecía." },
    MOLD_HISTORY,
    { date: "9 oct 2026", title: "Más contraste en claro", body: "Las pestañas inactivas se leen mejor sobre fondos claros." },
    { date: "20 sep 2026", title: "Nace Tabs", body: "Dos pesos, vista y página, con indicador deslizante." },
  ],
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

function TipButton({ icon, label, side, shortcut }: { icon: React.ComponentProps<typeof ThemaIcon>["name"]; label: string; side?: "top" | "right" | "bottom" | "left"; shortcut?: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="icon" aria-label={label}>
          <ThemaIcon name={icon} />
        </Button>
      </TooltipTrigger>
      <TooltipContent side={side}>
        {label}
        {shortcut && <Kbd>{shortcut}</Kbd>}
      </TooltipContent>
    </Tooltip>
  );
}

/** La burbuja pintada quieta, con las mismas clases que TooltipContent: la de verdad vive en un portal. */
function TooltipDrawing() {
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="relative inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-xs text-background">
        Enviar recordatorio
        <Kbd>R</Kbd>
        <span className="absolute -bottom-1 left-1/2 size-2.5 -translate-x-1/2 rotate-45 rounded-[2px] bg-foreground" />
        <AnatomyPin n={2} className="-right-3 -top-3" />
        <AnatomyPin n={3} className="-bottom-5 left-[calc(50%+10px)]" />
      </span>
      <span className="relative mt-1">
        <Button variant="outline" size="icon" aria-label="Enviar recordatorio" tabIndex={-1}>
          <ThemaIcon name="send" />
        </Button>
        <AnatomyPin n={1} className="-bottom-2 -left-3" />
      </span>
    </div>
  );
}

export const tooltipVisual: DocVisual = {
  variants: {
    lead: "Un nombre corto junto a lo que lo abre. Pasa el ratón o llega con Tab.",
    items: [
      { id: "label", label: "Nombre del icono", note: "Lo más común: dice qué hace un botón de solo icono.", code: "<TooltipContent>Editar la cita</TooltipContent>", render: () => <TipButton icon="edit" label="Editar la cita" /> },
      { id: "shortcut", label: "Con atajo", note: "Un Kbd al final enseña la tecla.", code: "<TooltipContent>Nueva cita <Kbd>N</Kbd></TooltipContent>", render: () => <TipButton icon="calendarAdd" label="Nueva cita" shortcut="N" /> },
      { id: "side", label: "A un lado", note: "side=\"right\" en el menú lateral, donde arriba no hay sitio.", code: '<TooltipContent side="right">', render: () => <TipButton icon="users" label="Clientes" side="right" /> },
      { id: "bottom", label: "Debajo", note: "side=\"bottom\" en la cabecera, pegada al borde de arriba.", code: '<TooltipContent side="bottom">', render: () => <TipButton icon="notification" label="Avisos" side="bottom" /> },
    ],
  },
  anatomy: {
    lead: "Un disparador normal y una burbuja oscura con su flecha que sale de él.",
    render: () => <TooltipDrawing />,
    marks: [
      "TooltipTrigger: el botón de siempre, con su aria-label (asChild).",
      "TooltipContent: texto corto en bg-foreground, sin nada que tocar.",
      "La flecha apunta al disparador y cambia de lado con side.",
    ],
  },
  inAction: { lead: "La barra de una cita, solo con iconos: el tooltip dice qué hace cada uno (con el ratón o con Tab).", hint: "Pasa por los iconos o usa Tab", render: () => <IconToolbar /> },
  keyboard: [
    { key: "Tab", does: "al llegar al disparador, el tooltip aparece" },
    { key: "Esc", does: "lo cierra sin mover el foco" },
  ],
  checks: [
    { id: "label", title: "El botón ya tiene nombre", detail: "aria-label en el disparador; el tooltip lo repite para quien ve.", code: 'aria-label="Reagendar"' },
    { id: "nothing-vital", title: "Nada esencial dentro", detail: "En el celular no hay hover: precio, estado o errores van a la vista.", code: "$30.000 a la vista" },
    { id: "short", title: "Una línea", detail: "Si hace falta un párrafo, es un Popover o un texto de ayuda.", code: "max-w-xs" },
    { id: "no-actions", title: "Sin botones ni enlaces", detail: "Se cierra al mover el ratón: lo que se toca no puede vivir ahí.", code: "<TooltipContent>texto</TooltipContent>" },
    { id: "focus", title: "Aparece también con el foco", detail: "El disparador debe ser enfocable (un Button, no un span).", code: "<TooltipTrigger asChild><Button /></TooltipTrigger>" },
  ],
  history: [
    MOLD_HISTORY,
    { date: "24 dic 2026", title: "Las capas, con nombre", body: "Usa `z-popover` en vez de un `z-50` corregido con `!important` desde la hoja global. Si le pasas tu propio `z-*` por `className`, ahora se respeta." }, { date: "20 sep 2026", title: "Nace Tooltip", body: "Burbuja oscura con flecha, con el retardo compartido del proveedor." },
  ],
  rules: [
    {
      title: "El tooltip aclara; no esconde lo esencial",
      bad: { note: "El precio solo aparece al pasar el ratón: en el celular no se ve nunca.", render: () => <span className="flex items-center gap-2 text-sm text-text-primary">Corte clásico <ThemaIcon name="info" className="size-4 text-text-muted" /></span> },
      good: { note: "Lo que hay que saber va a la vista; el tooltip, para el nombre de un icono.", render: () => <span className="flex items-center gap-3 text-sm text-text-primary">Corte clásico <span className="font-semibold tabular-nums">$30.000</span></span> },
    },
  ],
};
