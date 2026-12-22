# SearchField en móvil

## Pieza web actual

`src/components/search/SearchField.tsx`. Lupa, campo `type="search"` y ✕ para borrar. `sm` mide 32 px
(letra de 12, sube a 16 bajo 1024 px) y `md` 40. El ✕ mide 24 px. Esc borra antes de cerrar lo que lo
contiene; `onClear` lo vuelve botón de cerrar.

En la app ya existe: `useScreenSearch` (la barra del sistema en la cabecera) y `SearchField` para hojas.

## Cómo lo resuelven otros

### Apple HIG · Search fields
<https://developer.apple.com/design/human-interface-guidelines/search-fields>
- Buscar al escribir, texto de ejemplo con lo que se busca, campo en línea si filtra una sola vista.

### Material 3 · Search
<https://github.com/material-components/material-components-android/blob/master/docs/components/Search.md>
- `SearchBar` arriba de la pantalla y `SearchView` a pantalla completa al tocarla.

### Ant Design Mobile · SearchBar
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/search-bar/index.en.md>
- «Cancelar», `clearOnCancel` y la tecla «Buscar» con `enterkeyhint`.

## Decisión para Vaho

Confirmo la matriz: nativa del sistema en la cabecera y campo propio dentro de una hoja.

- **Medidas.** Campo de 44 pt (48 dp en Android), letra de 17, «Cancelar» de 44.
- **Al tocar.** Teclado con «Buscar»; ✕ vacía; «Cancelar» vacía y cierra el teclado.
- **Estados.** Vacío, enfocado con «Cancelar», con texto y teclado abierto.
- **Disposición.** Cabecera con `useScreenSearch`, o arriba de la lista en una hoja.
- **Lector.** El `placeholder` es el nombre; el número de resultados se anuncia.
- **Solo en la app.** Barra del sistema, «Cancelar» y `onSubmit`.
- **Solo en la web.** `size`, Esc y `onClear`.

## Fallos de la web que vi

- El ✕ mide 24 px y no crece con el dedo: es un `button` sin `data-slot`, así que el `::after` de 44 no
  le llega.
- No pone `enterkeyhint="search"`: el teclado del teléfono muestra «Intro» en vez de «Buscar».
- No tiene el «Cancelar» que pide `WEB_COMPACTA`.

## Diferencias con la matriz

Ninguna.

## Dudas abiertas

- ¿Búsqueda abajo en iOS 26, como pide la HIG si hay sitio? Sigue abierta en la ola D.
