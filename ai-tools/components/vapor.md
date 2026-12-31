# Vapor (beta)

Vapor: humo con los colores de marca del tema, como el de la toalla caliente, pintado por un shader detrás del contenido de un contenedor relative. `shape` dice dónde vive (toda la portada, un lado de la cabecera, un hilo que sube, el techo o un halo en la página) y el cursor lo remueve. Se para fuera de pantalla y queda quieto con «reducir movimiento».

Familia: Atmósfera y marca · Doc: `/docs#/components/vapor` · Fuente: `src/components/atmosphere/vapor/Vapor.tsx`

```ts
import { Vapor } from "@/components/atmosphere"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `shape` | `"full" \| "side" \| "column" \| "floor" \| "corner" \| "veil" \| "fog" \| "ceiling" \| "margin" \| "halo"` | `"side"` | Dónde vive el humo. `full` es la portada; `side`, `column`, `floor`, `corner` y `veil` son cabeceras; `fog`, `ceiling`, `margin` y `halo` son fondos de pantalla. |
| `veil` | `"strong" \| "soft" \| "none"` | `"none"` | Un velo del fondo en el centro, para un título encima del humo a pantalla completa. |
| `fade` | `"edges" \| "bottom" \| "none"` | `"edges"` | Cómo termina el humo. `edges` lo deshace en jirones antes del borde y lo mezcla con lo que haya detrás; `bottom` es la caída suave de un hero a todo el ancho; `none` llena el contenedor, solo para el fondo de una pantalla entera. |
| `maxDpr` | `number` | `1.25` | Tope de densidad de píxeles del lienzo. Un fondo detrás de toda la app va a `0.5`: casi todo está tapado y cuesta una fracción. |
| `fps` | `number` | `30` | Cuadros por segundo. El humo se mueve despacio: el fondo de la app va a 24. |
| `className` | `string` |  | Normalmente `-z-10`, dentro de un contenedor `relative isolate`. |

## Cuándo usarlo

- Una portada pide el ambiente de la toalla caliente, con humo de la marca.

Es otra pieza si:

- Basta con una luz quieta → `halo`
- Basta con textura → `grain`

## Guías

- Sí: Una sola vez por pantalla: en la cabecera o como fondo, no las dos.
- Sí: En pantallas de trabajo usa las formas discretas (`halo`, `ceiling`, `margin`); `full` es solo para la portada.
- Sí: La app usa `hair` en todas las pantallas (lo fija `AppLayout`): un rayo de luz que sigue al cursor y, al moverlo, suelta cabello corto como en el acceso. El vapor (`halo`, `ceiling`) y los fondos de módulo (`silk`, `aurora`, `showcase`, `brushed`, `threads`, `neon`, `edge`, `moire`, `grid`) quedan guardados aquí para volver a usarlos; si se usan, que sean premium y sutiles, nunca puntos ni piezas grandes.
- Sí: Con vapor detrás, deja que las piezas usen sus fondos de siempre (`bg-card`, `bg-surface`, `bg-popover`, `bg-muted`): el vidrio se aplica solo. No pintes fondos sólidos a mano encima.
- Sí: Deja el título en la zona limpia: `side` ya deja libre la izquierda.
- Sí: Pon el humo sobre la página, en un contenedor sin borde ni fondo. Se dispersa hacia las esquinas y se mezcla con lo que haya detrás.
- No: No le pongas marco ni lo recortes con `overflow-hidden`: el humo se leería como un recuadro.
- No: No lo metas dentro de tarjetas ni detrás de tablas: compite con los datos.
- No: No añadas `backdrop-filter` a una tarjeta: se vuelve la raíz del desenfoque y lo pegajoso de dentro se ve más oscuro.
- No: No pongas texto largo encima del humo sin velo: el contraste cambia mientras se mueve.
- No: No lo pintes a resolución completa ni a 60 cuadros detrás de una pantalla de trabajo: a pantalla completa ocupaba la app el ~75 % del tiempo. Baja `maxDpr` y `fps`.

Relacionados: halo, grain, barber-pole

## Ejemplos

### Fondos de pantalla guardados

Todos los fondos de página que se probaron, con su nombre: el vapor discreto y los fondos de módulo. Toca uno para verlo grande y mueve el cursor encima.

```tsx
<AdminShell config={{ backdrop: "margin" }}>…</AdminShell>
```

### Cabecera con bruma lateral

El humo sube por la derecha, detrás de la pieza, y se deshace antes del borde. No se ve la caja y el título queda en la zona limpia.

```tsx
<section className="relative isolate">
  <Vapor shape="side" className="-z-10" />
  …
</section>
```

### Fondo de una pantalla

En la app lo pone el marco: `backdrop` en la configuración del AdminShell (el halo por defecto; el calendario lleva `ceiling`). Vive detrás del menú, la cabecera y el contenido, y con él todas las superficies son de vidrio: solo la de fuera pone color, lo que flota y lo pegajoso desenfocan, y el texto tenue se refuerza para pasar AA (reglas en `src/styles/atmosphere.css`).

```tsx
<AdminShell config={{ backdrop: "halo" }}>…</AdminShell>
```
