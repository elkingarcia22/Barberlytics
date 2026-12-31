import { ThemaCarousel, PreviewCard, type CarouselOrientation, type MediaItem } from "@/components/media";
import { Button } from "@/components/ui/button";
import { SERVICE_PHOTOS } from "@/mocks/media";
import { defineEntry, definePlayground } from "../types";
import { themaCarouselVisual } from "./visuals";

const ORIENTATIONS = ["horizontal", "vertical"] as const;

const photo = (id: string) => `https://images.unsplash.com/${id}?w=600&h=750&fit=crop&auto=format&q=70`;

/** Los trabajos de Mateo: las mismas fotos que la muestra de la app. */
const WORKS: readonly MediaItem[] = [
  { id: "fade", title: "Corte degradado bajo", src: SERVICE_PHOTOS.svc_fade, kind: "image", metadata: "12 dic · Mateo Vargas" },
  { id: "beard", title: "Barba perfilada", src: SERVICE_PHOTOS.svc_barba, kind: "image", metadata: "10 dic · Mateo Vargas" },
  { id: "texture", title: "Corte con textura", src: photo("photo-1593702275687-f8b402bf1fb5"), kind: "image", metadata: "9 dic · Mateo Vargas" },
  { id: "combo", title: "Corte y barba", src: SERVICE_PHOTOS.svc_combo, kind: "image", metadata: "7 dic · Mateo Vargas" },
  { id: "classic", title: "Corte clásico", src: photo("photo-1672642150228-3fcd5826ec26"), kind: "image", metadata: "5 dic · Mateo Vargas" },
  { id: "scissors", title: "Corte corto a tijera", src: photo("photo-1567894340315-735d7c361db0"), kind: "image", metadata: "3 dic · Mateo Vargas" },
];

const NEWS = [
  { id: "combo", title: "Corte y barba", detail: "Los martes, $ 38.000", src: SERVICE_PHOTOS.svc_combo },
  { id: "kids", title: "Corte de niño", detail: "Ahora también los domingos", src: SERVICE_PHOTOS.svc_nino },
  { id: "member", title: "Tu membresía", detail: "Cuatro cortes al mes", src: SERVICE_PHOTOS.svc_fade },
] as const;

/** Un slide simple con imagen a sangre, para ejemplos sin tarjeta. */
function Slide({ src, label, className }: { src?: string; label: string; className?: string }) {
  return (
    <div className={className}>
      <img src={src} alt={label} className="h-full w-full rounded-lg object-cover" />
    </div>
  );
}

export const themaCarouselEntry = defineEntry({
  id: "thema-carousel",
  name: "ThemaCarousel",
  group: "media",
  description:
    "Envoltorio del Carousel de shadcn con cabecera de sección, flechas y puntos de paginación resueltos. Recibe cualquier hijo como slide y deja el ancho de cada ítem en manos de `itemClassName`.",
  importPath: 'import { ThemaCarousel } from "@/components/media"',
  sourcePath: "src/components/media/ThemaCarousel.tsx",
  status: "stable",
  tags: ["embla", "carousel", "seccion"],
  playground: definePlayground({
    controls: {
      title: { type: "text", label: "Título", default: "Trabajos recientes" },
      orientation: { type: "select", options: ORIENTATIONS, default: "horizontal" },
      showControls: { type: "boolean", label: "Flechas", default: true },
      showDots: { type: "boolean", label: "Puntos", default: true },
      loop: { type: "boolean", default: false },
    },
    layout: "stretch",
    render: ({ title, orientation, showControls, showDots, loop }) => {
      const isVertical = orientation === "vertical";
      return (
        <div className="w-full px-10">
          <ThemaCarousel
            key={`${orientation}-${loop}`}
            title={title || undefined}
            description={title ? "Lo último de Mateo" : undefined}
            orientation={orientation as CarouselOrientation}
            showControls={showControls}
            showDots={showDots}
            loop={loop}
            contentClassName={isVertical ? "h-[260px]" : undefined}
            itemClassName={isVertical ? "basis-1/2" : "md:basis-1/2 lg:basis-1/3"}
          >
            {WORKS.map((item) => (
              <PreviewCard key={item.id} item={item} />
            ))}
          </ThemaCarousel>
        </div>
      );
    },
    code: ({ title, orientation, showControls, showDots, loop }) => {
      const isVertical = orientation === "vertical";
      const attrs = [
        title ? `title="${title}"` : "",
        isVertical ? 'orientation="vertical"' : "",
        !showControls ? "showControls={false}" : "",
        showDots ? "showDots" : "",
        loop ? "loop" : "",
        isVertical ? 'contentClassName="h-[260px]"' : "",
        `itemClassName="${isVertical ? "basis-1/2" : "md:basis-1/2 lg:basis-1/3"}"`,
      ]
        .filter(Boolean)
        .map((attr) => `\n  ${attr}`)
        .join("");
      return `<ThemaCarousel${attrs}
>
  {works.map((item) => (
    <PreviewCard key={item.id} item={item} />
  ))}
</ThemaCarousel>`;
    },
  }),
  examples: [
    {
      id: "cards",
      title: "Sección de tarjetas",
      description: "El caso típico: título, acción a la derecha y tres tarjetas por vista en escritorio.",
      layout: "stretch",
      code: `<ThemaCarousel
  title="Trabajos recientes"
  description="Lo último de Mateo"
  actions={<Button size="sm" variant="outline">Ver todos</Button>}
  itemClassName="md:basis-1/2 lg:basis-1/3"
>
  {works.map((item) => (
    <PreviewCard key={item.id} item={item} />
  ))}
</ThemaCarousel>`,
      render: () => (
        <div className="w-full px-10">
          <ThemaCarousel
            title="Trabajos recientes"
            description="Lo último de Mateo"
            actions={
              <Button size="sm" variant="outline">
                Ver todos
              </Button>
            }
            itemClassName="md:basis-1/2 lg:basis-1/3"
          >
            {WORKS.map((item) => (
              <PreviewCard key={item.id} item={item} />
            ))}
          </ThemaCarousel>
        </div>
      ),
    },
    {
      id: "hero",
      title: "Banner a pantalla completa con puntos",
      description: "Un slide por vista, `loop` y puntos en lugar de flechas: el patrón de banner de portada.",
      layout: "stretch",
      code: `<ThemaCarousel loop showControls={false} showDots ariaLabel="Novedades">
  {news.map((item) => (
    <div key={item.id}>
      <img src={item.src} alt="" className="aspect-[21/9] w-full rounded-lg object-cover" />
      <p className="mt-2 text-sm font-semibold">{item.title}</p>
      <p className="text-sm text-text-secondary">{item.detail}</p>
    </div>
  ))}
</ThemaCarousel>`,
      render: () => (
        <div className="w-full">
          <ThemaCarousel loop showControls={false} showDots ariaLabel="Novedades">
            {NEWS.map((item) => (
              <div key={item.id}>
                <img src={item.src} alt="" className="aspect-[21/9] w-full rounded-lg object-cover" />
                <p className="mt-2 text-sm font-semibold text-text-primary">{item.title}</p>
                <p className="text-sm text-text-secondary">{item.detail}</p>
              </div>
            ))}
          </ThemaCarousel>
        </div>
      ),
    },
    {
      id: "vertical",
      title: "Vertical",
      description: "En vertical el contenedor necesita una altura fija vía `contentClassName`; cada ítem toma su fracción con `basis-*`.",
      layout: "stretch",
      frameClassName: "min-h-[320px]",
      code: `<ThemaCarousel orientation="vertical" contentClassName="h-[260px]" itemClassName="basis-1/2">
  {works.map((work) => (
    <img key={work.id} src={work.src} alt={work.title} className="h-full w-full rounded-lg object-cover" />
  ))}
</ThemaCarousel>`,
      render: () => (
        <div className="w-full max-w-md py-10">
          <ThemaCarousel orientation="vertical" contentClassName="h-[260px]" itemClassName="basis-1/2">
            {WORKS.slice(0, 4).map((work) => (
              <Slide key={work.id} src={work.src} label={work.title} className="h-full" />
            ))}
          </ThemaCarousel>
        </div>
      ),
    },
  ],
  props: [
    { name: "children", type: "ReactNode", description: "Cada hijo directo se convierte en un slide." },
    { name: "title", type: "string", description: "Título de la sección; activa el SectionHeader." },
    { name: "description", type: "string", description: "Subtítulo bajo el título." },
    { name: "actions", type: "ReactNode", description: "Acciones alineadas a la derecha del título." },
    { name: "showControls", type: "boolean", default: "true", description: "Flechas anterior/siguiente (ocultas en móvil)." },
    { name: "showDots", type: "boolean", default: "false", description: "Puntos de paginación clicables bajo el carrusel." },
    { name: "loop", type: "boolean", default: "false", description: "Vuelve al inicio tras el último slide." },
    { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Eje de desplazamiento." },
    { name: "contentClassName", type: "string", description: "Clases del contenedor de slides; en vertical fija aquí la altura." },
    { name: "itemClassName", type: "string", description: "Clases de cada slide; controla cuántos caben por vista con `basis-*`." },
    { name: "ariaLabel", type: "string", description: "Etiqueta accesible; por defecto usa `title`." },
    { name: "className", type: "string", description: "Clases del contenedor raíz." },
  ],
  choose: {
    when: ["Una sección recorre tarjetas en horizontal y necesita título, flechas y puntos."],
    instead: [
      { need: "El carrusel va sin cabecera o con controles propios", use: "carousel" },
      { need: "Son muchas y se buscan", use: "gallery" },
    ],
  },
  guidelines: {
    do: [
      "Define siempre `itemClassName` con `basis-*` responsivo; sin él cada slide ocupa el 100%.",
      "Usa `showDots` cuando hay pocos slides y todos importan (banners); flechas cuando la lista es larga.",
      "Pasa `ariaLabel` si no hay `title`.",
    ],
    dont: [
      "No lo uses para listas con más de ~20 ítems: una Gallery con paginación se navega mejor.",
      "No anides carruseles ni pongas más de uno con `loop` en la misma vista.",
    ],
  },
  related: ["carousel", "preview-card", "gallery", "card"],
  visual: themaCarouselVisual,
});
