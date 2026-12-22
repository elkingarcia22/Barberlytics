# Sortable en móvil

## Pieza web actual

`src/components/data-display/Sortable.tsx`. Filas `rounded-xl` con borde y `px-3 py-2`, y un asa de
24 px (icono de 16 con 4 de relleno). Se arrastra desde el asa, o desde la fila sin `handle`, en vertical
u horizontal. Con teclado: espacio levanta, flechas mueven, espacio suelta y `Esc` deshace. Cada cambio
se anuncia en `aria-live`.

Nativa: `apps/mobile/src/vaho/sortable/Sortable.tsx`, con Reanimated y Gesture Handler.

## Cómo lo resuelven otros

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- A la gente le gusta reordenar una lista. En iOS se entra en modo edición antes de tocar la lista así.

### Apple HIG · Drag and drop
<https://developer.apple.com/design/human-interface-guidelines/drag-and-drop>
- Feedback continuo y siempre otra forma de hacerlo sin arrastrar.

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/principles>
- Lo que se arrastra se ofrece también como acción propia (`customActions`) para TalkBack y Switch
  Access.

### Atlassian · Pragmatic drag and drop
<https://atlassian.design/components/pragmatic-drag-and-drop/design-guidelines>
- Asa a la vista cuando arrastrar es lo principal. Si la fila tiene otros controles, solo arrastra el
  asa. Mover también desde el menú.

## Decisión para Vaho

La nativa acierta y la matriz no: no se reordena con pulsación larga. Se entra con «Editar orden».

- **Medidas.** Filas de 64 pt (`itemHeight`) y asa de 56 × 64 a la derecha. Solo vertical.
- **Al tocar.** Arrastrar desde el asa. Vibra al levantar y al cruzar cada fila; la fila sube un 2 %.
- **Estados.** Quieta, editando, arrastrando y, si falla, de vuelta al orden de antes con aviso.
- **Disposición.** Lista de una columna; las asas aparecen solo en modo edición.
- **Lector.** Cada fila dice «Corte clásico, posición 2 de 8» y ofrece «Subir» y «Bajar».
- **Solo en la app.** Modo edición, vibración y vuelta atrás si `onReorder` falla.
- **Solo en la web.** Orden horizontal, filas de alto libre, arrastre sin asa y el teclado.

## Diferencias con la matriz

La matriz dice «Reordenar con pulsación larga y háptico al soltar». Hay que cambiarla a «Con "Editar
orden", asas y háptico al levantar», que es lo decidido en la ola D y lo construido. La pulsación larga
ya es del menú contextual.

## Dudas abiertas

- Para listas de más de 30 filas falta el desplazamiento automático cerca del borde.
