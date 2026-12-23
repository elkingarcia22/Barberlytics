# DetailDrawer (beta)

El cajón que se abre al tocar una cifra o una gráfica. Arriba va el mismo número y lo que lo explica. Después, las personas o los casos en pestañas con su conteo. Al pie, un solo botón a la pantalla donde se trabaja. Lo que se abre desde una fila es otra página del mismo cajón.

Familia: Bloques · Doc: `/docs#/components/detail-drawer` · Fuente: `src/components/blocks/DetailDrawer.tsx`

```ts
import { DetailDrawer, DetailHero, DetailTabs } from "@/components/blocks"
```

## Props

### Abrir

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `open` | `boolean` |  | Si el cajón está abierto. |
| `onClose` | `() => void` |  | Al cerrarlo, por la X, Escape o un toque fuera. |
| `loading` | `boolean` | `false` | La cabecera se queda y el cuerpo es la silueta. |
| `empty` | `string` |  | Qué decir si ninguna pestaña trae nada. |

### Cabecera

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title` | `string` |  | Lo mismo que decía la tarjeta que se tocó. |
| `description` | `string` |  | De dónde sale: periodo, sucursal o campaña. |
| `leading` | `React.ReactNode` |  | Avatar o icono a la izquierda del título. |
| `hero` | `DetailHeroProps` |  | La cifra, su tendencia y hasta cuatro números que la explican. El que está mal lleva tone negative. |

### Cuerpo

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `tabs` | `DetailTab[]` |  | Una por parte, con su conteo. Las que traen cero no salen. |
| `tab / onTabChange` | `string \| null / (tab) => void` |  | La pestaña abierta. Sin tab la guarda el cajón. |
| `subpage` | `{ title, onBack, content } \| null` |  | Lo que se abrió desde una fila, en el mismo cajón. |

### Pie

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `destination` | `{ label, onSelect }` |  | El único botón del pie. No sale dentro de una subpágina. |
| `moreDestinations` | `{ label, onSelect, icon? }[]` |  | Otros sitios donde vive lo mismo. Van en el menú «⋮», al lado del botón. |
| `moreLabel` | `string` | `"Más acciones"` | El nombre del menú «⋮» para el lector de pantalla. |
| `actions` | `ReactNode` |  | El pie de un caso que se resuelve ahí mismo, como atender una queja. Sustituye a destination y sí sale en una subpágina. |

### Pruebas

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `testId` | `string` |  | Identificador para pruebas (`data-testid`) del cuerpo del detalle. |

## Cuándo usarlo

- Se toca una cifra o una gráfica y hay que explicar de dónde sale.

Es otra pieza si:

- Se edita un registro → `drawer-shell`
- La cifra se entiende con una frase → `tooltip`

Trampas:

- Bajo 1024 px y en la app es una pantalla con «Volver» o «Atrás», no una hoja: un detalle se lee, no se despacha.
- Las pestañas en cero no salen: si todas lo están, se ve `empty`.
- `actions` sustituye a `destination`: no se pintan los dos.

## Guías

- Sí: Saca la cifra y la lista del mismo cálculo: si la tarjeta dice 5, adentro hay 5.
- Sí: Lleva los filtros al destino: si se abrió desde un barbero, la otra pantalla abre con ese barbero.
- No: No abras otro cajón desde una fila: usa subpage.

Relacionados: metric-card, drawer-shell, panel-subpage, data-list-block

## Ejemplos

### De la cifra al detalle

Toca la cifra, cambia de pestaña y abre a una persona.

```tsx
<DetailDrawer
  open={open}
  onClose={cerrar}
  title="Se están alejando"
  description="Toda la barbería · diciembre"
  hero={{ eyebrow: "Pasaron su ritmo de siempre", value: "5 clientes", trend, stats }}
  tabs={[{ id: "late", label: "Van tarde", count: 3, body: <Personas /> }, …]}
  subpage={persona && { title: persona, onBack: volver, content: <Persona /> }}
  destination={{ label: "Ver en Seguimiento", onSelect: irASeguimiento }}
/>
```

### Solo la cabeza

DetailHero sirve suelta en un panel que ya existe.

```tsx
<DetailHero eyebrow="Pasaron su ritmo de siempre" value="5 clientes" trend={trend} stats={stats} tone="warning" />
```

### Solo las pestañas

Esconden las vacías y, si queda una, no pintan la tira.

```tsx
<DetailTabs tabs={tabs} tab={tab} onTab={setTab} empty="Nadie por ahora" />
```
