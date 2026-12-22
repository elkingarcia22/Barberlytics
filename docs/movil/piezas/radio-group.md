# RadioGroup en móvil

## Pieza web actual

`src/components/ui/radio-group.tsx`, sobre Radix. Rejilla con `gap-2` y círculos de 16 px (`size-4`)
con un punto de 8 dentro. Con dedo, la regla de `globals.css` para `[role="radio"]` agranda el toque a
44 px con un `::after`. El texto va aparte, en un `Label`: si no lo envuelves, tocar el texto no elige.
Un solo uso en el producto (editor de turnos).

En la app existe: `apps/mobile/src/vaho/selection/RadioGroup.tsx`. Recibe `options`, va siempre en
vertical y cada opción es una fila de 44 pt con `SelectMark` de 24 a la izquierda y letra de 17.

## Cómo lo resuelven otros

### Apple HIG · Toggles
<https://developer.apple.com/design/human-interface-guidelines/toggles>
- El radio solo existe en macOS: «de dos a cinco» opciones; con más, un menú emergente.
- En iOS no hay radio. La elección única se hace con una lista y la marca de elegido.

### Apple HIG · Pickers
<https://developer.apple.com/design/human-interface-guidelines/pickers>
- Para listas largas, un selector o una pantalla de selección, no una pila de opciones.

### Material 3 · Radio button (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/RadioButton.md>
- El alto y el ancho mínimos son `?attr/minTouchTargetSize` (48 dp). El círculo va delante del texto.

### Ant Design Mobile · Radio
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/radio/index.en.md>
- Todas las opciones a la vista, «no demasiadas». Icono de 22 px, texto de 17 y `block` para la fila entera.

### Polaris · Choice list
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/choice-list.mdx>
- Un título que diga qué eliges, error unido al grupo y contenido extra bajo la opción elegida.

## Decisión para Vaho

La matriz acierta: se transforma. Una lista corta de filas, no círculos sueltos.

- **Medidas.** Web: círculo de 16, tocable en 44 con dedo. App: fila de 44 pt (48 dp en Android), marca
  de 24 y letra de 17; la descripción en 15.
- **Al tocar.** Web: clic o flechas del teclado. App: toda la fila elige y vibra «selección»; tocar la
  ya elegida no hace nada.
- **Estados.** Web: sin elegir, elegido, foco, desactivado y error (`aria-invalid`). App: sin elegir,
  elegido, pulsado y desactivado; el error lo dice el `Field`.
- **Disposición.** Web: rejilla, también en fila. App: siempre en columna, con el texto en la fila.
- **Lector.** Web: `radiogroup` y `radio` de Radix. App: `radiogroup` con nombre y cada fila dice
  «Mañana, 2 de 4, seleccionado».
- **Solo en la app.** `description` como pista del lector, el háptico y la fila entera tocable.
- **Solo en la web.** Hijos a mano, `orientation` horizontal y el error en la pieza.

## Diferencias con la matriz

Ninguna en clase ni ola. Una con la ola C: proponía `markPosition` (marca a la derecha en iOS). La
quito. El círculo delante sirve en las dos y es lo que ya hace el código. La marca a la derecha de
iOS es otra pieza: `selectable-row`, para listas de selección en pantalla propia.

Fallo de la web: el círculo y el texto no forman una fila. Con dedo, el texto no elige si el `Label`
no está bien unido.

## Dudas abiertas

- Con más de cinco opciones, ¿la app debería saltar sola a `select`? Hoy solo lo dice el comentario.
- ¿Falta `aria-invalid` en la app, o basta con el mensaje del `Field`?
