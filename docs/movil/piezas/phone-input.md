# PhoneInput en móvil

## Pieza web actual

`src/components/forms/PhoneInput.tsx`. A la izquierda, el `Select` del sistema de 112 × 40 px con bandera y
prefijo; la lista es un popover de hasta 288 px. A la derecha, un `input` `tel` de 40 con letra de 16
(14 desde `lg`) que agrupa al escribir («300 123 4567»). Sale en E.164. `autoComplete` por defecto es
`tel-national`.

Nativa: `apps/mobile/src/vaho/forms/PhoneInput.tsx` (beta). Botón de país de 44 pt que dice «País:
Colombia, +57. Cambiar» y empuja la pantalla de selección con buscador. Número de 44 con teclado de
teléfono. Pegar un número con prefijo cambia el país. `autoComplete` es «off» salvo que se pida «tel».

## Cómo lo resuelven otros

### Apple HIG · Pickers
<https://developer.apple.com/design/human-interface-guidelines/pickers>
- Valores previsibles y ordenados, como una lista alfabética de países.

### Apple HIG · Text fields
<https://developer.apple.com/design/human-interface-guidelines/text-fields>
- Mostrar el teclado que corresponde al contenido.

### Android · Input method type
<https://developer.android.com/develop/ui/views/touch-and-input/keyboard-input/style>
- `inputType="phone"` abre el teclado de teléfono.

### Polaris · Text field
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/text-field.mdx>
- Todo campo `tel` lleva un `autocomplete` explícito: autorrelleno del navegador y valores anteriores.

## Decisión para Vaho

La matriz acierta: teclado de teléfono, autocompletar a pedido y país en pantalla de selección.

- **Medidas.** País y número de 44 pt, letra de 17.
- **Al tocar.** El país empuja la pantalla con buscador; elegir vibra. Pegar con prefijo cambia el país.
- **Estados.** Vacío, agrupado, país cambiado, pegado, error y desactivado.
- **Disposición.** Una fila: país y número.
- **Lector.** «País: Colombia, +57. Cambiar»; el número por grupos.
- **Solo en la app.** Reconocer el país al pegar.
- **Solo en la web.** El autorrelleno encendido por defecto y saltar por nombre de país.

## Diferencias con la matriz

Ninguna en clase. El valor por defecto de `autoComplete` no coincide: la web lo enciende y la app lo
apaga. La ola C decidió «off» en la plataforma; la web debería seguirlo y encenderlo en reserva y login.

## Fallos de la web vistos

- El botón de país mide 40 px; con dedo depende del `::after` del `SelectTrigger`, que no comprobé.
- Pantalla chica: la lista de países sigue siendo el popover de Radix y no una hoja con buscador.

## Dudas abiertas

- ¿País por defecto de la sucursal en la plataforma y del teléfono en la reserva? Lo heredo de la ola C.
