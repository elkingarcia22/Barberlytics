# Textarea en móvil

## Pieza web actual

`src/components/ui/textarea.tsx`: un `textarea` de 120 px de alto como mínimo, relleno de 14 × 12,
radio `md` y letra de 16 (13 desde 1024 px, para que Safari no haga zoom al enfocar). Foco con borde
primario y anillo al 30 %; error con `aria-invalid`. No crece solo ni cuenta caracteres. Se usa en unos
cuarenta archivos (notas del cliente, de la cita, ausencias, productos).

En la app existe: `apps/mobile/src/vaho/forms/Textarea.tsx`, que crece con el texto.

## Cómo lo resuelven otros

### Apple HIG · Text views
<https://developer.apple.com/design/human-interface-guidelines/text-views>
- Cualquier alto; desplaza cuando el texto no cabe. Respeta el tamaño de letra del sistema y el teclado adecuado.

### Material 3 · Text field (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/TextField.md>
- El mismo campo en varias líneas, con contador (`counterEnabled`, `counterMaxLength`) y texto de ayuda o error.

### Ant Design Mobile · TextArea
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/text-area/index.en.md>
- `autoSize` con `minRows` y `maxRows`, `showCount` y dos filas por defecto.

### Polaris · Text field
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/text-field.mdx>
- `multiline` y crecimiento automático para textos largos; `inputMode` para el teclado del móvil.

## Decisión para Vaho

La matriz acierta: igual. El mismo campo; en la app crece con el texto.

- **Medidas.** Web: 120 de alto mínimo, letra de 16 en el teléfono y radio `md`. App: de 3 a 8 líneas de
  22 pt, letra de 17 y radio `xl`.
- **Al tocar.** Web: clic o tabulador; Intro baja de línea. App: tocar abre el teclado e Intro baja de
  línea, por eso no entra en «Siguiente».
- **Estados.** Web: reposo, foco, error y desactivado. App: los mismos más solo lectura y el contador
  cuando faltan 20 caracteres.
- **Disposición.** Web: a lo ancho dentro de un `Field`. App: a lo ancho, y el pie con la acción sube
  sobre el teclado.
- **Lector.** Web: el `Label` del `Field` lo nombra. App: el nombre y la pista salen del `Field`; el
  contador se anuncia una vez.
- **Solo en la app.** `minRows`, `maxRows` y el contador que aparece al final.
- **Solo en la web.** El tirador de esquina del navegador y el alto fijo con `className`.

## Diferencias con la matriz

Ninguna. Propongo llevar el crecimiento a la web chica (`field-sizing: content` donde exista), para que
una nota larga no quede en una caja de 120 con su propio scroll.

## Dudas abiertas

- El tirador de esquina lo pongo por lo que hace el navegador: no está en el código.
- ¿El contador sale también en la web, como en Material y Ant Design Mobile?
