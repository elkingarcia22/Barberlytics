# CommentLayer

Capa envolvente que superpone los marcadores (pines) interactivos sobre la interfaz. Al activar el modo comentar (vía atajo C o botón), intercepta los clics para posicionar un borrador de comentario en coordenadas porcentuales.

Familia: Comentarios · Doc: `/docs#/components/comment-layer` · Fuente: `src/components/comments/CommentLayer.tsx`

```ts
import { CommentLayer } from "@/components/comments"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `hideHint` | `boolean` | `false` | Oculta el pill flotante inferior 'Haz clic donde quieras comentar' en modo comentar. |
| `locate` | `(point: { x: number; y: number }) => CommentLocation \| undefined` |  | Describe dónde cayó el clic (ruta, módulo, sección y elemento) a partir de sus coordenadas en la ventana; queda en el hilo (`thread.location`) y el panel lo muestra. En la app se usa `locateCommentPoint` de `@/lib/comments/locate`, que salta la capa de clics (`data-comment-overlay`) para leer lo que hay debajo. |
| `className` | `string` |  | Clases para el contenedor relativo envolvente. |

## Cuándo usarlo

- El equipo comenta puntos concretos de una pantalla con marcadores encima.

Es otra pieza si:

- Se leen y se contestan los comentarios en una lista → `comments-panel`
- Es una opinión para quienes hacen el producto → `feedback-dialog`

## Guías

- Sí: Envuelve el contenedor principal de la vista o marco de trabajo que se desea revisar.
- Sí: Da al contenedor un tamaño definido: los porcentajes se calculan sobre él.
- No: No bloquees eventos de puntero esenciales si la persona está en modo navegar ('browse').

Relacionados: comments-panel, comments-toggle

## Ejemplos

### Superficie comentable

Los pines se sitúan con precisión de porcentaje y admiten hover, clic y selección.

```tsx
<CommentLayer>
  <div className="p-8">
    <h1>Título</h1>
    <p>Texto</p>
  </div>
</CommentLayer>
```
