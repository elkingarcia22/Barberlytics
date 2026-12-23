# TableShell en móvil

## Pieza web actual

`src/components/data-display/TableShell.tsx`. El marco de una lista: una `Card` con cabecera (título h2
de 16 seminegrita, descripción de 14 en una línea, acciones que bajan de línea), la tabla a sangre con
scroll lateral y un pie con su línea. Cargando, pinta seis filas de skeleton; vacío, un `EmptyState`.
`surface="header"` descarga el cuerpo. 5 usos en el producto.

La versión nativa existe: `ListSection` en `apps/mobile/src/vaho/lists/ListItem.tsx`.

## Cómo lo resuelven otros

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- El estilo agrupado de iOS separa grupos con cabeceras, pies y aire.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- Filas con 16 dp a los lados; secciones con divisor.

### Ant Design Mobile · List
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/list/index.en.md>
- `header` de 15 px, cuerpo de 17 px y modo `card` con bordes redondeados.

## Decisión para Vaho

Sección de lista agrupada, como Ajustes. Dentro van `ListItem`, no filas de tabla.

- **Medidas.** Título `eyebrow` alineado con el texto de las filas (`px-card`), bloque con `rounded-2xl` y borde, filas de 56 pt
  (44 en `sm`). El pie es texto de 15 apagado.
- **Al tocar.** La sección no se toca. Una fila hace `push` a su ficha; no hay scroll lateral.
- **Estados.** Cargando con filas de skeleton, vacío y con filas.
- **Disposición.** En columna, a lo ancho. Una acción del título, como «Ver todo», va a la derecha.
- **Lector.** El título es cabecera (`role="header"`); cada fila se lee con título, detalle y dato.
- **Solo en la app.** La última fila sin separador, como en Ajustes.
- **La web bajo 1024 px.** Con `surface="header"` el marco se descarga: título, controles y el bloque de filas,
  sin otra tarjeta alrededor.
- **Solo en la web.** `stickyHeader`, `surface` y la tabla con columnas.

## Diferencias con la matriz

Ninguna. Un ajuste: `ListSection` aún no tiene `loading` ni `empty`, que la ola D sí pide.

## Dudas abiertas

- ¿Qué tablas de las cinco llegan al teléfono? El tablero de barberos quizá se quede en la web.
