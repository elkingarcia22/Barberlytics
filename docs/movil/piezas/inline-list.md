# InlineList en móvil

## Pieza web actual

`src/components/panel/InlineList.tsx`. La lista que se abre en su sitio, bajo su campo (`PanelField`):
caja `rounded-2xl` con cabecera de título y una equis de 28 px, cuerpo con scroll de 416 px como máximo y
un pie opcional. Al abrir se lleva a la vista. Sin versión nativa: en la app la sustituye
`SelectionScreen`.

## Cómo lo resuelven otros

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- Ajustes de iOS usa una jerarquía de listas para elegir opciones. La fila tocada se marca.

### Apple HIG · Pickers
<https://developer.apple.com/design/human-interface-guidelines/pickers>
- El selector va en contexto, sin cambiar de vista. Con un conjunto muy grande, mejor una lista.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- Filas de una a tres líneas, con el blanco táctil como alto mínimo.

### Ant Design Mobile · CheckList
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/check-list/index.en.md>
- Lista con marca para elegir una o varias, sobre `List`.

## Decisión para Vaho

La matriz acierta: se transforma en pantalla de selección en la pila.

- **Medidas.** App: pantalla propia con el título en la cabecera, filas de 56 pt y buscador desde 11
  opciones.
- **Al tocar.** Web: clic en la fila y la equis para cerrar. App: tocar elige y vuelve sola; en la
  múltiple, «Listo (3)» o el gesto de atrás.
- **Estados.** Los dos: vacía, con buscador y lista larga. La app suma cargando y sin coincidencias.
- **Disposición.** Web: caja bajo su campo dentro del panel o la hoja. App: `push` a pantalla entera.
- **Lector.** Web: `section` con el título y la equis «Cerrar». App: cabecera con el título y cada fila
  «seleccionado».
- **Solo en la app.** El gesto de atrás, que también guarda, y el háptico al elegir.
- **Solo en la web.** La caja en su sitio, el pie con acciones y la equis.

## Diferencias con la matriz

Ninguna. Apple pide no cambiar de vista para un selector, pero sus propios Ajustes empujan una lista. Con
foto o con más de siete opciones, la pantalla gana.

## Fallos que vi en la web

- En la hoja de abajo, la lista de 416 px con su propio scroll queda dentro del scroll de la hoja: dos
  scrolls en una pantalla de 667.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Es una función, `openInlineList`, sobre la pantalla de selección que ya existía. Se le sumaron una descripción y una última acción.

## Dudas abiertas

- El `footer` («Crear cliente nuevo») no tiene sitio claro en la app: ¿fila al final o botón en la
  cabecera?
