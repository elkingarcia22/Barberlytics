# Field en móvil

## Pieza web actual

`src/components/forms/Field.tsx`. Etiqueta arriba (14 px en negrita), el control, y la ayuda o el error
debajo (13 px), con 6 px entre cada parte. El asterisco va con `aria-hidden`. Le pasa al control el `id`,
`disabled`, `aria-invalid` y `aria-describedby`. El error entra con un fundido corto. 326 usos en 100
archivos.

En la app existe: `apps/mobile/src/vaho/forms/Field.tsx`, con `FormFocusScope`, el error anunciado y
`layout="row"` de 44 pt para interruptores.

## Cómo lo resuelven otros

### Apple HIG · Text fields
<https://developer.apple.com/design/human-interface-guidelines/text-fields>
- El placeholder se va al escribir: conviene una etiqueta aparte. Validar el correo al salir del campo.

### Material 3 · Text fields (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/TextField.md>
- Texto de ayuda debajo; el error lo reemplaza y se anuncia como región viva educada por defecto.

### Polaris · Text field
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/text-field.mdx>
- Muestra la etiqueta casi siempre; ocultarla es la excepción y el lector la sigue leyendo.

### Ant Design Mobile · Form
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/form/index.en.md>
- `Form.Item` con etiqueta, ayuda y error; en el teléfono, etiqueta arriba o a la izquierda en la misma
  fila.

## Decisión para Vaho

La matriz acierta: el mismo envoltorio. No se adopta la etiqueta flotante de Material.

- **Medidas.** Web: etiqueta de 14, ayuda de 13 y 6 px entre partes. App: etiqueta de 15, ayuda de 15,
  6 pt entre partes y la fila `row` de 44 como mínimo.
- **Al tocar.** Web: clic en la etiqueta enfoca el control por `htmlFor`. App: tocar la etiqueta llama al
  foco del control; el retorno del teclado dice «Siguiente» o el del envío.
- **Estados.** Web: vacío, con ayuda, con error y desactivado. App: los mismos, más el foco al primer
  error al enviar y la etiqueta en varias líneas con letra grande.
- **Disposición.** Web: siempre apilado. App: apilado, o en fila con `layout="row"` para `Switch` y
  `Checkbox`.
- **Lector.** Web: el error va en `aria-describedby` y no se anuncia al aparecer. App: el control lleva
  nombre y pista, dice «obligatorio» con palabra y el error se anuncia una vez.
- **Solo en la app.** `layout="row"`, `FormFocusScope` y el icono junto al error.
- **Solo en la web.** `FieldLabel`, `FieldDescription` y `FieldError` sueltos, y el `id` inyectado.

## Diferencias con la matriz

Ninguna. Dos cosas que la web debe copiar de la app:
- Anunciar el error al aparecer (la ola C lo dejó como punto 3).
- La etiqueta es negrita en la web y media en la app; propongo media en las dos.

## Dudas abiertas

- ¿El error de la web lleva también el icono, como en la app?
