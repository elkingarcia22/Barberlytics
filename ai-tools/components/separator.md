# Separator

Línea de 1px en el color de borde, horizontal o vertical. Úsala para separar bloques de contenido o ítems de una fila cuando el espacio en blanco no basta.

Familia: Primitivos · Doc: `/docs#/components/separator` · Fuente: `src/components/ui/separator.tsx`

```ts
import { Separator } from "@/components/ui/separator"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Dirección de la línea. |
| `decorative` | `boolean` | `true` | Si es decorativa se oculta a lectores de pantalla; con `false` se anuncia como separador. |
| `className` | `string` |  | Márgenes (`my-4`, `mx-2`) o color alternativo. |

## Cuándo usarlo

- Dos bloques necesitan una línea porque el espacio en blanco no basta.

Es otra pieza si:

- Separa secciones de una portada con un gesto de marca → `cut-line`
- El bloque nuevo lleva título → `section-header`

## Guías

- Sí: Añade el margen desde fuera (`my-*`, `mx-*`).
- Sí: Pon `decorative={false}` cuando separa secciones con sentido semántico.
- No: No apiles separadores entre cada elemento de una lista densa; usa bordes en los ítems.
- No: No la uses como línea de énfasis o decoración de color.

Relacionados: scroll-area, card

## Ejemplos

### Entre bloques

```tsx
<div className="space-y-1">
  <h4 className="text-sm font-semibold">Andrés Gómez</h4>
  <p className="text-xs text-text-secondary">Corte y barba · 10:30</p>
</div>
<Separator className="my-4" />
<p className="text-sm">Prefiere tijera arriba y degradado bajo.</p>
```

### En una fila

La vertical usa `self-stretch`: el contenedor debe ser flex con altura.

```tsx
<div className="flex h-5 items-center gap-3 text-sm">
  <span>14 visitas</span>
  <Separator orientation="vertical" />
  <span>2 faltas</span>
  <Separator orientation="vertical" />
  <span>Desde 2024</span>
</div>
```
