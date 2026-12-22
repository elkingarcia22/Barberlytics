# Input en móvil

## Pieza web actual

`src/components/ui/input.tsx`. Campo de 40 px, `rounded-md`, 14 px de relleno lateral. Letra de 13 desde
1024 px y de 16 por debajo, para que Safari del iPhone no haga zoom. Foco con anillo `primary/30`,
inválido con borde rojo, desactivado al 50 %. 150 usos.

Nativa: `apps/mobile/src/vaho/forms/Input.tsx`. 44 pt (48 dp), letra de 17, `rounded-xl`, borde de 2 al
enfocar, `inputMode`, `clearable`, `secure`, `leading` y orden de foco con `FormFocusScope`.

## Cómo lo resuelven otros

### Apple HIG · Text fields
<https://developer.apple.com/design/human-interface-guidelines/text-fields>
- Teclado según el dato. Botón de borrar al final. Campo seguro para contraseñas. Etiqueta aparte,
  porque el marcador desaparece al escribir.

### Material 3 · Text fields (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/TextField.md>
- Borde de 1 dp que pasa a 2 al enfocar. Iconos de inicio y final de 48 dp. Prefijo y sufijo. El error
  se anuncia como región viva educada.

### Ant Design Mobile · Input
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/input/index.en.md>
- Letra de 17 px. `clearable` solo mientras tiene foco. Admite `enterKeyHint` e `inputMode`.

### Polaris · Text field
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/text-field.mdx>
- Prefijo, sufijo y botón de borrar dentro del mismo campo.

## Decisión para Vaho

La matriz acierta y la pieza nativa ya está bien: coincide con Apple, Material y Ant en alto, letra,
borrar y seguro.

- **Medidas.** Web: 40 px, letra 16/13. App: 44 pt / 48 dp, letra 17, borde 1 → 2 al enfocar.
- **Al tocar.** Web: clic o Tab. App: toque y teclado según `inputMode`; retorno «Siguiente».
- **Estados.** Web: reposo, foco, inválido, desactivado. App: suma solo lectura con fondo `muted`.
- **Disposición.** Web: una o dos columnas. App: una columna, etiqueta encima.
- **Lector.** Web: `label` con `htmlFor`. App: nombre y pista desde `Field`, `aria-invalid`, `aria-required`.
- **Solo en la app.** `clearable`, `secure`, `leading`, orden de foco.
- **Solo en la web.** `type`, incluido `file`.

## Diferencias con la matriz

Ninguna.

## Fallos de la web vistos

- Solo lectura (`readOnly`) se ve igual que editable: no tiene estilo propio.

## Dudas abiertas

- Prefijo y sufijo de texto (moneda, «min») están en la ola C para `Input`, pero la nativa solo tiene
  `leading` con icono. Falta decidir si van como prop o con `input-group`.
