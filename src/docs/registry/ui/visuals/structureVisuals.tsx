import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SERVICE_PHOTOS, TEAM_PHOTOS } from "@/mocks/media";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";
import { accordionExtras, cardExtras, carouselExtras, collapsibleExtras, paginationExtras, scrollAreaExtras, separatorExtras, tableExtras } from "./structureVisuals2";

/** Los bloques visuales de los primitivos que ordenan (Accordion, Collapsible, Card, Separator, ScrollArea, Table, Pagination y Carousel). */

/* ── Accordion ─────────────────────────────────────────────────────────────────────────── */

const POLICIES = [
  { id: "hours", title: "Horario", summary: "Lun a sáb · 9:00–20:00", body: "Los domingos la sucursal cierra. Los festivos abre de 9 a 13." },
  { id: "deposit", title: "Anticipo", summary: "20 % en servicios premium", body: "Se cobra al reservar y se descuenta del total al pagar en la sucursal." },
  { id: "noshow", title: "Inasistencia", summary: "2 faltas, reserva con anticipo", body: "Después de dos inasistencias seguidas, las próximas reservas piden anticipo." },
] as const;

function PolicyAccordion() {
  const [open, setOpen] = React.useState("hours");
  return (
    <div className="w-full max-w-sm rounded-3xl border border-border/60 bg-surface px-5 py-3 shadow-premium">
      <p className="pt-2 text-sm font-semibold text-text-primary">Políticas de la sucursal</p>
      <Accordion type="single" collapsible value={open} onValueChange={setOpen} className="mt-1">
        {POLICIES.map((policy) => (
          <AccordionItem key={policy.id} value={policy.id}>
            <AccordionTrigger>
              <span className="flex flex-col gap-0.5">
                <span>{policy.title}</span>
                <span className="text-xs font-normal text-text-muted">{policy.summary}</span>
              </span>
            </AccordionTrigger>
            <AccordionContent className="text-text-secondary">{policy.body}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}

/** Para las tarjetas de Tipos: preguntas cortas y respuestas de una línea, para que quepan sin encogerse. */
const SHORT_FAQ = [
  { id: "cancel", q: "¿Puedo cancelar?", a: "Hasta 2 horas antes de la cita." },
  { id: "late", q: "¿Y si llego tarde?", a: "Te esperamos 10 minutos." },
  { id: "pay", q: "¿Cómo pago?", a: "Efectivo, tarjeta o transferencia." },
] as const;

function ShortFaq({ type }: { type: "single" | "multiple" }) {
  const items = SHORT_FAQ.map((item) => (
    <AccordionItem key={item.id} value={item.id}>
      <AccordionTrigger className="py-2">{item.q}</AccordionTrigger>
      <AccordionContent className="pb-2 text-text-secondary">{item.a}</AccordionContent>
    </AccordionItem>
  ));
  return type === "multiple" ? (
    <Accordion type="multiple" defaultValue={["cancel", "late"]} className="w-[260px]">
      {items}
    </Accordion>
  ) : (
    <Accordion type="single" collapsible defaultValue="cancel" className="w-[260px]">
      {items}
    </Accordion>
  );
}

export const accordionVisual: DocVisual = {
  ...accordionExtras,
  variants: {
    layout: "wide",
    lead: "Uno abierto a la vez para preguntas; varios a la vez cuando se comparan.",
    items: [
      { id: "single", label: "Uno a la vez", note: "Abrir una cierra la anterior: preguntas frecuentes.", code: '<Accordion type="single" collapsible>', render: () => <ShortFaq type="single" /> },
      { id: "multiple", label: "Varios abiertos", note: "Cada sección vive sola: ajustes que se revisan juntos.", code: '<Accordion type="multiple">', render: () => <ShortFaq type="multiple" /> },
    ],
  },
  inAction: { lead: "Las políticas de la sucursal en la reserva: el título y su resumen a la vista, el detalle al abrir.", hint: "Abre una política", render: () => <PolicyAccordion /> },
  rules: [
    {
      title: "El título dice qué hay dentro",
      bad: { note: "«Más información» obliga a abrir para saber si interesa.", render: () => <Accordion type="single" collapsible className="w-[240px]"><AccordionItem value="a"><AccordionTrigger>Más información</AccordionTrigger><AccordionContent>…</AccordionContent></AccordionItem><AccordionItem value="b"><AccordionTrigger>Detalles</AccordionTrigger><AccordionContent>…</AccordionContent></AccordionItem></Accordion> },
      good: { note: "La pregunta o el tema exacto: se decide sin abrir.", render: () => <Accordion type="single" collapsible className="w-[240px]"><AccordionItem value="a"><AccordionTrigger>¿Hasta cuándo puedo cancelar?</AccordionTrigger><AccordionContent>…</AccordionContent></AccordionItem><AccordionItem value="b"><AccordionTrigger>¿Cómo puedo pagar?</AccordionTrigger><AccordionContent>…</AccordionContent></AccordionItem></Accordion> },
    },
    {
      title: "Lo que se usa siempre no se esconde",
      bad: { note: "El precio y la duración dentro del acordeón: hay que abrir cada servicio.", render: () => <Accordion type="single" collapsible className="w-[240px]"><AccordionItem value="a"><AccordionTrigger>Corte clásico</AccordionTrigger><AccordionContent>$30.000 · 45 min</AccordionContent></AccordionItem></Accordion> },
      good: { note: "Lo esencial a la vista; el acordeón, para lo que se consulta de vez en cuando.", render: () => <div className="flex w-[240px] items-center justify-between text-sm"><span className="font-medium text-text-primary">Corte clásico</span><span className="tabular-nums text-text-secondary">$30.000 · 45 min</span></div> },
    },
  ],
};

/* ── Collapsible ───────────────────────────────────────────────────────────────────────── */

const EXTRA_NOTES = ["Prefiere degradado bajo", "Alérgico a la cera", "Trae foto de referencia"];

function ClientNotes() {
  const [open, setOpen] = React.useState(false);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="w-full max-w-sm rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <div className="flex items-center justify-between gap-3">
        <span className="flex flex-col">
          <span className="text-sm font-semibold text-text-primary">Notas de Carlos Rojas</span>
          <span className="text-xs text-text-muted">Última visita: hace 3 semanas</span>
        </span>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="sm" aria-label={open ? "Ver menos notas" : "Ver todas las notas"}>
            {open ? "Ver menos" : `+${EXTRA_NOTES.length - 1}`}
            <ThemaIcon name="chevronDown" className={cn("transition-transform motion-reduce:transition-none", open && "rotate-180")} />
          </Button>
        </CollapsibleTrigger>
      </div>
      <ul className="mt-3 flex flex-col gap-2 text-sm text-text-primary">
        <li className="rounded-xl bg-muted px-3 py-2">{EXTRA_NOTES[0]}</li>
      </ul>
      <CollapsibleContent>
        <ul className="mt-2 flex flex-col gap-2 text-sm text-text-primary">
          {EXTRA_NOTES.slice(1).map((note) => (
            <li key={note} className="rounded-xl bg-muted px-3 py-2">
              {note}
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}

function FilterBlock({ defaultOpen }: { defaultOpen?: boolean }) {
  const [open, setOpen] = React.useState(Boolean(defaultOpen));
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="w-[240px]">
      <CollapsibleTrigger asChild>
        <Button variant="outline" size="sm" className="w-full justify-between">
          <span className="flex items-center gap-2">
            <ThemaIcon name="filter" />
            Filtros
            <Badge variant="secondary">2</Badge>
          </span>
          <ThemaIcon name="chevronDown" className={cn("transition-transform motion-reduce:transition-none", open && "rotate-180")} />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="mt-2 flex flex-wrap gap-2">
          <Badge variant="outline">Barbero: Mateo</Badge>
          <Badge variant="outline">Solo confirmadas</Badge>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export const collapsibleVisual: DocVisual = {
  ...collapsibleExtras,
  variants: {
    layout: "wide",
    lead: "El mismo mecanismo con dos disparadores: un botón de bloque o un «ver más» al final de una lista.",
    items: [
      { id: "block", label: "Bloque", note: "Un botón ancho con la cuenta: filtros, opciones avanzadas.", code: "<CollapsibleTrigger asChild><Button variant=\"outline\">Filtros <Badge>2</Badge></Button></CollapsibleTrigger>", render: () => <FilterBlock /> },
      { id: "more", label: "Ver más", note: "Lo primero a la vista y el resto al pedirlo.", code: "<CollapsibleTrigger asChild><Button variant=\"ghost\">+2</Button></CollapsibleTrigger>", render: () => <ClientNotes /> },
    ],
  },
  states: {
    items: [
      { id: "closed", label: "Cerrado", note: "El botón dice cuánto hay dentro.", render: () => <FilterBlock /> },
      { id: "open", label: "Abierto", note: "El chevron gira; el contenido aparece debajo.", render: () => <FilterBlock defaultOpen /> },
    ],
  },
  inAction: { lead: "Las notas de un cliente en el panel de la cita: la primera siempre a la vista, el resto al pedirlo.", hint: "Toca «+2»", render: () => <ClientNotes /> },
  rules: [
    {
      title: "El disparador dice qué abre",
      bad: { note: "Un chevron suelto: no se sabe qué se despliega ni cuánto.", render: () => <Button variant="ghost" size="icon" aria-label="Abrir"><ThemaIcon name="chevronDown" /></Button> },
      good: { note: "La palabra y la cuenta; el chevron solo acompaña.", render: () => <Button variant="ghost" size="sm">Ver 2 notas más <ThemaIcon name="chevronDown" /></Button> },
    },
  ],
};

/* ── Card ──────────────────────────────────────────────────────────────────────────────── */

function MetricCard() {
  return (
    <Card className="w-[240px]">
      <CardHeader className="pb-2">
        <CardDescription>Ingresos de hoy</CardDescription>
        <CardTitle className="font-heading text-3xl tabular-nums">$540.000</CardTitle>
      </CardHeader>
      <CardContent>
        <Badge variant="positive">+12 % vs. ayer</Badge>
      </CardContent>
    </Card>
  );
}

function ActionCard() {
  return (
    <Card className="w-[260px]">
      <CardHeader>
        <CardTitle className="text-base">3 citas sin confirmar</CardTitle>
        <CardDescription>Mañana antes de las 11. Un recordatorio suele bastar.</CardDescription>
      </CardHeader>
      <CardFooter className="gap-2">
        <Button size="sm">Enviar recordatorio</Button>
        <Button size="sm" variant="ghost">Ver citas</Button>
      </CardFooter>
    </Card>
  );
}

function MediaCard() {
  return (
    <Card className="w-[220px] overflow-hidden">
      <img src={SERVICE_PHOTOS.svc_fade} alt="Fade" width={220} height={120} loading="lazy" className="h-[120px] w-full object-cover" />
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Fade</CardTitle>
        <CardDescription>45 min</CardDescription>
      </CardHeader>
      <CardContent className="font-semibold tabular-nums text-text-primary">$35.000</CardContent>
    </Card>
  );
}

const SERVICES = [
  { id: "svc_corte", name: "Corte clásico", time: "45 min", price: "$30.000" },
  { id: "svc_barba", name: "Barba", time: "30 min", price: "$20.000" },
  { id: "svc_combo", name: "Corte + barba", time: "70 min", price: "$45.000" },
] as const;

function ServicePicker() {
  const [picked, setPicked] = React.useState<string>("svc_corte");
  return (
    <div role="radiogroup" aria-label="Servicio" className="grid w-full max-w-md grid-cols-3 gap-3">
      {SERVICES.map((service) => {
        const isPicked = picked === service.id;
        return (
          <button key={service.id} type="button" role="radio" aria-checked={isPicked} onClick={() => setPicked(service.id)} className="rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Card className={cn("overflow-hidden transition motion-reduce:transition-none", isPicked ? "border-primary ring-2 ring-primary/30" : "hover:-translate-y-0.5 hover:shadow-premium")}>
              <img src={SERVICE_PHOTOS[service.id]} alt="" width={160} height={88} loading="lazy" className="h-[88px] w-full object-cover" />
              <div className="flex flex-col gap-0.5 p-3">
                <span className="text-sm font-semibold text-text-primary">{service.name}</span>
                <span className="text-xs tabular-nums text-text-muted">{service.time} · {service.price}</span>
              </div>
            </Card>
          </button>
        );
      })}
    </div>
  );
}

export const cardVisual: DocVisual = {
  ...cardExtras,
  variants: {
    lead: "La misma superficie con tres trabajos: una cifra, un aviso con acción o una pieza del catálogo.",
    items: [
      { id: "metric", label: "Cifra", note: "Un número que se lee de lejos y su contexto.", code: "<Card><CardHeader><CardDescription/><CardTitle/></CardHeader></Card>", render: () => <MetricCard /> },
      { id: "action", label: "Con acción", note: "Qué pasa y qué hacer, con el botón en el pie.", code: "<Card>…<CardFooter><Button/></CardFooter></Card>", render: () => <ActionCard /> },
      { id: "media", label: "Con foto", note: "Servicios y productos: la imagen arriba, sin padding.", code: '<Card className="overflow-hidden"><img/>…</Card>', render: () => <MediaCard /> },
    ],
  },
  inAction: { lead: "Elegir servicio al reservar: cada tarjeta es una opción y toda la tarjeta se toca.", hint: "Elige un servicio", render: () => <ServicePicker /> },
  rules: [
    {
      title: "Nada de caja dentro de caja",
      bad: { note: "Una tarjeta dentro de otra: dos bordes y dos sombras que compiten.", render: () => <Card className="w-[240px] p-4"><Card className="p-3"><p className="text-sm text-text-primary">Corte clásico · $30.000</p></Card></Card> },
      good: { note: "Una sola superficie; dentro, separadores o filas.", render: () => <Card className="w-[240px] p-4"><p className="text-sm font-semibold text-text-primary">Servicios</p><Separator className="my-2" /><p className="text-sm text-text-primary">Corte clásico · $30.000</p></Card> },
    },
  ],
};

/* ── Separator ─────────────────────────────────────────────────────────────────────────── */

function ReceiptSummary() {
  const [tip, setTip] = React.useState(0);
  const total = 45000 + tip;
  const money = (value: number) => `$${value.toLocaleString("es-CO")}`;
  return (
    <div className="w-full max-w-xs rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <div className="flex flex-col gap-2 text-sm">
        <div className="flex justify-between"><span className="text-text-secondary">Corte + barba</span><span className="tabular-nums text-text-primary">$45.000</span></div>
        <div className="flex justify-between"><span className="text-text-secondary">Propina</span><span className="tabular-nums text-text-primary">{money(tip)}</span></div>
      </div>
      <Separator className="my-4" />
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-semibold text-text-primary">Total</span>
        <span className="font-heading text-2xl font-bold tabular-nums text-text-primary">{money(total)}</span>
      </div>
      <div className="mt-4 flex h-8 items-center gap-2">
        {[0, 5000, 10000].map((value) => (
          <React.Fragment key={value}>
            {value > 0 && <Separator orientation="vertical" className="h-4" />}
            <Button size="xs" variant={tip === value ? "secondary" : "ghost"} onClick={() => setTip(value)}>
              {value === 0 ? "Sin propina" : money(value)}
            </Button>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

export const separatorVisual: DocVisual = {
  ...separatorExtras,
  variants: {
    layout: "wide",
    lead: "Horizontal entre bloques; vertical entre piezas de una misma fila.",
    items: [
      { id: "horizontal", label: "Horizontal", note: "Separa el detalle del total, o un bloque del siguiente.", code: "<Separator />", render: () => <div className="w-[220px] text-sm"><p className="text-text-secondary">Corte + barba</p><Separator className="my-3" /><p className="font-semibold text-text-primary">Total $45.000</p></div> },
      { id: "vertical", label: "Vertical", note: "Entre metadatos o acciones en línea.", code: '<Separator orientation="vertical" />', render: () => <div className="flex h-5 items-center gap-3 text-sm text-text-secondary"><span>45 min</span><Separator orientation="vertical" /><span>Mateo</span><Separator orientation="vertical" /><span>Sede Centro</span></div> },
    ],
  },
  inAction: { lead: "El recibo de una cita: la línea separa lo que se suma de lo que se paga.", hint: "Elige una propina", render: () => <ReceiptSummary /> },
  rules: [
    {
      title: "Una línea donde cambia el tema, no en cada fila",
      bad: { note: "Una línea entre cada dato: todo pesa igual y se ve como una tabla rota.", render: () => <div className="w-[200px] text-sm text-text-primary">{["Corte", "Barba", "Propina", "Total"].map((row, index) => <React.Fragment key={row}>{index > 0 && <Separator className="my-1.5" />}<p>{row}</p></React.Fragment>)}</div> },
      good: { note: "El espacio agrupa; la línea marca el único cambio: el total.", render: () => <div className="w-[200px] text-sm text-text-primary"><p>Corte</p><p className="mt-1">Barba</p><p className="mt-1">Propina</p><Separator className="my-2" /><p className="font-semibold">Total</p></div> },
    },
  ],
};

/* ── ScrollArea ────────────────────────────────────────────────────────────────────────── */

const HISTORY = [
  "12 dic · Corte + barba · Mateo",
  "21 nov · Fade · Mateo",
  "30 oct · Corte clásico · Daniela",
  "9 oct · Corte + barba · Mateo",
  "18 sep · Fade · Santiago",
  "27 ago · Corte clásico · Mateo",
  "6 ago · Barba · Mateo",
  "15 jul · Corte + barba · Daniela",
];

const BARBERS = [
  { name: "Mateo", photo: TEAM_PHOTOS["team-04"], slots: 4 },
  { name: "Daniela", photo: TEAM_PHOTOS["team-01"], slots: 2 },
  { name: "Santiago", photo: TEAM_PHOTOS["team-07"], slots: 6 },
  { name: "Julián", photo: TEAM_PHOTOS["team-02"], slots: 1 },
  { name: "Andrés", photo: TEAM_PHOTOS["team-03"], slots: 3 },
  { name: "Felipe", photo: TEAM_PHOTOS["team-05"], slots: 5 },
];

function VisitHistory({ height = "h-[180px]" }: { height?: string }) {
  return (
    <ScrollArea className={cn("w-[260px] rounded-2xl border border-border/60", height)}>
      <ul className="p-3 text-sm">
        {HISTORY.map((visit, index) => (
          <li key={visit} className="tabular-nums text-text-primary">
            {index > 0 && <Separator className="my-2" />}
            {visit}
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}

const HOURS = ["9:00", "9:45", "10:30", "11:15", "12:00", "14:00", "14:45", "15:30", "16:15"];

function ChipStrip() {
  return (
    <ScrollArea className="w-[260px] whitespace-nowrap rounded-2xl border border-border/60">
      <div className="flex gap-2 p-3">
        {HOURS.map((hour) => (
          <Badge key={hour} variant="outline" className="shrink-0 tabular-nums">
            {hour}
          </Badge>
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}

function BarberStrip() {
  const [picked, setPicked] = React.useState("Mateo");
  return (
    <div className="w-full max-w-sm rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <p className="text-sm font-semibold text-text-primary">Disponibles mañana</p>
      <ScrollArea className="mt-3 w-full whitespace-nowrap">
        <div className="flex gap-2 pb-3">
          {BARBERS.map((barber) => (
            <button
              key={barber.name}
              type="button"
              aria-pressed={picked === barber.name}
              onClick={() => setPicked(barber.name)}
              className={cn("flex w-20 shrink-0 flex-col items-center gap-1.5 rounded-2xl border p-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", picked === barber.name ? "border-primary bg-primary/10" : "border-border/60 hover:bg-muted")}
            >
              {barber.photo ? <img src={barber.photo} alt="" width={40} height={40} loading="lazy" className="size-10 rounded-full object-cover" /> : <span className="size-10 rounded-full bg-muted" />}
              <span className="text-xs font-medium text-text-primary">{barber.name}</span>
              <span className="text-[11px] tabular-nums text-text-muted">{barber.slots} huecos</span>
            </button>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}

export const scrollAreaVisual: DocVisual = {
  ...scrollAreaExtras,
  history: [{ date: "24 dic 2026", title: "Se recorre con el teclado", body: "Si se desborda y no tiene nada enfocable dentro, entra en el orden de Tab." }, ...(scrollAreaExtras.history ?? [])],
  variants: {
    layout: "wide",
    lead: "Vertical para listas largas en un hueco fijo; horizontal para una fila que no cabe.",
    items: [
      { id: "vertical", label: "Vertical", note: "El historial de visitas dentro de un panel.", code: '<ScrollArea className="h-[180px]">', render: () => <VisitHistory /> },
      { id: "horizontal", label: "Horizontal", note: "Una fila de opciones; la barra aparece abajo.", code: '<ScrollBar orientation="horizontal" />', render: () => <ChipStrip /> },
    ],
  },
  inAction: { lead: "Los barberos con huecos mañana: la fila se desliza y deja ver que hay más.", hint: "Desliza la fila", render: () => <BarberStrip /> },
  rules: [
    {
      title: "Que se note que hay más",
      bad: { note: "La altura corta justo entre dos filas: parece que la lista acaba ahí.", render: () => <VisitHistory height="h-[124px]" /> },
      good: { note: "Una fila a medias asoma abajo e invita a desplazarse.", render: () => <VisitHistory height="h-[140px]" /> },
    },
  ],
};

/* ── Table ─────────────────────────────────────────────────────────────────────────────── */

const PAYROLL = [
  { id: "mateo", name: "Mateo Ruiz", visits: 64, total: 3840000, status: "Pagada", variant: "positive" },
  { id: "daniela", name: "Daniela Osorio", visits: 51, total: 2950000, status: "Por pagar", variant: "warning" },
  { id: "santiago", name: "Santiago Pérez", visits: 47, total: 2610000, status: "Por pagar", variant: "warning" },
  { id: "julian", name: "Julián Mora", visits: 22, total: 1180000, status: "En revisión", variant: "info" },
] as const;

const money = (value: number) => `$${value.toLocaleString("es-CO")}`;

function PayrollTable({ selectable, withFooter }: { selectable?: boolean; withFooter?: boolean }) {
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(new Set());
  const toggle = (id: string) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const rows = selectable ? PAYROLL : PAYROLL.slice(0, 3);
  const pending = PAYROLL.filter((row) => row.status === "Por pagar").reduce((sum, row) => sum + row.total, 0);
  return (
    <div className="w-full max-w-lg rounded-2xl border border-border/60 bg-surface">
      <Table>
        <TableHeader>
          <TableRow>
            {selectable && <TableHead className="w-10"><span className="sr-only">Elegir</span></TableHead>}
            <TableHead>Barbero</TableHead>
            <TableHead className="text-right">Citas</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead>Estado</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id} data-state={selected.has(row.id) ? "selected" : undefined}>
              {selectable && (
                <TableCell>
                  <Checkbox checked={selected.has(row.id)} onCheckedChange={() => toggle(row.id)} aria-label={`Elegir a ${row.name}`} />
                </TableCell>
              )}
              <TableCell className="font-medium text-text-primary">{row.name}</TableCell>
              <TableCell className="text-right tabular-nums">{row.visits}</TableCell>
              <TableCell className="text-right tabular-nums">{money(row.total)}</TableCell>
              <TableCell><Badge variant={row.variant}>{row.status}</Badge></TableCell>
            </TableRow>
          ))}
        </TableBody>
        {withFooter && (
          <TableFooter>
            <TableRow>
              <TableCell colSpan={selectable ? 3 : 2}>Por pagar</TableCell>
              <TableCell className="text-right tabular-nums">{money(pending)}</TableCell>
              <TableCell />
            </TableRow>
          </TableFooter>
        )}
      </Table>
      {selectable && (
        <p className="border-t border-border/60 px-4 py-2.5 text-xs text-text-muted" aria-live="polite">
          {selected.size === 0 ? "Elige barberos para pagar en lote." : `${selected.size} elegido${selected.size === 1 ? "" : "s"}`}
        </p>
      )}
    </div>
  );
}

export const tableVisual: DocVisual = {
  ...tableExtras,
  history: [{ date: "24 dic 2026", title: "Se recorre con el teclado", body: "Si se desborda y no tiene nada enfocable dentro, entra en el orden de Tab." }, ...(tableExtras.history ?? [])],
  variants: {
    layout: "wide",
    lead: "La tabla base para leer; con pie cuando hay un total; con selección cuando se actúa en lote.",
    items: [
      { id: "base", label: "Para leer", note: "Cabecera, filas y cifras alineadas a la derecha.", code: "<Table><TableHeader/><TableBody/></Table>", render: () => <PayrollTable /> },
      { id: "footer", label: "Con total", note: "El pie suma lo que importa de la columna.", code: "<TableFooter>…</TableFooter>", render: () => <PayrollTable withFooter /> },
    ],
  },
  inAction: { lead: "La nómina de la semana: elige a quién pagar y el pie dice cuánto queda pendiente.", hint: "Marca uno o varios barberos", render: () => <PayrollTable selectable withFooter /> },
  rules: [
    {
      title: "Las cifras, a la derecha y con el mismo ancho",
      bad: { note: "Montos a la izquierda y con dígitos proporcionales: no se comparan de un vistazo.", render: () => <div className="flex w-[160px] flex-col gap-1 text-sm text-text-primary"><span>$3.840.000</span><span>$950.000</span><span>$12.610.000</span></div> },
      good: { note: "Alineadas a la derecha con tabular-nums: las unidades caen en columna.", render: () => <div className="flex w-[160px] flex-col items-end gap-1 text-sm tabular-nums text-text-primary"><span>$3.840.000</span><span>$950.000</span><span>$12.610.000</span></div> },
    },
    {
      title: "El estado es una palabra, no una columna de texto libre",
      bad: { note: "«El barbero aún no recibe el pago de esta semana» no cabe ni se filtra.", render: () => <p className="w-[220px] text-sm text-text-secondary">El barbero aún no recibe el pago de esta semana</p> },
      good: { note: "Un badge corto que se lee y se filtra igual en todas las filas.", render: () => <Badge variant="warning">Por pagar</Badge> },
    },
  ],
};

/* ── Pagination ────────────────────────────────────────────────────────────────────────── */

const TOTAL_PAGES = 12;

function pageList(current: number, total: number): Array<number | "gap"> {
  const pages = new Set([1, total, current - 1, current, current + 1].filter((page) => page >= 1 && page <= total));
  const sorted = [...pages].sort((a, b) => a - b);
  return sorted.flatMap((page, index) => (index > 0 && page - sorted[index - 1] > 1 ? (["gap", page] as const) : ([page] as const)));
}

function Pager({ initial = 1, total = TOTAL_PAGES, onChange }: { initial?: number; total?: number; onChange?: (page: number) => void }) {
  const [page, setPage] = React.useState(initial);
  const go = (next: number) => (event: React.MouseEvent) => {
    event.preventDefault();
    if (next < 1 || next > total) return;
    setPage(next);
    onChange?.(next);
  };
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#" text="Anterior" aria-label="Página anterior" aria-disabled={page === 1} className={cn(page === 1 && "pointer-events-none opacity-50")} onClick={go(page - 1)} />
        </PaginationItem>
        {pageList(page, total).map((item, index) =>
          item === "gap" ? (
            <PaginationItem key={`gap-${index}`}><PaginationEllipsis /></PaginationItem>
          ) : (
            <PaginationItem key={item}>
              <PaginationLink href="#" isActive={item === page} aria-label={`Página ${item}`} onClick={go(item)}>
                {item}
              </PaginationLink>
            </PaginationItem>
          ),
        )}
        <PaginationItem>
          <PaginationNext href="#" text="Siguiente" aria-label="Página siguiente" aria-disabled={page === total} className={cn(page === total && "pointer-events-none opacity-50")} onClick={go(page + 1)} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

const CLIENT_NAMES = ["Carlos Rojas", "Andrés Gómez", "Julián Mora", "Felipe Díaz", "Sebastián Vargas", "Miguel Torres", "Tomás Herrera", "David Castro", "Nicolás Ríos", "Esteban Peña", "Camilo Suárez", "Diego Molina"];
const PAGE_SIZE = 3;

function ClientPages() {
  const total = Math.ceil(CLIENT_NAMES.length / PAGE_SIZE);
  const [page, setPage] = React.useState(1);
  const rows = CLIENT_NAMES.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  return (
    <div className="w-full max-w-md rounded-3xl border border-border/60 bg-surface shadow-premium">
      <ul key={page} className="divide-y divide-border/60">
        {rows.map((name) => (
          <li key={name} className="dos-rise px-5 py-3 text-sm font-medium text-text-primary">{name}</li>
        ))}
      </ul>
      <div className="flex flex-col items-center gap-2 border-t border-border/60 px-5 py-3">
        <Pager total={total} onChange={setPage} />
        <p className="text-xs tabular-nums text-text-muted">
          {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, CLIENT_NAMES.length)} de {CLIENT_NAMES.length} clientes
        </p>
      </div>
    </div>
  );
}

export const paginationVisual: DocVisual = {
  ...paginationExtras,
  variants: {
    layout: "wide",
    lead: "Pocas páginas se ven todas; muchas se resumen con el salto.",
    items: [
      { id: "few", label: "Pocas páginas", note: "Hasta cinco: todas a la vista.", code: "<Pager total={4} />", render: () => <Pager total={4} /> },
      { id: "many", label: "Muchas páginas", note: "Primera, vecinas y última; el resto en «…».", code: "<PaginationEllipsis />", render: () => <Pager initial={6} /> },
    ],
  },
  states: {
    items: [
      { id: "first", label: "Primera página", note: "«Anterior» se apaga: no hay a dónde volver.", render: () => <Pager /> },
      { id: "middle", label: "En medio", note: "Primera, vecinas y última; el resto se resume.", render: () => <Pager initial={6} /> },
      { id: "last", label: "Última página", note: "«Siguiente» se apaga.", render: () => <Pager initial={TOTAL_PAGES} /> },
    ],
  },
  inAction: { lead: "La lista de clientes por páginas: el pie dice en cuál vas y cuántos hay.", hint: "Cambia de página", render: () => <ClientPages /> },
  rules: [
    {
      title: "Se sabe dónde se está y cuánto falta",
      bad: { note: "Solo flechas: no se sabe en qué página vas ni cuántas hay.", render: () => <div className="flex gap-2"><Button variant="outline" size="icon-sm" aria-label="Anterior"><ThemaIcon name="chevronLeft" /></Button><Button variant="outline" size="icon-sm" aria-label="Siguiente"><ThemaIcon name="chevronRight" /></Button></div> },
      good: { note: "La página activa marcada y el total al lado.", render: () => <div className="flex flex-col items-center gap-1"><Pager initial={2} total={4} /><span className="text-xs text-text-muted">4–6 de 12 clientes</span></div> },
    },
  ],
};

/* ── Carousel ──────────────────────────────────────────────────────────────────────────── */

const GALLERY = [
  { id: "svc_fade", label: "Fade" },
  { id: "svc_corte", label: "Corte clásico" },
  { id: "svc_barba", label: "Barba" },
  { id: "svc_afeitado", label: "Afeitado" },
  { id: "svc_premium", label: "Premium" },
] as const;

function GallerySlide({ id, label }: { id: string; label: string }) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-border/60 bg-surface">
      <img src={SERVICE_PHOTOS[id]} alt={label} width={320} height={200} loading="lazy" className="aspect-[16/10] w-full object-cover" />
      <figcaption className="px-3 py-2 text-sm font-medium text-text-primary">{label}</figcaption>
    </figure>
  );
}

function Gallery({ basis = "basis-full", withDots }: { basis?: string; withDots?: boolean }) {
  const [api, setApi] = React.useState<CarouselApi>();
  const [current, setCurrent] = React.useState(0);
  const [count, setCount] = React.useState(0);
  React.useEffect(() => {
    if (!api) return;
    const sync = () => {
      setCount(api.scrollSnapList().length);
      setCurrent(api.selectedScrollSnap());
    };
    sync();
    api.on("select", sync);
    api.on("reInit", sync);
    return () => {
      api.off("select", sync);
      api.off("reInit", sync);
    };
  }, [api]);
  return (
    <div className="w-full max-w-[300px] px-10">
      <Carousel setApi={setApi} opts={{ align: "start" }}>
        <CarouselContent>
          {GALLERY.map((slide) => (
            <CarouselItem key={slide.id} className={basis}>
              <GallerySlide id={slide.id} label={slide.label} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious aria-label="Foto anterior" />
        <CarouselNext aria-label="Foto siguiente" />
      </Carousel>
      {withDots && (
        <div className="mt-3 flex flex-col items-center gap-1.5">
          <div className="flex gap-1.5">
            {Array.from({ length: count }).map((_, index) => (
              <button key={index} type="button" aria-label={`Ir a la foto ${index + 1}`} aria-current={index === current} onClick={() => api?.scrollTo(index)} className={cn("size-2 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", index === current ? "bg-primary" : "bg-border hover:bg-text-muted")} />
            ))}
          </div>
          <span className="text-xs tabular-nums text-text-muted">{current + 1} de {count}</span>
        </div>
      )}
    </div>
  );
}

export const carouselVisual: DocVisual = {
  ...carouselExtras,
  variants: {
    layout: "wide",
    lead: "Una pieza por vez cuando cada foto cuenta; varias asomando cuando se recorre un catálogo.",
    items: [
      { id: "single", label: "Una a la vez", note: "Galería de trabajos: cada foto ocupa el ancho.", code: '<CarouselItem className="basis-full">', render: () => <Gallery /> },
      { id: "peek", label: "Varias a la vista", note: "La siguiente asoma: se entiende que hay más.", code: '<CarouselItem className="basis-2/3">', render: () => <Gallery basis="basis-2/3" /> },
    ],
  },
  inAction: { lead: "La galería de la barbería en la reserva: flechas, arrastre o teclado, y los puntos dicen dónde vas.", hint: "Arrastra o usa las flechas", render: () => <Gallery withDots /> },
  rules: [
    {
      title: "Se ve cuántas hay y dónde se está",
      bad: { note: "Sin puntos ni cuenta: no se sabe si quedan dos fotos o veinte.", render: () => <Gallery /> },
      good: { note: "Puntos y «2 de 5»: el recorrido tiene principio y fin.", render: () => <Gallery withDots /> },
    },
  ],
};
