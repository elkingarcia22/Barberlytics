# ListItem en móvil

## Pieza web actual

`src/components/data-display/ListItem.tsx`. Fila con `leading`, título de 14 (13 en `sm`),
descripción de 12, `meta` y `actions`. Relleno `py-3` (`py-2` en `sm`) y `px-4`; el alto sale del texto,
unos 56 px. En `ListItemGroup` cada fila es su tarjeta `rounded-xl` con 8 px de separación. Con `href` u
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

La nativa ya hace lo correcto. Lista continua con separador, no tarjetas: la pantalla ya es la superficie.

- **Medidas.** 56 pt como mínimo (44 en `sm`), título de 17, descripción de 15 y 16 pt a la izquierda.
- **Al tocar.** `onPress` abre y se oscurece al pulsar; `onLongPress` queda para el menú o la selección.
- **Estados.** Reposo, pulsada, elegida (`bg-primary/10`) y desactivada. No hay «encima» ni foco visible.
- **Disposición.** Filas seguidas con una línea fina; `ListSection` las agrupa en un bloque redondeado.
- **Lector.** Un solo botón con título, descripción y cifra. Con `actions`, los botones van al lado.
- **Solo en la app.** `badge`, `accessory` (flecha o visto), `onLongPress`, `disabled` y `separator`.
- **Solo en la web.** `href`, la fila como tarjeta en `ListItemGroup` y el hover.

## Diferencias con la matriz

Ninguna. La matriz dice «Igual», y es cierto en la API. La forma cambia: tarjetas en la web, lista
continua en la app.

## Dudas abiertas

- Bajo 1024 px la web sigue con tarjetas separadas. ¿Debería pasar a lista continua como la app?
