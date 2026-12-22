# ButtonGroup en móvil

## Pieza web actual

`src/components/ui/button-group.tsx`. Un `div role="group"` que pega varios `Button` (32 px por
defecto): radios internos a cero y borde solapado 1 px (`-ml-px`). `orientation` horizontal o vertical
y `ButtonGroupSeparator` para variantes sin borde. Cero usos en el producto: solo la doc.

## Cómo lo resuelven otros

### Apple HIG · Buttons
<https://developer.apple.com/design/human-interface-guidelines/buttons>
- Blanco de 44 × 44 pt y espacio alrededor. Mejor no poner botones pequeños en fila ni en columna.

### Apple HIG · Segmented controls
<https://developer.apple.com/design/human-interface-guidelines/segmented-controls>
- Un control segmentado agrupa opciones o acciones; no mezcla las dos en el mismo control.

### Material 3 · Button groups (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/ButtonGroup.md>
- Grupo estándar (12 dp entre botones) y grupo conectado. Lo que no cabe se desborda a un menú «⋯».

### Material 3 · Split button
<https://github.com/material-components/material-components-android/blob/master/docs/components/SplitButton.md>
- Acción y menú juntos, con 2 dp de separación.

## Decisión para Vaho

En la app no hay grupo pegado. Lo resuelven tres piezas que ya existen:

- **Elegir un valor** → `segmented-control`.
- **Varias acciones** → la principal a la vista y el resto en el «⋯» de `Menu` (como el desborde de
  Material).
- **Dos acciones juntas** → dos `Button` de 44 pt (48 dp) separados 8 pt.

Aspecto por aspecto: botones de 44 sueltos; cada uno con su verbo; el «⋯» dice «Más acciones»; sin
foco que subir; el grupo pegado y su separador quedan solo en la web.

## Diferencias con la matriz

- **Clase: «igual» → «web».** Tiene cero usos y Apple desaconseja botones chicos en fila. La ola B ya
  proponía dejarlo para después. `WEB_COMPACTA`: «Igual; con dedo, cada botón llega a 44».

## Fallos de la web vistos

- Con dedo y `orientation="vertical"`, cada botón de 32 recibe un `::after` de 44 que pisa 6 px del
  vecino. Visto en el código (`globals.css`), no probado en un teléfono.
- `role="group"` sin nombre: nada obliga a darle `aria-label`.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- No se construye. La matriz pasa a «solo web».

## Dudas abiertas

- Los 8 pt entre dos botones sueltos son de Vaho; no los vi en Apple (Material dice 12 dp).
