import { ThemaIcon } from "@/icons";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SERVICE_PHOTOS } from "@/mocks/media";
import type { DocVisual } from "../../types";
import { AnatomyPin, MOLD_HISTORY } from "./displayVisuals";

/**
 * La segunda mitad de las fichas de los primitivos que ordenan: anatomía, estados, teclado,
 * lista de accesibilidad e historial. `structureVisuals.tsx` las suma a cada visual con `...`.
 */

const prevent = (event: React.MouseEvent) => event.preventDefault();

/* ── Accordion ─────────────────────────────────────────────────────────────────────────── */

function PolicyItems({ disabledLast }: { disabledLast?: boolean }) {
  return (
    <>
      <AccordionItem value="hours">
        <AccordionTrigger>Horario</AccordionTrigger>
        <AccordionContent className="text-text-secondary">Lunes a sábado de 9:00 a 20:00. Los domingos la sucursal cierra.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="deposit" disabled={disabledLast}>
        <AccordionTrigger>Anticipo</AccordionTrigger>
        <AccordionContent className="text-text-secondary">20 % en servicios premium, descontado al pagar.</AccordionContent>
      </AccordionItem>
    </>
  );
}

export const accordionExtras: DocVisual = {
  anatomy: {
    lead: "Una pila de secciones; cada una es un botón que abre su panel debajo.",
    render: () => (
      <div className="relative w-[340px] px-9">
        <Accordion type="single" collapsible defaultValue="hours">
          <PolicyItems />
        </Accordion>
        <AnatomyPin n={1} className="left-0 top-2.5" />
        <AnatomyPin n={2} className="right-0 top-2.5" />
        <AnatomyPin n={3} className="left-0 top-[3.25rem]" />
        <AnatomyPin n={4} className="bottom-2.5 left-0" />
      </div>
    ),
    marks: [
      "AccordionTrigger: el título de la sección, que es un botón.",
      "El chevron gira al abrir; aria-expanded lo anuncia.",
      "AccordionContent: el panel, con altura animada al abrir y cerrar.",
      "AccordionItem: cada sección con su línea inferior; value la identifica.",
    ],
  },
  states: {
    lead: "Lo que puede pasarle a una sección. Se recorren solos.",
    items: [
      { id: "accordion-closed", label: "Todo cerrado", note: "Solo los títulos: se decide sin abrir.", render: () => <Accordion type="single" collapsible className="w-[260px]"><PolicyItems /></Accordion> },
      { id: "accordion-open", label: "Una abierta", note: "El panel aparece y el chevron gira.", render: () => <Accordion type="single" collapsible defaultValue="hours" className="w-[260px]"><PolicyItems /></Accordion> },
      { id: "accordion-disabled", label: "Deshabilitada", note: "Anticipo, cuando la sucursal no lo cobra.", render: () => <Accordion type="single" collapsible className="w-[260px]"><PolicyItems disabledLast /></Accordion> },
    ],
  },
  keyboard: [
    { key: "Enter / Espacio", does: "abre o cierra la sección con el foco" },
    { key: "↓ / ↑", does: "pasa al título siguiente o anterior" },
    { key: "Inicio / Fin", does: "va al primer o al último título" },
    { key: "Tab", does: "sale de los títulos y entra en el panel abierto" },
  ],
  checks: [
    { id: "title", title: "El título dice qué hay dentro", detail: "La pregunta o el tema exacto, no «Más información».", code: "<AccordionTrigger>¿Hasta cuándo puedo cancelar?</AccordionTrigger>" },
    { id: "type", title: "El tipo correcto", detail: "single + collapsible para preguntas; multiple si se comparan.", code: '<Accordion type="single" collapsible>' },
    { id: "essential", title: "Lo esencial, fuera", detail: "Precio y duración a la vista; dentro, lo que se consulta de vez en cuando.", code: "$30.000 · 45 min" },
    { id: "native", title: "El título es un botón", detail: "No metas otro botón dentro del trigger: anida interactivos.", code: "<AccordionTrigger>texto</AccordionTrigger>" },
    { id: "motion", title: "La altura respeta reduced motion", detail: "Con movimiento reducido el panel aparece sin animar (lo apaga globals.css).", code: "prefers-reduced-motion" },
  ],
  history: [
    MOLD_HISTORY,
    { date: "20 sep 2026", title: "Nace Accordion", body: "Secciones plegables de Radix con chevron y altura animada." },
  ],
};

/* ── Collapsible ───────────────────────────────────────────────────────────────────────── */

export const collapsibleExtras: DocVisual = {
  anatomy: {
    lead: "Tres piezas sin estilo propio: el contenedor que guarda el estado, el disparador y lo que se muestra.",
    render: () => (
      <div className="relative w-[260px]">
        <Collapsible defaultOpen>
          <CollapsibleTrigger asChild>
            <Button variant="outline" size="sm" className="w-full justify-between">
              Notas de Carlos Rojas
              <ThemaIcon name="chevronUp" />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <p className="mt-2 rounded-xl bg-muted px-3 py-2 text-sm text-text-primary">Alérgico a la cera</p>
          </CollapsibleContent>
        </Collapsible>
        <AnatomyPin n={1} className="-left-3 -top-3" />
        <AnatomyPin n={2} className="-right-3 top-1.5" />
        <AnatomyPin n={3} className="-left-3 bottom-1" />
      </div>
    ),
    marks: [
      "Collapsible: guarda open y lo reparte; no dibuja nada.",
      "CollapsibleTrigger con asChild: el botón de siempre, con aria-expanded.",
      "CollapsibleContent: aparece debajo y sale del orden del foco al cerrarse.",
    ],
  },
  keyboard: [
    { key: "Tab", does: "llega al disparador" },
    { key: "Enter / Espacio", does: "abre o cierra el contenido" },
  ],
  checks: [
    { id: "label", title: "El disparador dice qué abre", detail: "La palabra y la cuenta; un chevron suelto no basta.", code: "Ver 2 notas más" },
    { id: "expanded", title: "Anuncia si está abierto", detail: "Radix pone aria-expanded y aria-controls en el trigger.", code: "<CollapsibleTrigger asChild><Button /></CollapsibleTrigger>" },
    { id: "icon-label", title: "Solo icono, con aria-label", detail: "Si el botón es solo el chevron, nombra lo que abre.", code: 'aria-label="Ver todas las notas"' },
    { id: "first-visible", title: "Lo primero, siempre a la vista", detail: "El colapsable esconde el resto, no lo único que hay.", code: "<li>{notas[0]}</li>" },
    { id: "motion", title: "El giro respeta reduced motion", detail: "El chevron rota con transform y se queda quieto con movimiento reducido.", code: "motion-reduce:transition-none" },
  ],
  history: [
    MOLD_HISTORY,
    { date: "22 sep 2026", title: "Nace Collapsible", body: "Mostrar y esconder un bloque, sin estilo propio." },
  ],
};

/* ── Card ──────────────────────────────────────────────────────────────────────────────── */

export const cardExtras: DocVisual = {
  anatomy: {
    lead: "Una superficie con tres franjas opcionales: cabecera, contenido y pie.",
    render: () => (
      <div className="relative">
        <Card className="w-[260px]">
          <CardHeader>
            <CardTitle className="text-base">3 citas sin confirmar</CardTitle>
            <CardDescription>Mañana antes de las 11.</CardDescription>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Badge variant="warning">Andrés</Badge>
            <Badge variant="warning">Julián</Badge>
            <Badge variant="warning">Felipe</Badge>
          </CardContent>
          <CardFooter>
            <Button size="sm">Enviar recordatorio</Button>
          </CardFooter>
        </Card>
        <AnatomyPin n={1} className="-left-3 top-6" />
        <AnatomyPin n={2} className="-left-3 top-12" />
        <AnatomyPin n={3} className="-left-3 top-[92px]" />
        <AnatomyPin n={4} className="-left-3 bottom-6" />
      </div>
    ),
    marks: [
      "CardTitle: lo que se lee primero; una cifra o un hecho.",
      "CardDescription: el contexto, en texto secundario.",
      "CardContent: el cuerpo, con el mismo margen lateral.",
      "CardFooter, opcional: las acciones, abajo y a la izquierda.",
    ],
  },
  states: {
    lead: "Una tarjeta que se toca entera tiene estados; una que solo muestra, no. Se recorren solos.",
    items: [
      { id: "card-rest", label: "Reposo", note: "Borde y sombra de la tarjeta.", render: () => <Card className="w-[200px] p-4"><p className="text-sm font-semibold text-text-primary">Corte clásico</p><p className="text-xs text-text-muted">45 min · $30.000</p></Card> },
      { id: "card-hover", label: "Encima", note: "Sube 2 px y gana sombra (solo si se toca).", render: () => <Card className="w-[200px] -translate-y-0.5 p-4 shadow-premium"><p className="text-sm font-semibold text-text-primary">Corte clásico</p><p className="text-xs text-text-muted">45 min · $30.000</p></Card> },
      { id: "card-picked", label: "Elegida", note: "Borde primario y anillo; aria-checked en el botón de fuera.", render: () => <Card className="w-[200px] border-primary p-4 ring-2 ring-primary/30"><p className="text-sm font-semibold text-text-primary">Corte clásico</p><p className="text-xs text-text-muted">45 min · $30.000</p></Card> },
    ],
  },
  checks: [
    { id: "no-nesting", title: "Nada de caja dentro de caja", detail: "Dentro de una tarjeta, separadores o filas; no otra tarjeta.", code: '<Separator className="my-2" />' },
    { id: "clickable", title: "Si se toca entera, un solo botón", detail: "El <button> envuelve la tarjeta; dentro no hay otros botones.", code: '<button role="radio" aria-checked>' },
    { id: "heading", title: "El título es un título", detail: "CardTitle es un div: si la tarjeta abre una sección, dale rol de encabezado con su nivel.", code: '<CardTitle role="heading" aria-level={3}>' },
    { id: "img", title: "Las fotos con medida", detail: "width, height y loading=\"lazy\"; alt vacío si el nombre ya está escrito.", code: '<img width={220} height={120} loading="lazy" alt="" />' },
    { id: "contrast", title: "La descripción se lee", detail: "text-muted sobre la superficie de la tarjeta: 4,5:1 en claro y oscuro.", code: "AA · texto normal" },
  ],
  history: [
    MOLD_HISTORY,
    { date: "22 sep 2026", title: "Ajustes de la tarjeta", body: "Cabecera, contenido y pie con el mismo margen del sistema." },
    { date: "20 sep 2026", title: "Nace Card", body: "La superficie base de cifras, avisos y catálogo." },
  ],
};

/* ── Separator ─────────────────────────────────────────────────────────────────────────── */

export const separatorExtras: DocVisual = {
  anatomy: {
    lead: "Una sola pieza: una línea de 1 px del color del borde, que cambia de eje con orientation.",
    render: () => (
      <div className="relative w-[260px] text-sm">
        <div className="flex h-5 items-center gap-3 text-text-secondary">
          <span>45 min</span>
          <Separator orientation="vertical" className="h-4" />
          <span>Mateo</span>
        </div>
        <Separator className="my-4" />
        <p className="font-semibold text-text-primary">Total $45.000</p>
        <AnatomyPin n={1} className="-right-3 top-[26px]" />
        <AnatomyPin n={2} className="-top-3 left-[52px]" />
      </div>
    ),
    marks: [
      "Horizontal (por defecto): h-px y todo el ancho; separa bloques.",
      "Vertical: w-px y el alto del padre; separa piezas de una misma fila.",
    ],
  },
  checks: [
    { id: "decorative", title: "Decorativa por defecto", detail: "Se oculta al lector (decorative). Si separa regiones con sentido, decorative={false}.", code: "<Separator decorative={false} />" },
    { id: "space-first", title: "Primero el espacio", detail: "El espacio agrupa; la línea solo donde cambia el tema.", code: 'className="my-4"' },
    { id: "vertical-height", title: "La vertical, con su alto", detail: "Toma el alto del padre (self-stretch); en una fila con items-center, dale h-4.", code: '<Separator orientation="vertical" className="h-4" />' },
    { id: "token", title: "El color del borde", detail: "bg-border del tema; nada de grises a mano.", code: "bg-border" },
  ],
  history: [
    MOLD_HISTORY,
    { date: "20 sep 2026", title: "Nace Separator", body: "La línea de Radix, horizontal o vertical." },
  ],
};

/* ── ScrollArea ────────────────────────────────────────────────────────────────────────── */

const VISITS = ["12 dic · Corte + barba", "21 nov · Fade", "30 oct · Corte clásico", "9 oct · Corte + barba", "18 sep · Fade", "27 ago · Barba"];

export const scrollAreaExtras: DocVisual = {
  anatomy: {
    lead: "Una ventana de alto fijo con su barra propia, igual en todos los navegadores.",
    render: () => (
      <div className="relative">
        <ScrollArea type="always" className="h-[150px] w-[240px] rounded-2xl border border-border/60">
          <ul className="flex flex-col gap-2 p-3 text-sm tabular-nums text-text-primary">
            {VISITS.map((visit) => <li key={visit}>{visit}</li>)}
          </ul>
        </ScrollArea>
        <AnatomyPin n={1} className="-left-3 -top-3" />
        <AnatomyPin n={2} className="-right-3 bottom-6" />
        <AnatomyPin n={3} className="-right-3 top-3" />
      </div>
    ),
    marks: [
      "ScrollArea: el marco con su alto o ancho fijo; recorta lo que sobra.",
      "El viewport: lo que se desplaza con la rueda, el dedo o el teclado.",
      "ScrollBar: la barra fina y su pulgar; horizontal se pide aparte.",
    ],
  },
  checks: [
    { id: "hint", title: "Que se note que hay más", detail: "El alto corta una fila a medias: invita a desplazarse.", code: 'className="h-[140px]"' },
    { id: "size", title: "Con medida fija", detail: "Sin alto (o ancho) fijo no hay nada que desplazar.", code: 'className="h-[180px]"' },
    { id: "horizontal", title: "Horizontal, con su barra", detail: "Añade ScrollBar orientation=\"horizontal\" y whitespace-nowrap.", code: '<ScrollBar orientation="horizontal" />' },
    { id: "nested", title: "Sin scroll dentro de scroll", detail: "Una zona desplazable dentro de otra atrapa la rueda: evita anidarlas.", code: "un solo ScrollArea por panel" },
    { id: "focus", title: "Se alcanza con el teclado", detail: "Si dentro no hay nada enfocable, el viewport debe poder recibir el foco para usar las flechas.", code: "tabIndex={0}" },
  ],
  history: [
    MOLD_HISTORY,
    { date: "20 sep 2026", title: "Nace ScrollArea", body: "Desplazamiento con barra propia de Radix, vertical u horizontal." },
  ],
};

/* ── Table ─────────────────────────────────────────────────────────────────────────────── */

function MiniPayroll({ selected, empty }: { selected?: boolean; empty?: boolean }) {
  return (
    <Table className="w-[280px]">
      <TableHeader>
        <TableRow>
          <TableHead>Barbero</TableHead>
          <TableHead className="text-right">Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {empty ? (
          <TableRow>
            <TableCell colSpan={2} className="py-6 text-center text-text-muted">Nadie por pagar esta semana.</TableCell>
          </TableRow>
        ) : (
          <>
            <TableRow data-state={selected ? "selected" : undefined}>
              <TableCell className="font-medium text-text-primary">Mateo Ruiz</TableCell>
              <TableCell className="text-right tabular-nums">$3.840.000</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium text-text-primary">Daniela Osorio</TableCell>
              <TableCell className="text-right tabular-nums">$2.950.000</TableCell>
            </TableRow>
          </>
        )}
      </TableBody>
    </Table>
  );
}

export const tableExtras: DocVisual = {
  anatomy: {
    lead: "La tabla HTML de siempre con los estilos del sistema: cabecera, filas, pie y leyenda.",
    render: () => (
      <div className="relative px-9">
        <Table className="w-[300px]">
          <TableCaption>Nómina del 8 al 14 de diciembre</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Barbero</TableHead>
              <TableHead className="text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-medium text-text-primary">Mateo Ruiz</TableCell>
              <TableCell className="text-right tabular-nums">$3.840.000</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-medium text-text-primary">Daniela Osorio</TableCell>
              <TableCell className="text-right tabular-nums">$2.950.000</TableCell>
            </TableRow>
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell>Total</TableCell>
              <TableCell className="text-right tabular-nums">$6.790.000</TableCell>
            </TableRow>
          </TableFooter>
        </Table>
        <AnatomyPin n={1} className="left-0 top-2" />
        <AnatomyPin n={2} className="left-0 top-12" />
        <AnatomyPin n={3} className="right-0 top-12" />
        <AnatomyPin n={4} className="left-0 bottom-12" />
        <AnatomyPin n={5} className="left-0 bottom-1" />
      </div>
    ),
    marks: [
      "TableHeader con TableHead: el nombre de cada columna (th con scope).",
      "TableRow con TableCell: una fila por registro; se marca al pasar y al elegir.",
      "Las cifras a la derecha y con tabular-nums.",
      "TableFooter, opcional: el total de la columna.",
      "TableCaption, opcional: qué tabla es; el lector la anuncia primero.",
    ],
  },
  states: {
    lead: "Lo que puede pasarle a la tabla. Se recorren solos.",
    items: [
      { id: "table-rest", label: "Con datos", note: "Filas para leer.", render: () => <MiniPayroll /> },
      { id: "table-selected", label: "Fila elegida", note: "data-state=\"selected\" la tiñe.", render: () => <MiniPayroll selected /> },
      { id: "table-empty", label: "Vacía", note: "Una fila que dice por qué no hay nada.", render: () => <MiniPayroll empty /> },
    ],
  },
  checks: [
    { id: "head", title: "Cada columna con su cabecera", detail: "TableHead (th) en cada columna, también la de la casilla (sr-only).", code: '<TableHead><span className="sr-only">Elegir</span></TableHead>' },
    { id: "numbers", title: "Cifras a la derecha", detail: "text-right y tabular-nums: las unidades caen en columna.", code: 'className="text-right tabular-nums"' },
    { id: "status", title: "Estados en badge", detail: "Una palabra corta que se lee y se filtra igual en todas las filas.", code: '<Badge variant="warning">Por pagar</Badge>' },
    { id: "checkbox", title: "La casilla dice a quién elige", detail: "aria-label con el nombre de la fila.", code: 'aria-label="Elegir a Mateo Ruiz"' },
    { id: "big-data", title: "Para listas grandes, DataTable", detail: "Con orden, filtros y paginación, usa la tabla del sistema, no esta a mano.", code: "<DataListBlock />" },
  ],
  history: [
    MOLD_HISTORY,
    { date: "20 sep 2026", title: "Nace Table", body: "La tabla HTML con los estilos del sistema." },
  ],
};

/* ── Pagination ────────────────────────────────────────────────────────────────────────── */

export const paginationExtras: DocVisual = {
  anatomy: {
    lead: "Una navegación con enlaces: anterior, las páginas cercanas, el salto y siguiente.",
    render: () => (
      <div className="relative">
        <Pagination>
          <PaginationContent>
            <PaginationItem><PaginationPrevious href="#" text="Anterior" onClick={prevent} /></PaginationItem>
            <PaginationItem><PaginationLink href="#" onClick={prevent}>1</PaginationLink></PaginationItem>
            <PaginationItem><PaginationLink href="#" isActive onClick={prevent}>2</PaginationLink></PaginationItem>
            <PaginationItem><PaginationEllipsis /></PaginationItem>
            <PaginationItem><PaginationNext href="#" text="Siguiente" onClick={prevent} /></PaginationItem>
          </PaginationContent>
        </Pagination>
        <AnatomyPin n={1} className="-left-3 -top-3" />
        <AnatomyPin n={2} className="-top-3 left-[46%]" />
        <AnatomyPin n={3} className="-bottom-3 left-[62%]" />
        <AnatomyPin n={4} className="-right-3 -top-3" />
      </div>
    ),
    marks: [
      "PaginationPrevious: vuelve una página; se apaga en la primera.",
      "PaginationLink con isActive: la página donde se está (aria-current=\"page\").",
      "PaginationEllipsis: resume las páginas que no se pintan.",
      "PaginationNext: avanza; se apaga en la última.",
    ],
  },
  keyboard: [
    { key: "Tab", does: "pasa por anterior, cada página y siguiente" },
    { key: "Enter", does: "va a la página con el foco" },
  ],
  checks: [
    { id: "nav", title: "Es una navegación con nombre", detail: "Pagination ya es <nav aria-label=\"pagination\">; tradúcelo si la pantalla tiene otra.", code: '<Pagination aria-label="Páginas de clientes">' },
    { id: "current", title: "La activa se anuncia", detail: "isActive pone aria-current=\"page\".", code: "<PaginationLink isActive>" },
    { id: "disabled", title: "Los extremos, apagados de verdad", detail: "aria-disabled y sin puntero en la primera y la última.", code: "aria-disabled={page === 1}" },
    { id: "total", title: "Dice cuántos hay", detail: "«4–6 de 12 clientes» debajo: dónde se está y cuánto falta.", code: "4–6 de 12 clientes" },
    { id: "labels", title: "Cada número con nombre", detail: "aria-label=\"Página 3\": un «3» suelto no dice qué es.", code: 'aria-label="Página 3"' },
  ],
  history: [
    MOLD_HISTORY,
    { date: "22 sep 2026", title: "Textos en español", body: "Anterior y Siguiente con text, y el salto con su etiqueta oculta." },
    { date: "20 sep 2026", title: "Nace Pagination", body: "Enlaces de página con la activa marcada." },
  ],
};

/* ── Carousel ──────────────────────────────────────────────────────────────────────────── */

const SLIDES = [
  { id: "svc_fade", label: "Fade" },
  { id: "svc_corte", label: "Corte clásico" },
  { id: "svc_barba", label: "Barba" },
] as const;

export const carouselExtras: DocVisual = {
  anatomy: {
    lead: "Una ventana que recorta una fila de piezas y dos flechas a los lados.",
    render: () => (
      <div className="relative w-full max-w-[300px] px-10">
        <Carousel opts={{ align: "start" }}>
          <CarouselContent>
            {SLIDES.map((slide) => (
              <CarouselItem key={slide.id} className="basis-2/3">
                <img src={SERVICE_PHOTOS[slide.id]} alt={slide.label} width={200} height={125} loading="lazy" className="aspect-[16/10] w-full rounded-2xl object-cover" />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious aria-label="Foto anterior" />
          <CarouselNext aria-label="Foto siguiente" />
        </Carousel>
        <AnatomyPin n={1} className="left-8 -top-3" />
        <AnatomyPin n={2} className="-top-3 left-[52%]" />
        <AnatomyPin n={3} className="left-0 top-[42%]" />
      </div>
    ),
    marks: [
      "CarouselContent: la ventana que recorta y se arrastra (Embla).",
      "CarouselItem: cada pieza; su basis dice cuántas caben.",
      "CarouselPrevious y CarouselNext: las flechas, que se apagan en los extremos.",
    ],
  },
  keyboard: [
    { key: "Tab", does: "llega a las flechas y a lo enfocable de cada foto" },
    { key: "← / →", does: "con el foco dentro, pasa a la pieza anterior o siguiente" },
    { key: "Enter / Espacio", does: "en una flecha, avanza o retrocede" },
  ],
  checks: [
    { id: "labels", title: "Flechas con nombre", detail: "aria-label que diga qué pasa: «Foto siguiente».", code: 'aria-label="Foto siguiente"' },
    { id: "position", title: "Se ve dónde se está", detail: "Puntos o «2 de 5»: el recorrido tiene principio y fin.", code: "{current + 1} de {count}" },
    { id: "alt", title: "Cada foto con alt", detail: "El nombre del trabajo o del servicio.", code: 'alt="Fade"' },
    { id: "no-autoplay", title: "Sin pasar solo", detail: "Nada se mueve sin que la persona lo pida; si lo hace, con pausa y respetando reduced motion.", code: "sin plugin Autoplay" },
    { id: "peek", title: "Que asome la siguiente", detail: "En catálogos, basis-2/3 o similar: se entiende que hay más.", code: 'className="basis-2/3"' },
  ],
  history: [
    MOLD_HISTORY,
    { date: "8 oct 2026", title: "Galería en el perfil del barbero", body: "El carrusel cuenta sus fotos y se recorre con el teclado." },
    { date: "20 sep 2026", title: "Nace Carousel", body: "Embla con flechas, arrastre y orientación horizontal o vertical." },
  ],
};
