# SelectionScreen en móvil

## Pieza web actual

No hay pieza web. `SingleSelect`, `MultiSelect` y `SearchableSelect` abren un popover pegado al campo,
con filas `SelectItem` de unos 36 px (`py-2`, letra de 14) y la marca a la derecha. El buscador lo decide
cada pieza.

En la app existe: `apps/mobile/src/vaho/selection/SelectionScreen.tsx`. Es una ruta de la pila
(`/seleccion/[id]`, o `/seleccion-hoja/[id]` dentro de una hoja) que abren `Select` y `MultiSelect` con
`openSelection`. Filas de 48 pt como mínimo, letra de 17 y detalle de 15. Buscador con más de 10
opciones (`SEARCH_FROM_OPTIONS`). En la simple, tocar elige y vuelve; en la múltiple, cada toque guarda y
«Listo (N)» en la cabecera solo vuelve.

## Cómo lo resuelven otros

### Apple HIG · Pickers
<https://developer.apple.com/design/human-interface-guidelines/pickers>
- Lista corta: botón desplegable. Lista muy larga: lista o tabla, que crecen y pueden llevar índice.
- Valores en orden previsible, como países por orden alfabético.

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- Ajustes de iOS usa una jerarquía de listas para elegir opciones: es el patrón de esta pantalla.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- La fila lleva la casilla `Widget.Material3.Checkbox.ListItem` al final y estados de marcado y pulsado.
- Las listas por secciones cambian la forma de la primera y la última fila de cada grupo.

### Ant Design Mobile · CheckList
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/check-list/index.en.md>
- Lista que se marca, sobre `List`. `multiple` decide si es una o varias; la marca va a la derecha.

## Decisión para Vaho

La matriz y la ola C aciertan: pantalla propia en la app y lista en hoja en la web chica.

- **Medidas.** Web: no hay pieza; el popover trae filas de 36 px y letra de 14. App: filas de 48 pt,
  letra de 17, buscador de 44 y «Listo» como botón `sm` de 36.
- **Al tocar.** Web: clic o flechas e Intro en el popover. App: tocar marca con vibración de selección;
  en la simple vuelve sola.
- **Estados.** Web: abierto, cerrado y sin resultados. App: con y sin buscador, sin coincidencias y
  opción apagada; no hay «abierto».
- **Disposición.** Web: lista flotante bajo el campo. App: las opciones en un bloque a 16 del borde, en una
  pantalla de la pila o en una hoja grande si ya estás en una hoja.
- **Lector.** Web: `listbox` con `option` de Radix. App: cada fila es `radio` o `checkbox` con su estado;
  «Listo» dice cuántas van.
- **Solo en la app.** Guardar en cada toque, de modo que el gesto de atrás también guarda.
- **Solo en la web.** Crear una opción nueva desde el buscador (`onCreate`).

## Diferencias con la matriz

Ninguna en clase ni ola. `WEB_COMPACTA` pide «hoja grande con la misma lista»: no está construida, los
selectores siguen en popover bajo 1024 px.

## Fallos de la web vistos

- En pantalla chica los `SelectItem` miden 36 px: por debajo de los 44 que pide Apple para el dedo.

## Dudas abiertas

- La ola C pide foco en el buscador con más de 10 opciones. El código solo lo enfoca con `searchable`.
- Falta cargando, error y sin conexión, que la ola C sí pide.
