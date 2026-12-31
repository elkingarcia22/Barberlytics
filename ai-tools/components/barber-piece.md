# BarberPiece

Once objetos de la barbería, cada uno con su gesto en bucle: la máquina zumba, las tijeras cortan, la silla sube, la toalla suelta vaho. El cuerpo va en el gradiente de marca y la línea en la tinta del tema. Decorativo.

Familia: Atmósfera y marca · Doc: `/docs#/components/barber-piece` · Fuente: `src/components/atmosphere/pieces/BarberPiece.tsx`

```ts
import { BarberPiece } from "@/components/atmosphere"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `kind` | `"clipper" \| "scissors" \| "comb" \| "razor" \| "brush" \| "chair" \| "spray" \| "dryer" \| "mirror" \| "towel" \| "lotion"` |  | Qué objeto se pinta. |
| `size` | `number` | `176` | Lado del cuadro en px; el dibujo escala con él. |
| `animated` | `boolean` | `true` | Con `false` la pieza se queda quieta. |
| `className` | `string` |  | Posición y márgenes. |

## Cuándo usarlo

- Una portada o un estado especial lleva un objeto del oficio con su gesto.

Es otra pieza si:

- Se cuenta una acción de la app → `barber-scene`
- Es textura de fondo → `barber-glyph`
- Es un icono de la interfaz → `thema-icon`

## Guías

- Sí: Úsala en portadas, páginas de marca y piezas de comunicación.
- Sí: Elige la pieza por lo que cuenta el texto de al lado.
- No: No la uses como icono de un botón o del menú: para eso está `ThemaIcon`.
- No: No la pongas en pantallas de trabajo como la agenda o la caja.

Relacionados: barber-scene, barber-glyph, barber-pole, rotating-seal

## Ejemplos

### Tres herramientas en fila

Para una portada o una página de marca: pocas piezas y con aire.

```tsx
<div className="flex gap-6">
  <BarberPiece kind="scissors" size={120} />
  <BarberPiece kind="clipper" size={120} />
  <BarberPiece kind="brush" size={120} />
</div>
```
