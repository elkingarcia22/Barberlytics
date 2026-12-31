# ListItem en móvil

## Pieza web actual

`src/components/data-display/ListItem.tsx`. Fila con `leading`, título de 14 (13 en `sm`),
descripción de 12, `meta` y `actions`. Relleno `py-3` (`py-2` en `sm`) y `px-4`; el alto sale del texto,
unos 56 px. En `ListItemGroup` cada fila es su tarjeta `rounded-xl` con 8 px de separación; bajo 1024 px,
un solo bloque `rounded-2xl` con una línea entre filas. Con `href` u
`onClick` la fila entera es enlace o botón, con las acciones por encima.

Nativa: `apps/mobile/src/vaho/lists/ListItem.tsx` (ola D), con `NavRow` y `ListSection`.

## Cómo lo resuelven otros

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- Texto breve por fila. La flecha solo si entra al siguiente nivel; el botón de información no navega.
- Al elegir de una lista de opciones se marca con un visto.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- Filas de una o dos líneas con `minHeight` en `minTouchTargetSize` y 16 dp de relleno lateral.

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/principles>
- Lo que forma un grupo se lee de una vez (`mergeDescendants`) y solo el contenedor se toca.

### Ant Design Mobile · List
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/list/index.en.md>
- Letra de 17, flecha que aparece sola si la fila se toca (`clickable`) y `extra` a la derecha.

## Decisión para Vaho

Desde el 29 dic 2026 hay dos formas, en la app y en la web bajo 1024 px (`docs/movil/REGLAS.md`, regla 2):

- **Registro: una tarjeta por fila.** Lo que se abre para ver o hacer algo. Arriba, imagen, nombre, detalle y cifra; al pie, el
  estado (`badge`) y un dato corto (`footer`). «⋮» va en la esquina de arriba. No lleva flecha: la tarjeta ya dice que se toca.
- **Opción: una fila del bloque.** Menús, ajustes, selectores y búsqueda, donde se compara de un vistazo.

Por qué: Material usa la tarjeta como entrada a un detalle, y la lista para lo homogéneo con pocas acciones. Fiori deja arriba lo que
identifica y baja el resto. Nielsen Norman avisa de que las tarjetas se recorren más lento: por eso son bajas y el nombre empieza
siempre en la misma línea.

- **Medidas.** 56 pt como mínimo (44 en `sm`), título de 17, descripción de 15 y 16 pt a cada lado.
- **Quién cede.** El título ocupa hasta dos líneas y solo comparte la suya con `meta`. La insignia baja a la
  línea del detalle y, si no cabe, a la siguiente. El detalle es lo único que se corta.
- **Al tocar.** `onPress` abre y se oscurece al pulsar; `onLongPress` queda para el menú o la selección.
- **Estados.** Reposo, pulsada, elegida (`bg-primary/10`) y desactivada. No hay «encima» ni foco visible.
- **Disposición (en bloque).** Filas seguidas con una línea fina que empieza donde empieza el texto. El bloque lo ponen
  `ListSection` o `DataList`; la fila no trae margen ni borde.
- **Lector.** Un solo botón con título, descripción y cifra. Con `actions`, los botones van al lado.
- **Solo en la app.** `accessory` (flecha o visto), `onLongPress`, `disabled` y `separator`.
- **Solo en la web.** `href`, la fila como tarjeta en escritorio y el hover.

## Diferencias con la matriz

Ninguna. La matriz dice «Igual», y desde el 22 dic 2026 también lo es la forma en pantalla chica.

## Dudas abiertas

Ninguna.
