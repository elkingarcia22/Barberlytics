# SingleSelect en móvil

## Pieza web actual

`src/components/forms/SingleSelect.tsx`. Campo de 40 px como mínimo con `px-5` y letra de 14. Abre un
popover de hasta 384 px con buscador de 36 siempre visible y filas de unos 36: nombre de 13 en negrita,
detalle de 11, `meta` a la derecha y la marca en un círculo de 20. Es popover en todos los anchos.

Nativa: es `Select` (`apps/mobile/src/vaho/selection/Select.tsx`, beta). Hasta 7 opciones de texto, el
menú del sistema en iOS o la hoja de acciones en Android; desde 8, o con foto o detalle, la pantalla de
selección. Buscador solo con más de 10.

## Cómo lo resuelven otros

### Apple HIG · Pickers
<https://developer.apple.com/design/human-interface-guidelines/pickers>
- Lista corta en un botón con menú; media en un picker; muy larga en una lista.

### Apple HIG · Menus
<https://developer.apple.com/design/human-interface-guidelines/menus>
- Más de unas cinco opciones en un submenú piden otro menú; la marca dice cuál está en efecto.

### Material 3 · Menus (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Menu.md>
- Exposed dropdown: el campo abre un menú que cuelga de él.

### Ant Design Mobile · CheckList
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/check-list/index.en.md>
- Lista de filas con la marca, sin `multiple`, para elegir una.

## Decisión para Vaho

La matriz acierta: menú nativo si son pocas; si no, pantalla de selección. En la app `single-select` y
`select` son una sola pieza.

- **Medidas.** Campo de 44 pt (48 dp), letra de 17; filas de 48 como mínimo.
- **Al tocar.** Tocar abre el menú o empuja la pantalla; elegir vibra y cierra.
- **Estados.** Sin elegir, elegido, desactivado y error; buscador desde 11 opciones.
- **Disposición.** Menú o hoja de acciones hasta 7; pantalla desde 8.
- **Lector.** `combobox` con el valor, o «Sin elegir».
- **Solo en la app.** `presentation`, `inSheet` y `section`.
- **Solo en la web.** `meta` al lado del nombre.

## Diferencias con la matriz

Ninguna en clase. `meta` no existe en la app: una opción con cifra tendría que ir en `detail`, y eso la
manda a la pantalla aunque sean tres. Propongo sumar `meta` a la opción de la app para el menú.

## Fallos de la web vistos

- Pantalla chica: popover con buscador incluso con tres opciones; la ola C pide hoja de acciones.
- Zoom en iOS: el buscador fuerza `text-sm` (14 px) sobre los 16 de `Input`.
- Texto: «Seleccionar...» y «Buscar...» con tres puntos; «No se encontraron resultados.» es genérico.

## Dudas abiertas

- El umbral de 7 opciones para el menú está sin medir en un iPhone SE; lo heredo de la ola C.
