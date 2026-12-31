# BarberScene

Seis acciones de la app contadas con una herramienta del oficio. El poste barre y cambia de pantalla, la tijera pasa al siguiente paso y la navaja borra. La máquina carga, el sello guarda y el peine ordena. Es una ilustración en bucle de 220 × 130, no la transición de una pantalla real.

Familia: Atmósfera y marca · Doc: `/docs#/components/barber-scene` · Fuente: `src/components/atmosphere/scenes/BarberScene.tsx`

```ts
import { BarberScene } from "@/components/atmosphere"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `kind` | `"pole-wipe" \| "scissor-cut" \| "razor-swipe" \| "clipper-pass" \| "seal-stamp" \| "comb-sort"` |  | Qué acción se cuenta. |
| `animated` | `boolean` | `true` | Con `false` la escena se queda quieta. |
| `className` | `string` |  | Posición y márgenes. |

## Cuándo usarlo

- Se ilustra una acción, como guardar u ordenar, en una guía o una portada.

Es otra pieza si:

- Basta con el objeto → `barber-piece`
- Hay que decir cuánto falta → `progress`

## Guías

- Sí: Úsala para explicar una función: una bienvenida, una novedad, una presentación.
- Sí: Acompáñala siempre de un texto que diga la acción.
- No: No la uses como indicador de avance: se repite sola y no sabe cuánto falta.
- No: No pongas varias juntas salvo en una galería: todas se mueven a la vez.

Relacionados: barber-piece, logo-motion, spinner

## Ejemplos

### Con lo que cuenta al lado

La escena no se lee sola: el texto dice la acción.

```tsx
<BarberScene kind="comb-sort" />
<p>Ordena tu lista por última visita</p>
```
