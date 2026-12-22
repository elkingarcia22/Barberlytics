# MultiSelect en móvil

## Pieza web actual

`src/components/forms/MultiSelect.tsx`. Campo de 40 px como mínimo con lo elegido como chips de 28 px y
letra de 11. Abre un popover de hasta 384 px con buscador de 36 y filas de unos 36, con la marca en un
círculo de 20. `onCreate` deja crear con lo escrito. Es popover en todos los anchos.

Nativa: `apps/mobile/src/vaho/selection/MultiSelect.tsx` (beta). Campo de 44 pt con un resumen
(«Centro, Norte +1»), sin chips. Siempre la pantalla de selección con casillas y «Listo (3)»; cada toque
guarda, así el gesto de atrás también guarda.

## Cómo lo resuelven otros

### Apple HIG · Menus
<https://developer.apple.com/design/human-interface-guidelines/menus>
- La marca muestra lo que está en efecto. Un submenú de más de unas cinco opciones pide otro menú.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- `Checkbox.ListItem` al final de la fila para elegir varias.

### Polaris · Combobox
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/combobox.mdx>
- Con elección múltiple, lo elegido sube arriba de la lista.

### Ant Design Mobile · CheckList
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/check-list/index.en.md>
- Lista de filas con `multiple` y la marca a la derecha.

## Decisión para Vaho

La matriz acierta: pantalla de selección con casillas y búsqueda.

- **Medidas.** Campo de 44 pt (48 dp), letra de 17; filas de 48 como mínimo.
- **Al tocar.** El campo empuja la pantalla; cada fila marca, guarda y vibra «selección».
- **Estados.** Nada elegido, resumen, todas (`allLabel`), buscando y desactivado.
- **Disposición.** Pantalla de la pila, u hoja grande dentro de una hoja. Buscador desde 11 opciones.
- **Lector.** Campo con nombre y resumen; filas `checkbox`.
- **Solo en la app.** `summary`, `allLabel`, `inSheet`.
- **Solo en la web.** `onCreate`, chips quitables y `meta`.

## Diferencias con la matriz

Ninguna en clase. Falta portar `onCreate` (lo pide la ola C) y `meta`. Propongo, como Polaris, subir lo
elegido arriba al abrir cuando hay buscador.

## Fallos de la web vistos

- Lector: la ✕ del chip es un `div` con `role="button"` sin nombre y dentro de otro botón.
- Área táctil: esa ✕ mide 16 px.
- Pantalla chica: sigue siendo popover; la ola C pide hoja grande bajo 1024.
- Zoom en iOS: el buscador fuerza `text-sm` (14 px) sobre los 16 de `Input`, y Safari acerca al enfocar.
- Texto: «Buscar...» con tres puntos.

## Dudas abiertas

- ¿Cómo se crea una opción en la app? ¿Una fila «Crear «texto»» arriba de la lista, como la web?
