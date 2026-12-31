# ThemaCarousel

Envoltorio del Carousel de shadcn con cabecera de sección, flechas y puntos de paginación resueltos. Recibe cualquier hijo como slide y deja el ancho de cada ítem en manos de `itemClassName`.

Familia: Media · Doc: `/docs#/components/thema-carousel` · Fuente: `src/components/media/ThemaCarousel.tsx`

```ts
import { ThemaCarousel } from "@/components/media"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `children` | `ReactNode` |  | Cada hijo directo se convierte en un slide. |
| `title` | `string` |  | Título de la sección; activa el SectionHeader. |
| `description` | `string` |  | Subtítulo bajo el título. |
| `actions` | `ReactNode` |  | Acciones alineadas a la derecha del título. |
| `showControls` | `boolean` | `true` | Flechas anterior/siguiente (ocultas en móvil). |
| `showDots` | `boolean` | `false` | Puntos de paginación clicables bajo el carrusel. |
| `loop` | `boolean` | `false` | Vuelve al inicio tras el último slide. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Eje de desplazamiento. |
| `contentClassName` | `string` |  | Clases del contenedor de slides; en vertical fija aquí la altura. |
| `itemClassName` | `string` |  | Clases de cada slide; controla cuántos caben por vista con `basis-*`. |
| `ariaLabel` | `string` |  | Etiqueta accesible; por defecto usa `title`. |
| `className` | `string` |  | Clases del contenedor raíz. |

## Cuándo usarlo

- Una sección recorre tarjetas en horizontal y necesita título, flechas y puntos.

Es otra pieza si:

- El carrusel va sin cabecera o con controles propios → `carousel`
- Son muchas y se buscan → `gallery`

## Guías

- Sí: Define siempre `itemClassName` con `basis-*` responsivo; sin él cada slide ocupa el 100%.
- Sí: Usa `showDots` cuando hay pocos slides y todos importan (banners); flechas cuando la lista es larga.
- Sí: Pasa `ariaLabel` si no hay `title`.
- No: No lo uses para listas con más de ~20 ítems: una Gallery con paginación se navega mejor.
- No: No anides carruseles ni pongas más de uno con `loop` en la misma vista.

Relacionados: carousel, preview-card, gallery, card

## Ejemplos

### Sección de tarjetas

El caso típico: título, acción a la derecha y tres tarjetas por vista en escritorio.

```tsx
<ThemaCarousel
  title="Trabajos recientes"
  description="Lo último de Mateo"
  actions={<Button size="sm" variant="outline">Ver todos</Button>}
  itemClassName="md:basis-1/2 lg:basis-1/3"
>
  {works.map((item) => (
    <PreviewCard key={item.id} item={item} />
  ))}
</ThemaCarousel>
```

### Banner a pantalla completa con puntos

Un slide por vista, `loop` y puntos en lugar de flechas: el patrón de banner de portada.

```tsx
<ThemaCarousel loop showControls={false} showDots ariaLabel="Novedades">
  {news.map((item) => (
    <div key={item.id}>
      <img src={item.src} alt="" className="aspect-[21/9] w-full rounded-lg object-cover" />
      <p className="mt-2 text-sm font-semibold">{item.title}</p>
      <p className="text-sm text-text-secondary">{item.detail}</p>
    </div>
  ))}
</ThemaCarousel>
```

### Vertical

En vertical el contenedor necesita una altura fija vía `contentClassName`; cada ítem toma su fracción con `basis-*`.

```tsx
<ThemaCarousel orientation="vertical" contentClassName="h-[260px]" itemClassName="basis-1/2">
  {works.map((work) => (
    <img key={work.id} src={work.src} alt={work.title} className="h-full w-full rounded-lg object-cover" />
  ))}
</ThemaCarousel>
```
