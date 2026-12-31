import * as React from "react";
import { EmptyGalleryState, Gallery, ImageGrid, MediaPreview, PreviewCard, ThemaCarousel, type MediaItem } from "@/components/media";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemaIcon } from "@/icons";
import { galleryFor, PRODUCT_PHOTOS, SERVICE_PHOTOS } from "@/mocks/media";
import { cn } from "@/lib/utils";
import { useInsideFit } from "../../components/fitContext";
import { useGrownHeight } from "../../components/useGrownHeight";
import type { DocVisual } from "../types";

/**
 * Las fichas del grupo media con el molde de Botón y fotos reales de la barbería: los trabajos de
 * los barberos, el catálogo de servicios y de productos.
 */

const MOLDE = { date: "17 dic 2026", title: "Ficha con el molde de Botón", body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad." } as const;
const BORN = (name: string) => ({ date: "20 sep 2026", title: `Nace ${name}`, body: "Llega con la primera versión del sistema, sobre las tarjetas y la cabecera de sección." }) as const;

const WORK = [...galleryFor(0), ...galleryFor(2)];

/** Los trabajos de Mateo para su galería. */
export const WORK_ITEMS: MediaItem[] = [
  { id: "fade", title: "Fade bajo con raya", description: "Degradado desde la piel y raya a navaja.", src: WORK[0], alt: "Fade bajo con raya marcada a navaja", kind: "image", badge: "Nuevo", metadata: "Mateo · 12 dic" },
  { id: "taper", title: "Taper clásico", description: "Laterales cortos y volumen arriba con tijera.", src: WORK[1], alt: "Taper clásico con volumen arriba", kind: "image", metadata: "Mateo · 10 dic" },
  { id: "beard", title: "Barba perfilada", description: "Toalla caliente, perfilado y aceite.", src: WORK[2], alt: "Barba perfilada con línea de mejilla", kind: "image", metadata: "Camilo · 9 dic" },
  { id: "crop", title: "Crop texturizado", description: "Flequillo corto con textura y fade medio.", src: WORK[3], alt: "Crop texturizado con fade medio", kind: "image", metadata: "Daniela · 7 dic" },
  { id: "classic", title: "Corte clásico", description: "Tijera y máquina, peinado de lado.", src: WORK[4], alt: "Corte clásico peinado de lado", kind: "image", metadata: "Mateo · 5 dic" },
  { id: "combo", title: "Corte + barba", description: "El combo de siempre para Julián Torres.", src: WORK[5], alt: "Corte con barba arreglada", kind: "image", metadata: "Camilo · 3 dic" },
];

/** Recursos que no son foto: el icono de su tipo ocupa el sitio de la miniatura. */
const FILE_ITEMS: MediaItem[] = [
  { id: "prices", title: "Lista de precios 2027", description: "Servicios y combos de la sucursal Norte.", kind: "document", metadata: "PDF · 320 KB" },
  { id: "tutorial", title: "Perfilado con navaja", description: "Video de formación para el equipo.", kind: "video", metadata: "MP4 · 4 min" },
];

const SERVICE_ITEMS: MediaItem[] = [
  { id: "svc-fade", title: "Fade", description: "45 min · $38.000", src: SERVICE_PHOTOS.svc_fade, alt: "Foto del servicio Fade", kind: "image", badge: "Popular", metadata: "45 min" },
  { id: "svc-barba", title: "Barba", description: "30 min · $25.000", src: SERVICE_PHOTOS.svc_barba, alt: "Foto del servicio Barba", kind: "image", metadata: "30 min" },
  { id: "svc-afeitado", title: "Afeitado clásico", description: "40 min · $32.000", src: SERVICE_PHOTOS.svc_afeitado, alt: "Foto del afeitado clásico", kind: "image", metadata: "40 min" },
  { id: "svc-nino", title: "Corte de niño", description: "30 min · $25.000", src: SERVICE_PHOTOS.svc_nino, alt: "Foto del corte de niño", kind: "image", metadata: "30 min" },
];

const PRODUCT_ITEMS: MediaItem[] = [
  { id: "prd-pomada", title: "Pomada mate", description: "Fijación media, sin brillo.", src: PRODUCT_PHOTOS.prd_pomada, alt: "Pomada mate", kind: "image", metadata: "$42.000" },
  { id: "prd-aceite", title: "Aceite de barba", description: "Argán y cedro, 30 ml.", src: PRODUCT_PHOTOS.prd_aceite, alt: "Aceite de barba", kind: "image", badge: "Nuevo", metadata: "$36.000" },
  { id: "prd-cera", title: "Cera de peinado", description: "Brillo natural.", src: PRODUCT_PHOTOS.prd_cera, alt: "Cera de peinado", kind: "image", metadata: "$38.000" },
];

/** Encoge una pieza grande para que quepa en una tarjeta de Tipos sin perder su forma. */
function Shrink({ width = 420, scale = 0.5, height = 136, className, children }: { width?: number; scale?: number; height?: number; className?: string; children: React.ReactNode }) {
  // Dentro de una caja que ya encoge (Tipos, Casos), a tamaño real: la caja la ajusta una sola vez.
  const fitted = useInsideFit();
  const [frame, grownHeight] = useGrownHeight<HTMLDivElement>(height / scale);
  // Ahí va entera, sin recorte: con el alto fijo salía sin su borde de abajo.
  if (fitted) return <div className={className} style={{ width }}>{children}</div>;
  return (
    <div className={cn("overflow-hidden", className)} style={{ width: width * scale, height: grownHeight * scale }}>
      <div ref={frame} style={{ width, transform: `scale(${scale})`, transformOrigin: "top left" }}>{children}</div>
    </div>
  );
}

/** Columnas fijas: la rejilla responde al viewport y en una tarjeta pequeña hay que fijarlas. */
const COLS = { 2: "grid-cols-2 sm:grid-cols-2 lg:grid-cols-2", 3: "grid-cols-3 sm:grid-cols-3 lg:grid-cols-3" } as const;

function UploadButton({ label = "Subir fotos" }: { label?: string }) {
  return <Button size="sm"><ThemaIcon name="upload" size="sm" />{label}</Button>;
}

/* ── ImageGrid ─────────────────────────────────────────────────────────────────────────── */

function PickWorks() {
  const [ids, setIds] = React.useState<string[]>(["fade"]);
  const toggle = (id: string) => setIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  return (
    <div className="w-full max-w-xl rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-text-primary">Fotos para la reserva en línea</p>
          <p className="text-xs text-text-muted">Elige las que verán los clientes en el perfil de Mateo.</p>
        </div>
        <Button size="sm" disabled={ids.length === 0}>Publicar {ids.length}</Button>
      </div>
      <ImageGrid items={WORK_ITEMS} variant="compact" selectable selectedIds={ids} onSelect={toggle} className={cn("gap-3", COLS[3])} />
    </div>
  );
}

/** Un hueco fijo del tamaño de la ficha: lo que no cabe, se corta como en la pantalla real. */
function Frame({ children }: { children: React.ReactNode }) {
  return <div className="h-[200px] w-[260px] overflow-hidden">{children}</div>;
}

export const imageGridVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Tres formas de pintar la misma lista. Toca una.",
    items: [
      { id: "cards", label: "cards", note: "Tarjeta con título, metadato y descripción.", code: '<ImageGrid items={works} variant="cards" />', render: () => <ImageGrid items={WORK_ITEMS.slice(0, 2)} className={cn("w-[260px] gap-2", COLS[2])} /> },
      { id: "compact", label: "compact", note: "Miniatura cuadrada con el título: para elegir entre muchas.", code: '<ImageGrid items={works} variant="compact" />', render: () => <ImageGrid items={WORK_ITEMS.slice(0, 3)} variant="compact" className={cn("w-[260px] gap-2", COLS[3])} /> },
      { id: "bento", label: "bento", note: "Spans de 2 para destacar uno o dos trabajos.", code: '<ImageGrid items={[{ …fade, colSpan: 2, rowSpan: 2 }, …]} variant="bento" />', render: () => <Shrink><ImageGrid items={[{ ...WORK_ITEMS[0], colSpan: 2, rowSpan: 2 }, WORK_ITEMS[1], WORK_ITEMS[2], { ...WORK_ITEMS[3], colSpan: 2 }]} variant="bento" className="grid-cols-4 gap-2 md:grid-cols-4" /></Shrink> },
    ],
  },
  anatomy: {
    lead: "Cada ítem es una Card con la foto arriba y lo que se sabe de ella debajo.",
    render: () => (
      <div className="relative w-full max-w-lg px-9 py-7">
        <ImageGrid items={[WORK_ITEMS[0], WORK_ITEMS[1]]} selectable selectedIds={["fade"]} className={cn("gap-3", COLS[2])} />
        {/* Los números van en el margen, a la altura de su parte: no tapan la foto ni el texto. */}
        <Badge n={1} className="left-1 top-[30%]" />
        <Badge n={2} className="left-[45%] top-0" />
        <Badge n={3} className="bottom-[28%] left-1" />
        <Badge n={4} className="bottom-[12%] left-1" />
      </div>
    ),
    marks: ["La foto en 16:9 (cuadrada en compact); sin `src`, el icono de su tipo.", "El indicador de selección, arriba a la derecha.", "El título y el metadato (quién y cuándo).", "La descripción, en dos líneas como mucho."],
  },
  cases: {
    lead: "Lo que se arma con la rejilla en la barbería.",
    items: [
      { id: "catalog", label: "Catálogo de servicios", note: "cards con duración y precio en la descripción.", code: '<ImageGrid items={services} columns={4} />', render: () => <ImageGrid items={SERVICE_ITEMS} columns={4} className={cn("w-full gap-3", "grid-cols-2 sm:grid-cols-4 lg:grid-cols-4")} /> },
      { id: "mixed", label: "Fotos y archivos", note: "Lo que no es foto pinta el icono de su tipo.", code: '<ImageGrid items={[work, { kind: "document", … }, { kind: "video", … }]} variant="compact" />', render: () => <ImageGrid items={[WORK_ITEMS[0], ...FILE_ITEMS]} variant="compact" className={cn("w-full max-w-md gap-3", COLS[3])} /> },
    ],
  },
  states: {
    items: [
      { id: "rest", label: "Reposo", render: () => <ImageGrid items={WORK_ITEMS.slice(0, 3)} variant="compact" className={cn("gap-2", COLS[3])} /> },
      { id: "selected", label: "Con elegidas", note: "selectedIds marca el borde y el check.", render: () => <ImageGrid items={WORK_ITEMS.slice(0, 3)} variant="compact" selectable selectedIds={["fade", "beard"]} className={cn("gap-2", COLS[3])} /> },
      { id: "no-photo", label: "Sin foto", note: "El icono del tipo ocupa la miniatura.", render: () => <ImageGrid items={FILE_ITEMS} variant="compact" className={cn("gap-2", COLS[2])} /> },
      { id: "disabled", label: "Deshabilitada", note: "disabled: gris y sin clic.", render: () => <ImageGrid items={WORK_ITEMS.slice(0, 3)} variant="compact" disabled className={cn("gap-2", COLS[3])} /> },
    ],
  },
  inAction: { lead: "Elegir qué trabajos de Mateo salen en su perfil de la reserva: el botón cuenta los elegidos.", hint: "Toca las fotos", render: () => <PickWorks /> },
  rules: [
    {
      title: "Spans para uno o dos destacados",
      bad: { note: "Todo con span: no hay protagonista y la rejilla se rompe.", render: () => <Shrink height={170} scale={0.6}><ImageGrid items={WORK_ITEMS.slice(0, 4).map((item) => ({ ...item, colSpan: 2, rowSpan: 2 }))} variant="bento" className="grid-cols-4 gap-2 md:grid-cols-4" /></Shrink> },
      good: { note: "Un trabajo grande y el resto alrededor: la composición respira.", render: () => <Shrink height={170} scale={0.6}><ImageGrid items={[{ ...WORK_ITEMS[0], colSpan: 2, rowSpan: 2 }, WORK_ITEMS[1], WORK_ITEMS[2], { ...WORK_ITEMS[3], colSpan: 2 }]} variant="bento" className="grid-cols-4 gap-2 md:grid-cols-4" /></Shrink> },
    },
    {
      title: "compact para elegir entre muchas",
      bad: { note: "Tarjetas con descripción para elegir: caben dos y hay que bajar.", render: () => <Frame><ImageGrid items={WORK_ITEMS} selectable selectedIds={["fade"]} className={cn("gap-2", COLS[2])} /></Frame> },
      good: { note: "Miniaturas cuadradas: las seis a la vista y se elige de un vistazo.", render: () => <Frame><ImageGrid items={WORK_ITEMS} variant="compact" selectable selectedIds={["fade"]} className={cn("gap-2", COLS[3])} /></Frame> },
    },
  ],
  keyboard: [{ key: "Tab", does: "con selectable, se detiene en cada foto" }, { key: "Enter / Espacio", does: "marca o desmarca la foto con foco" }],
  checks: [
    { id: "alt", title: "Cada foto con su alt", detail: "Describe el trabajo, no «foto 1».", code: 'alt: "Fade bajo con raya marcada a navaja"' },
    { id: "keyboard", title: "Se elige con teclado", detail: "Cada foto elegible es una casilla (role=checkbox) con su título como nombre.", code: "selectable" },
    { id: "selected", title: "Elegido no solo por color", detail: "El check acompaña al borde; cuenta las elegidas en texto.", code: "Publicar {ids.length}" },
    { id: "columns", title: "Columnas que caben", detail: "A 375 px pasa a una columna; revisa que el bento no se desborde.", code: "columns={3}" },
    { id: "spans", title: "Spans solo en bento", detail: "Uno o dos destacados por bloque.", code: "colSpan: 2, rowSpan: 2" },
  ],
  history: [MOLDE, { date: "23 dic 2026", title: "Tres por fila en el teléfono", body: "Las miniaturas van de a tres, los nombres ocupan dos líneas y la marca de elegir se ve sin puntero." }, BORN("ImageGrid")],
};

function Badge({ n, className }: { n: number; className?: string }) {
  return <span aria-hidden className={cn("absolute z-raised flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-premium", className)}>{n}</span>;
}

/* ── Gallery ───────────────────────────────────────────────────────────────────────────── */

function BarberGallery() {
  const [items, setItems] = React.useState(WORK_ITEMS.slice(0, 3));
  return (
    <div className="w-full max-w-2xl rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <Gallery
        title="Trabajos de Mateo"
        description={items.length ? `${items.length} fotos en su perfil` : undefined}
        actions={
          <div className="flex gap-2">
            {items.length > 0 && <Button size="sm" variant="outline" onClick={() => setItems([])}>Quitar todas</Button>}
            <Button size="sm" disabled={items.length >= WORK_ITEMS.length} onClick={() => setItems(WORK_ITEMS.slice(0, items.length + 1))}><ThemaIcon name="upload" size="sm" />Subir foto</Button>
          </div>
        }
        items={items}
        variant="compact"
        emptyState={<EmptyGalleryState title="Mateo aún no tiene fotos" description="Sube sus mejores trabajos: los clientes los ven al reservar." action={<Button size="sm" onClick={() => setItems(WORK_ITEMS.slice(0, 1))}><ThemaIcon name="upload" size="sm" />Subir foto</Button>} />}
      />
    </div>
  );
}

export const galleryVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La sección entera: cabecera, rejilla y su vacío. Toca una.",
    items: [
      { id: "header", label: "Con cabecera", note: "title, description y acciones a la derecha.", code: '<Gallery title="Trabajos de Mateo" actions={<Button size="sm">Subir</Button>} items={works} />', render: () => <Shrink><Gallery title="Trabajos de Mateo" description="6 fotos en su perfil" actions={<UploadButton />} items={WORK_ITEMS.slice(0, 3)} variant="compact" /></Shrink> },
      { id: "select", label: "Para elegir", note: "selectable con un solo id: elige la portada.", code: '<Gallery title="Portada del perfil" selectable selectedIds={[id]} … />', render: () => <Shrink><Gallery title="Portada del perfil" actions={<Button size="sm">Usar portada</Button>} items={WORK_ITEMS.slice(0, 3)} variant="compact" selectable selectedIds={["taper"]} /></Shrink> },
      { id: "empty", label: "Vacía", note: "Sin ítems sale su EmptyGalleryState.", code: '<Gallery title="Trabajos de Camilo" items={[]} />', render: () => <Shrink><Gallery title="Trabajos de Camilo" actions={<UploadButton />} items={[]} emptyState={<EmptyGalleryState title="Camilo aún no tiene fotos" action={<UploadButton />} className="min-h-[200px]" />} /></Shrink> },
    ],
  },
  anatomy: {
    lead: "Tres piezas apiladas: Gallery solo decide cuál se ve.",
    render: () => (
      <div className="relative w-full max-w-lg">
        <Gallery title="Trabajos de Mateo" description="6 fotos en su perfil" actions={<UploadButton />} items={WORK_ITEMS.slice(0, 3)} variant="compact" className="[&>div:last-child]:grid-cols-3" />
        <Badge n={1} className="-left-2 -top-2" />
        <Badge n={2} className="-right-2 -top-2" />
        <Badge n={3} className="-left-2 top-1/2" />
      </div>
    ),
    marks: ["SectionHeader: título y descripción (sin `title`, no se pinta).", "Las acciones de la sección, dos como mucho.", "ImageGrid con los ítems, o el estado vacío si no hay ninguno."],
  },
  cases: {
    lead: "Galerías de la barbería. Pruébalas: son de verdad.",
    items: [
      { id: "products", label: "Productos de la tienda", note: "cards con precio en el metadato.", code: '<Gallery title="Productos" actions={…} items={products} />', render: () => <Gallery title="Productos" description="Lo que se vende en caja." actions={<Button size="sm" variant="outline"><ThemaIcon name="plus" size="sm" />Nuevo producto</Button>} items={PRODUCT_ITEMS} className="w-full [&>div:last-child]:grid-cols-3" /> },
      { id: "services", label: "Fotos de servicios", note: "compact con cuatro columnas.", code: '<Gallery title="Servicios" items={services} variant="compact" columns={4} />', render: () => <Gallery title="Servicios" items={SERVICE_ITEMS} variant="compact" columns={4} className="w-full [&>div:last-child]:grid-cols-4" /> },
    ],
  },
  states: {
    items: [
      { id: "full", label: "Con fotos", render: () => <Gallery title="Servicios" items={SERVICE_ITEMS.slice(0, 3)} variant="compact" className="w-full [&>div:last-child]:grid-cols-3" /> },
      { id: "loading", label: "Cargando", note: "Mientras llegan, Skeletons con la forma de la rejilla.", render: () => <div className="flex w-full flex-col gap-4"><Skeleton className="h-5 w-32" /><div className="grid grid-cols-3 gap-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="aspect-square" />)}</div></div> },
      { id: "empty", label: "Vacía", note: "Con la misma acción que la cabecera.", render: () => <Gallery title="Servicios" items={[]} emptyState={<EmptyGalleryState title="Sin fotos de servicios" action={<UploadButton />} className="min-h-[160px]" />} className="w-full" /> },
    ],
  },
  inAction: { lead: "La galería de un barbero: sube fotos una a una o quítalas todas y mira el vacío.", hint: "Sube o quita fotos", render: () => <BarberGallery /> },
  rules: [
    {
      title: "Dos acciones como mucho",
      bad: { note: "Cuatro botones en la cabecera: el título se aprieta y nada manda.", render: () => <Shrink height={160} scale={0.6}><Gallery title="Trabajos de Mateo" actions={<div className="flex gap-1"><Button size="sm" variant="outline">Ordenar</Button><Button size="sm" variant="outline">Descargar</Button><Button size="sm" variant="outline">Compartir</Button><UploadButton /></div>} items={WORK_ITEMS.slice(0, 3)} variant="compact" /></Shrink> },
      good: { note: "Subir como principal; el resto, en un menú.", render: () => <Shrink height={160} scale={0.6}><Gallery title="Trabajos de Mateo" actions={<div className="flex gap-1"><Button size="icon-sm" variant="ghost" aria-label="Más acciones"><ThemaIcon name="more" size="sm" /></Button><UploadButton /></div>} items={WORK_ITEMS.slice(0, 3)} variant="compact" /></Shrink> },
    },
    {
      title: "El vacío tiene salida",
      bad: { note: "Sin acción en el vacío: el barbero no sabe qué hacer.", render: () => <Shrink height={170} scale={0.6}><Gallery title="Trabajos de Camilo" items={[]} emptyState={<EmptyGalleryState title="Camilo aún no tiene fotos" className="min-h-[220px]" />} /></Shrink> },
      good: { note: "La acción de subir se repite dentro del vacío.", render: () => <Shrink height={170} scale={0.6}><Gallery title="Trabajos de Camilo" actions={<UploadButton />} items={[]} emptyState={<EmptyGalleryState title="Camilo aún no tiene fotos" action={<UploadButton />} className="min-h-[220px]" />} /></Shrink> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "pasa por las acciones de la cabecera y, con selectable, por cada foto" },
    { key: "Enter / Espacio", does: "activa la acción que tiene el foco" },
  ],
  checks: [
    { id: "title", title: "La sección tiene título", detail: "Si es una sección de página, `title` le da su encabezado.", code: 'title="Trabajos de Mateo"' },
    { id: "empty-action", title: "El vacío tiene salida", detail: "La acción de la cabecera se repite en el emptyState.", code: "emptyState={<EmptyGalleryState action={…} />}" },
    { id: "alt", title: "Fotos con alt", detail: "Cada MediaItem trae `alt` que describe el trabajo.", code: 'alt: "Taper clásico"' },
    { id: "actions", title: "Dos acciones como mucho", detail: "El resto va a un menú.", code: "actions={<UploadButton />}" },
    { id: "keyboard", title: "Elegir también sin ratón", detail: "Con `selectable`, Tab llega a cada foto y Enter o Espacio la marca.", code: "selectable" },
  ],
  history: [MOLDE, BORN("Gallery")],
};

/* ── PreviewCard ───────────────────────────────────────────────────────────────────────── */

function ProductShelf() {
  const [picked, setPicked] = React.useState<string | null>("prd-aceite");
  const product = PRODUCT_ITEMS.find((item) => item.id === picked);
  return (
    <div className="w-full max-w-2xl rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <p className="text-sm font-semibold text-text-primary">Añadir a la cuenta de Andrés Gómez</p>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {PRODUCT_ITEMS.map((item) => <PreviewCard key={item.id} item={item} selected={item.id === picked} onSelect={(id) => setPicked((prev) => (prev === id ? null : id))} />)}
      </div>
      <p key={picked ?? "none"} className="dos-rise mt-4 text-sm text-text-secondary">{product ? <>Se suma <span className="font-semibold text-text-primary">{product.title}</span> por {product.metadata}.</> : "Ningún producto elegido."}</p>
    </div>
  );
}

export const previewCardVisual: DocVisual = {
  variants: {
    lead: "Una tarjeta, según lo que trae el ítem. Toca una.",
    items: [
      { id: "photo", label: "Con foto", note: "Foto, insignia, título y metadato.", code: "<PreviewCard item={service} />", render: () => <PreviewCard item={SERVICE_ITEMS[0]} className="w-[200px]" /> },
      { id: "selectable", label: "Seleccionable", note: "onSelect muestra el check al pasar y al elegir.", code: "<PreviewCard item={item} selected onSelect={setId} />", render: () => <PreviewCard item={PRODUCT_ITEMS[1]} selected onSelect={() => undefined} className="w-[200px]" /> },
      { id: "file", label: "Archivo", note: "Sin src: el icono del tipo (documento, video…).", code: '<PreviewCard item={{ kind: "document", … }} />', render: () => <PreviewCard item={FILE_ITEMS[0]} className="w-[200px]" /> },
    ],
  },
  anatomy: {
    lead: "La zona visual arriba y la información abajo; las acciones, si hay, cierran la tarjeta.",
    render: () => (
      <div className="relative w-[260px]">
        <PreviewCard item={SERVICE_ITEMS[0]} onSelect={() => undefined} actions={<Button size="sm" variant="outline"><ThemaIcon name="edit" size="sm" />Editar</Button>} />
        <Badge n={1} className="-left-2 top-4" />
        <Badge n={2} className="-left-2 top-[46%]" />
        <Badge n={3} className="-left-2 bottom-24" />
        <Badge n={4} className="-left-2 bottom-5" />
      </div>
    ),
    marks: ["La insignia (Nuevo, Popular) sobre la foto.", "La foto en 16:9, o el icono de su tipo.", "Título y metadato en una línea; la descripción debajo.", "Las acciones: su clic no selecciona la tarjeta."],
  },
  cases: {
    lead: "Tarjetas sueltas de la barbería.",
    items: [
      { id: "actions", label: "Con acciones", note: "Editar o quitar sin seleccionar la tarjeta.", code: '<PreviewCard item={service} actions={<Button size="sm" variant="outline">Editar</Button>} />', render: () => <PreviewCard item={SERVICE_ITEMS[1]} className="w-[240px]" actions={<><Button size="sm" variant="outline"><ThemaIcon name="edit" size="sm" />Editar</Button><Button size="icon" variant="ghost" aria-label="Quitar la foto"><ThemaIcon name="close" size="sm" /></Button></>} /> },
      { id: "video", label: "Video de formación", note: "Sin miniatura: el icono del video.", code: '<PreviewCard item={{ kind: "video", title: "Perfilado con navaja", … }} />', render: () => <PreviewCard item={FILE_ITEMS[1]} className="w-[240px]" /> },
    ],
  },
  states: {
    items: [
      { id: "rest", label: "Reposo", render: () => <PreviewCard item={PRODUCT_ITEMS[0]} onSelect={() => undefined} className="w-[220px]" /> },
      { id: "selected", label: "Elegida", note: "Borde y anillo del primario, y el check.", render: () => <PreviewCard item={PRODUCT_ITEMS[0]} selected onSelect={() => undefined} className="w-[220px]" /> },
      { id: "disabled", label: "Deshabilitada", note: "Agotado: gris y sin clic.", render: () => <PreviewCard item={{ ...PRODUCT_ITEMS[2], badge: "Agotado" }} disabled onSelect={() => undefined} className="w-[220px]" /> },
    ],
  },
  inAction: { lead: "Añadir un producto a la cuenta en caja: tocar la tarjeta la elige, tocarla otra vez la suelta.", hint: "Elige un producto", render: () => <ProductShelf /> },
  rules: [
    {
      title: "Pocas acciones y pequeñas",
      bad: { note: "Cuatro botones grandes: el pie pesa más que la foto.", render: () => <PreviewCard item={SERVICE_ITEMS[1]} className="w-[240px]" actions={<div className="flex flex-wrap gap-1"><Button variant="outline">Editar</Button><Button variant="outline">Duplicar</Button><Button variant="outline">Ocultar</Button><Button variant="outline">Quitar</Button></div>} /> },
      good: { note: "Una acción xs y el resto en el menú.", render: () => <PreviewCard item={SERVICE_ITEMS[1]} className="w-[240px]" actions={<><Button size="xs" variant="outline"><ThemaIcon name="edit" size="sm" />Editar</Button><Button size="icon-xs" variant="ghost" aria-label="Más acciones"><ThemaIcon name="more" size="sm" /></Button></>} /> },
    },
    {
      title: "La insignia, una palabra",
      bad: { note: "Una frase sobre la foto tapa el producto y se corta.", render: () => <PreviewCard item={{ ...PRODUCT_ITEMS[1], badge: "Nuevo en la tienda de la Sucursal Norte" }} className="w-[220px]" /> },
      good: { note: "«Nuevo» sobre la foto; el detalle, en la descripción.", render: () => <PreviewCard item={PRODUCT_ITEMS[1]} className="w-[220px]" /> },
    },
  ],
  keyboard: [{ key: "Tab", does: "con onSelect, llega a la tarjeta y luego a sus `actions`" }, { key: "Enter / Espacio", does: "marca o desmarca la tarjeta" }],
  checks: [
    { id: "alt", title: "La foto dice qué es", detail: "alt con el nombre del producto o servicio.", code: 'alt: "Aceite de barba"' },
    { id: "keyboard", title: "Elegir con teclado", detail: "Con onSelect la tarjeta es una casilla con foco y anillo visible.", code: "onSelect={toggle}" },
    { id: "actions", title: "Las acciones no seleccionan", detail: "Su clic se detiene antes de la tarjeta: compruébalo.", code: "actions={<Button size=\"sm\">Editar</Button>}" },
    { id: "selected", title: "Elegida no solo por color", detail: "El check y un texto que diga qué se eligió.", code: "selected" },
    { id: "names", title: "Iconos con nombre", detail: "Un botón de solo icono en actions lleva aria-label.", code: 'aria-label="Quitar de la cuenta"' },
  ],
  history: [{ date: "24 dic 2026", title: "Acciones fuera de la casilla", body: "La casilla cubre la tarjeta y las acciones van encima: ya no hay botones dentro de otro control." }, MOLDE, { date: "23 dic 2026", title: "Título entero en una tarjeta estrecha", body: "El dato baja de línea antes que cortar el título. La marca de elegir se ve sin puntero." }, BORN("PreviewCard")],
};

/* ── MediaPreview ──────────────────────────────────────────────────────────────────────── */

function PreviewActions() {
  return (
    <>
      <Button size="sm" variant="outline"><ThemaIcon name="share" size="sm" />Compartir</Button>
      <Button size="sm"><ThemaIcon name="download" size="sm" />Descargar</Button>
    </>
  );
}

function ReferencePicker() {
  const [id, setId] = React.useState<string | undefined>(undefined);
  const item = WORK_ITEMS.find((work) => work.id === id);
  return (
    <div className="grid w-full max-w-2xl gap-4 rounded-3xl border border-border/60 bg-surface p-5 shadow-premium sm:grid-cols-[160px_minmax(0,1fr)]">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium text-text-muted">Referencias de Julián Torres</p>
        {WORK_ITEMS.slice(0, 3).map((work) => (
          <Button key={work.id} size="sm" variant={work.id === id ? "secondary" : "ghost"} className="justify-start" aria-pressed={work.id === id} onClick={() => setId(work.id)}>{work.title}</Button>
        ))}
      </div>
      <MediaPreview item={item} actions={item ? <PreviewActions /> : undefined} />
    </div>
  );
}

export const mediaPreviewVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La vista de un solo recurso. Toca una.",
    items: [
      { id: "image", label: "Imagen", note: "La foto entera (contain) y su información.", code: "<MediaPreview item={work} actions={…} />", render: () => <Shrink width={440} scale={0.45}><MediaPreview item={WORK_ITEMS[0]} actions={<PreviewActions />} /></Shrink> },
      { id: "file", label: "Sin vista previa", note: "Un documento: el icono grande y el aviso.", code: '<MediaPreview item={{ kind: "document", … }} />', render: () => <Shrink width={440} scale={0.45}><MediaPreview item={FILE_ITEMS[0]} actions={<Button size="sm"><ThemaIcon name="download" size="sm" />Descargar</Button>} /></Shrink> },
      { id: "empty", label: "Nada elegido", note: "Sin item: EmptyState punteado.", code: "<MediaPreview item={undefined} />", render: () => <Shrink width={440} scale={0.45}><MediaPreview /></Shrink> },
    ],
  },
  anatomy: {
    lead: "El visor arriba; debajo, lo que se sabe y lo que se puede hacer.",
    render: () => (
      <div className="relative w-full max-w-md">
        <MediaPreview item={WORK_ITEMS[1]} actions={<PreviewActions />} className="[&_img]:max-h-[200px]" />
        <Badge n={1} className="-left-2 top-4" />
        <Badge n={2} className="-left-2 bottom-16" />
        <Badge n={3} className="-right-2 bottom-4" />
      </div>
    ),
    marks: ["El visor: la foto sin recortar, o el icono del tipo con «Sin vista previa».", "Título, metadato y descripción (puedes sobrescribirlos por props).", "Las acciones del recurso: compartir, descargar."],
  },
  cases: {
    lead: "Dónde vive el visor en la barbería.",
    items: [
      { id: "override", label: "Con otros textos", note: "title y description sobrescriben los del ítem.", code: '<MediaPreview item={work} title="Referencia de Julián Torres" description="La trajo para su cita del sábado." />', render: () => <MediaPreview item={WORK_ITEMS[3]} title="Referencia de Julián Torres" description="La trajo para su cita del sábado con Mateo." className="w-full max-w-md [&_img]:max-h-[180px]" /> },
      { id: "custom-empty", label: "Vacío propio", note: "emptyState con el texto de la pantalla.", code: '<MediaPreview emptyState={<EmptyGalleryState title="Elige una referencia" />} />', render: () => <MediaPreview emptyState={<EmptyGalleryState title="Elige una referencia" description="Toca una foto de la lista para verla grande." className="min-h-[180px] w-full" />} /> },
    ],
  },
  states: {
    items: [
      { id: "empty", label: "Nada elegido", render: () => <MediaPreview className="w-full" /> },
      { id: "loading", label: "Cargando", note: "Un Skeleton del tamaño del visor mientras llega.", render: () => <div className="flex w-full flex-col gap-3"><Skeleton className="h-40 w-full" /><Skeleton className="h-5 w-40" /><Skeleton className="h-4 w-56" /></div> },
      { id: "shown", label: "Con recurso", render: () => <MediaPreview item={WORK_ITEMS[2]} className="w-full [&_img]:max-h-[140px]" /> },
    ],
  },
  inAction: { lead: "Ver la foto de referencia que trae un cliente antes de empezar el corte.", hint: "Elige una referencia", render: () => <ReferencePicker /> },
  rules: [
    {
      title: "Una acción principal",
      bad: { note: "Tres botones primarios: no se sabe cuál es el importante.", render: () => <Shrink width={440} scale={0.55} height={200}><MediaPreview item={WORK_ITEMS[0]} actions={<><Button size="sm">Compartir</Button><Button size="sm">Asignar</Button><Button size="sm">Descargar</Button></>} /></Shrink> },
      good: { note: "Descargar como primario; compartir, en contorno.", render: () => <Shrink width={440} scale={0.55} height={200}><MediaPreview item={WORK_ITEMS[0]} actions={<PreviewActions />} /></Shrink> },
    },
    {
      title: "Un recurso, no una lista",
      bad: { note: "Visores apilados para mostrar varias fotos: cada una pide toda la pantalla.", render: () => <Shrink width={440} scale={0.4} height={200}><div className="flex flex-col gap-4"><MediaPreview item={WORK_ITEMS[0]} /><MediaPreview item={WORK_ITEMS[1]} /></div></Shrink> },
      good: { note: "Para varias, ImageGrid; el visor muestra la elegida.", render: () => <ImageGrid items={WORK_ITEMS.slice(0, 6)} variant="compact" className={cn("w-[260px] gap-2", COLS[3])} /> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "recorre las acciones del recurso" },
    { key: "Enter / Espacio", does: "activa la acción que tiene el foco" },
  ],
  checks: [
    { id: "alt", title: "La foto con alt", detail: "Sin alt usa el título; mejor uno que describa la foto.", code: 'alt: "Barba perfilada con línea de mejilla"' },
    { id: "heading", title: "El título es un h3", detail: "Revisa que encaje en la jerarquía de la pantalla o del diálogo.", code: "<h3>{title}</h3>" },
    { id: "empty", title: "El vacío explica qué hacer", detail: "Con emptyState propio si el texto genérico no sirve.", code: "emptyState={<EmptyState title=\"Elige una referencia\" />}" },
    { id: "names", title: "Acciones con nombre", detail: "Texto o aria-label en cada botón.", code: "<Button>Descargar</Button>" },
  ],
  history: [MOLDE, { date: "3 oct 2026", title: "Estado vacío del sistema", body: "Sin recurso usa el EmptyState con su icono de vidrio." }, BORN("MediaPreview")],
};

/* ── EmptyGalleryState ─────────────────────────────────────────────────────────────────── */

export const emptyGalleryStateVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Lo que dice cambia según por qué no hay nada. Toca uno.",
    items: [
      { id: "default", label: "Por defecto", note: "Sin props: icono, título y texto genéricos.", code: "<EmptyGalleryState />", render: () => <Shrink width={420} scale={0.5}><EmptyGalleryState /></Shrink> },
      { id: "first", label: "Primera vez", note: "Nunca hubo fotos: la acción es subir.", code: '<EmptyGalleryState title="Mateo aún no tiene fotos" action={…} />', render: () => <Shrink width={420} scale={0.5}><EmptyGalleryState title="Mateo aún no tiene fotos" description="Sube sus mejores trabajos: los clientes los ven al reservar." action={<UploadButton />} /></Shrink> },
      { id: "filters", label: "Por filtros", note: "Hay fotos, pero no con estos filtros: la acción es quitarlos.", code: '<EmptyGalleryState title="Ninguna foto coincide" action={<Button variant="outline">Quitar filtros</Button>} />', render: () => <Shrink width={420} scale={0.5}><EmptyGalleryState title="Ninguna foto coincide" description="Prueba con otro barbero o quita el filtro de fecha." action={<Button size="sm" variant="outline"><ThemaIcon name="filter" size="sm" />Quitar filtros</Button>} /></Shrink> },
    ],
  },
  anatomy: {
    lead: "Un EmptyState con borde punteado y alto mínimo para que la sección no colapse.",
    render: () => (
      <div className="relative w-full max-w-md">
        <EmptyGalleryState title="Sin fotos de servicios" description="Sube una foto por servicio: se ve en la reserva." action={<UploadButton />} className="min-h-[240px]" />
        <Badge n={1} className="left-1/2 top-6 -translate-x-10" />
        <Badge n={2} className="left-4 top-[48%]" />
        <Badge n={3} className="bottom-8 left-1/2 -translate-x-16" />
      </div>
    ),
    marks: ["El icono de imagen, en vidrio.", "Título y descripción: por qué está vacío.", "La acción que lo resuelve."],
  },
  cases: {
    lead: "Vacíos de la barbería.",
    items: [
      { id: "services", label: "Servicios sin foto", note: "En el catálogo, con la acción de subir.", code: '<EmptyGalleryState title="Sin fotos de servicios" action={…} />', render: () => <EmptyGalleryState title="Sin fotos de servicios" description="Una foto por servicio: los clientes la ven al reservar." action={<UploadButton />} className="w-full" /> },
      { id: "in-gallery", label: "Dentro de Gallery", note: "Por emptyState, con la cabecera arriba.", code: '<Gallery title="Trabajos de Camilo" items={[]} emptyState={<EmptyGalleryState … />} />', render: () => <Gallery title="Trabajos de Camilo" items={[]} emptyState={<EmptyGalleryState title="Camilo aún no tiene fotos" action={<UploadButton />} className="min-h-[200px]" />} className="w-full" /> },
    ],
  },
  inAction: { lead: "La galería del barbero nuevo: subir la primera foto la llena.", hint: "Quita todas o sube una", render: () => <BarberGallery /> },
  rules: [
    {
      title: "Di qué falta y de quién",
      bad: { note: "El texto genérico no dice de quién son las fotos ni qué hacer.", render: () => <Shrink width={420} scale={0.6} height={190}><EmptyGalleryState /></Shrink> },
      good: { note: "El barbero con nombre y la acción para resolverlo.", render: () => <Shrink width={420} scale={0.6} height={190}><EmptyGalleryState title="Mateo aún no tiene fotos" description="Sube sus mejores trabajos: los clientes los ven al reservar." action={<UploadButton />} /></Shrink> },
    },
    {
      title: "Filtro no es vacío",
      bad: { note: "Hay fotos, pero el filtro las esconde: «Subir» no es la salida.", render: () => <Shrink width={420} scale={0.6} height={190}><EmptyGalleryState title="Ninguna foto coincide" description="No hay trabajos de Camilo esta semana." action={<UploadButton />} /></Shrink> },
      good: { note: "La acción quita el filtro y devuelve las fotos.", render: () => <Shrink width={420} scale={0.6} height={190}><EmptyGalleryState title="Ninguna foto coincide" description="No hay trabajos de Camilo esta semana." action={<Button size="sm" variant="outline"><ThemaIcon name="filter" size="sm" />Quitar filtros</Button>} /></Shrink> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "llega a la acción" },
    { key: "Enter / Espacio", does: "la activa" },
  ],
  checks: [
    { id: "context", title: "Texto del contexto", detail: "Di qué falta y de quién, no el genérico.", code: 'title="Mateo aún no tiene fotos"' },
    { id: "action", title: "Una salida", detail: "Si la persona puede resolverlo, la acción va aquí.", code: "action={<Button size=\"sm\">Subir foto</Button>}" },
    { id: "filters", title: "Filtro ≠ vacío", detail: "Si viene de un filtro, la acción es quitarlo, no subir.", code: "<Button variant=\"outline\">Quitar filtros</Button>" },
    { id: "contrast", title: "La descripción se lee", detail: "Mide el texto tenue sobre el fondo punteado.", code: "AA · texto normal" },
  ],
  history: [MOLDE, { date: "3 oct 2026", title: "Sobre el EmptyState del sistema", body: "Hereda el icono de vidrio y los textos del estado vacío general." }, BORN("EmptyGalleryState")],
};

/* ── ThemaCarousel ─────────────────────────────────────────────────────────────────────── */

function Slide({ item }: { item: MediaItem }) {
  return <img src={item.src} alt={item.alt ?? item.title} className="aspect-[4/3] w-full rounded-lg object-cover" />;
}

/** Los trabajos repetidos hasta 24, para el carrusel que se queda corto. */
const MANY_WORKS: MediaItem[] = Array.from({ length: 24 }, (_, index) => ({ ...WORK_ITEMS[index % WORK_ITEMS.length], id: `work-${index}` }));

/** El perfil de Mateo en la reserva: sus servicios en carrusel y, al tocar uno, lo que sigue. */
function BarberServicesScene() {
  const [chosen, setChosen] = React.useState<string | null>(null);
  const service = SERVICE_ITEMS.find((item) => item.id === chosen);
  return (
    <div className="flex w-full max-w-xl flex-col gap-4 px-10">
      <ThemaCarousel title="Lo que más le piden a Mateo" description="Elige uno para ver sus horas libres." showDots itemClassName="basis-4/5 sm:basis-1/2">
        {SERVICE_ITEMS.map((item) => (
          <PreviewCard key={item.id} item={item} selected={item.id === chosen} onSelect={(id) => setChosen((prev) => (prev === id ? null : id))} />
        ))}
      </ThemaCarousel>
      <div className="flex min-h-9 items-center justify-between gap-3" aria-live="polite">
        <p className="text-sm text-text-secondary">{service ? `${service.title} · ${service.description}` : "Aún no eliges servicio."}</p>
        <Button size="sm" disabled={!service}>
          <ThemaIcon name="calendar" size="sm" />Ver horas
        </Button>
      </div>
    </div>
  );
}

export const themaCarouselVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Flechas, puntos o los dos; horizontal o vertical. Toca uno.",
    items: [
      { id: "arrows", label: "Con flechas", note: "Varias tarjetas por vista y flechas a los lados (desde md).", code: '<ThemaCarousel itemClassName="basis-1/2">…</ThemaCarousel>', render: () => <div className="w-[260px] px-8"><ThemaCarousel ariaLabel="Servicios" itemClassName="basis-1/2">{SERVICE_ITEMS.map((item) => <Slide key={item.id} item={item} />)}</ThemaCarousel></div> },
      { id: "dots", label: "Con puntos", note: "Un slide por vista, loop y puntos: el banner.", code: "<ThemaCarousel loop showControls={false} showDots>…</ThemaCarousel>", render: () => <div className="w-[200px]"><ThemaCarousel ariaLabel="Trabajos" loop showControls={false} showDots className="space-y-1">{WORK_ITEMS.slice(0, 4).map((item) => <Slide key={item.id} item={item} />)}</ThemaCarousel></div> },
      { id: "vertical", label: "Vertical", note: "orientation=\"vertical\" con un alto fijo.", code: '<ThemaCarousel orientation="vertical" contentClassName="h-[120px]">…</ThemaCarousel>', render: () => <div className="w-[160px]"><ThemaCarousel ariaLabel="Productos" orientation="vertical" showControls={false} contentClassName="h-[120px]" itemClassName="basis-1/2">{PRODUCT_ITEMS.map((item) => <p key={item.id} className="flex h-full items-center rounded-lg border border-border/60 px-3 text-sm font-medium text-text-primary">{item.title}</p>)}</ThemaCarousel></div> },
    ],
  },
  anatomy: {
    lead: "La cabecera de sección, la pista que se desliza y los controles.",
    render: () => (
      <div className="relative w-full max-w-lg px-10">
        <ThemaCarousel title="Servicios" description="Lo más pedido esta semana." showDots itemClassName="basis-1/2">{SERVICE_ITEMS.map((item) => <PreviewCard key={item.id} item={item} />)}</ThemaCarousel>
        <Badge n={1} className="left-4 top-0" />
        <Badge n={2} className="left-1/2 top-1/2" />
        <Badge n={3} className="left-0 top-1/2" />
        <Badge n={4} className="bottom-1 left-1/2 -translate-x-8" />
      </div>
    ),
    marks: ["SectionHeader: título, descripción y acciones.", "La pista: cada hijo es un slide; el ancho lo pone itemClassName.", "Las flechas anterior y siguiente (ocultas en móvil, ahí se desliza).", "Los puntos, uno por parada."],
  },
  cases: {
    lead: "Lo que se arma con el carrusel en la barbería.",
    items: [
      { id: "services", label: "Servicios en la reserva", note: "Tarjetas con foto y precio, dos por vista.", code: '<ThemaCarousel title="Servicios" itemClassName="md:basis-1/2">\n  {services.map((item) => <PreviewCard key={item.id} item={item} />)}\n</ThemaCarousel>', render: () => <div className="w-full max-w-md px-10"><ThemaCarousel title="Servicios" itemClassName="basis-1/2">{SERVICE_ITEMS.map((item) => <PreviewCard key={item.id} item={item} />)}</ThemaCarousel></div> },
      { id: "works", label: "Trabajos del barbero", note: "Banner con puntos en su perfil.", code: '<ThemaCarousel ariaLabel="Trabajos de Mateo" loop showControls={false} showDots>…</ThemaCarousel>', render: () => <div className="w-full max-w-xs"><ThemaCarousel ariaLabel="Trabajos de Mateo" loop showControls={false} showDots>{WORK_ITEMS.slice(0, 4).map((item) => <Slide key={item.id} item={item} />)}</ThemaCarousel></div> },
    ],
  },
  inAction: { lead: "El perfil de un barbero en la reserva: sus servicios se deslizan y el elegido decide lo que sigue.", hint: "Desliza y toca un servicio", render: () => <BarberServicesScene /> },
  rules: [
    {
      title: "Define el ancho de cada slide",
      bad: { note: "Sin itemClassName cada slide ocupa todo: no se nota que hay más.", render: () => <div className="w-[240px] px-8"><ThemaCarousel ariaLabel="Servicios">{SERVICE_ITEMS.map((item) => <Slide key={item.id} item={item} />)}</ThemaCarousel></div> },
      good: { note: "basis-1/2: dos por vista y se entiende que sigue.", render: () => <div className="w-[260px] px-8"><ThemaCarousel ariaLabel="Servicios" itemClassName="basis-1/2">{SERVICE_ITEMS.map((item) => <Slide key={item.id} item={item} />)}</ThemaCarousel></div> },
    },
    {
      title: "Con muchos ítems, una galería",
      bad: { note: "24 fotos de una en una: los puntos no caben y nadie llega al final.", render: () => <div className="w-[200px]"><ThemaCarousel ariaLabel="Trabajos de Mateo" showControls={false} showDots>{MANY_WORKS.map((item) => <Slide key={item.id} item={item} />)}</ThemaCarousel></div> },
      good: { note: "Una rejilla muestra seis a la vez y lleva a todas.", render: () => <div className="flex w-[260px] flex-col gap-2"><ImageGrid items={WORK_ITEMS} variant="compact" className={cn("gap-2", COLS[3])} /><Button size="sm" variant="outline" className="self-start">Ver las 24</Button></div> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "llega a las flechas y a cada punto" },
    { key: "← / →", does: "con el foco dentro del carrusel, pasa al slide anterior o siguiente" },
    { key: "Enter / Espacio", does: "en una flecha o un punto, mueve el carrusel" },
  ],
  checks: [
    { id: "label", title: "El carrusel tiene nombre", detail: "Sin título, ariaLabel dice qué muestra.", code: 'ariaLabel="Trabajos de Mateo"' },
    { id: "alt", title: "Cada slide con alt", detail: "Las fotos describen el trabajo.", code: 'alt="Fade bajo con raya"' },
    { id: "mobile", title: "En móvil se desliza", detail: "Las flechas se esconden: revisa a 375 px que se note que hay más (un slide asomando).", code: 'itemClassName="basis-4/5 md:basis-1/2"' },
    { id: "dots", title: "Los puntos tienen nombre", detail: "Dicen «Ir a la diapositiva N» y el actual lleva aria-current.", code: 'aria-label="Ir a la diapositiva 2"' },
    { id: "content", title: "Nada vital escondido", detail: "Lo que todos deben ver no va en el tercer slide.", code: "showDots" },
  ],
  history: [MOLDE, { date: "20 sep 2026", title: "Nace ThemaCarousel", body: "Envoltorio del Carousel con cabecera de sección, flechas y puntos." }],
};
