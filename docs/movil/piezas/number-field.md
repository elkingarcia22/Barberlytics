# NumberField en móvil

## Pieza web actual

`src/components/forms/NumberField.tsx`. `input` de texto con `inputMode="decimal"` y `role="spinbutton"`.
Campo de 40 px (32 en `sm`) con letra de 14. `stepper` `inline` pone − y + de 32 px dentro (24 en `sm`);
`sides` los pone a los lados en cuadros de 40. Flechas, RePág y AvPág cambian el valor.

Nativa: `apps/mobile/src/vaho/forms/NumberField.tsx` (beta). Campo de 44 pt con letra de 17 y − y + de
44 pt (48 dp en Android) a los lados. Mantener repite desde los 400 ms y acelera hasta un paso cada 40. Vibra «selección» en cada paso
y «aviso» en el límite. Para el lector es `adjustable`.

## Cómo lo resuelven otros

### Apple HIG · Steppers
<https://developer.apple.com/design/human-interface-guidelines/steppers>
- El stepper va junto al campo que muestra el valor. Con saltos grandes, que se pueda escribir.

### Android · Input method type
<https://developer.android.com/develop/ui/views/touch-and-input/keyboard-input/style>
- `inputType` numérico o decimal abre el teclado de números.

### Material 3 · Text fields (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/TextField.md>
- Prefijo y sufijo dentro del campo, con su propio color y letra.

### Ant Design Mobile · Stepper
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/stepper/index.en.md>
- 28 px de alto, botones cuadrados y entrada de 44 de ancho. Para Vaho se queda chico: no llega a 44.

## Decisión para Vaho

La matriz acierta: teclado numérico y − y + grandes.

- **Medidas.** Campo y botones de 44 pt (48 dp), letra de 17.
- **Al tocar.** Escribir, o − y +; mantener repite. Cada paso vibra.
- **Estados.** Vacío, con valor, en el límite (botón apagado y vibración), error, desactivado.
- **Disposición.** − a la izquierda, + a la derecha; el sufijo dentro.
- **Lector.** `adjustable` con «Sumar 5 minutos» y «Restar 5 minutos» en los botones.
- **Solo en la app.** Repetir al mantener y la vibración.
- **Solo en la web.** `size="sm"`, `inline` y las teclas de página.

## Diferencias con la matriz

Ninguna. La web chica también debería usar `sides` con botones de 44, como dice la ola C; hoy el valor por
defecto sigue siendo `inline`.

## Fallos de la web vistos

- Área táctil: los botones `inline` miden 32 px (24 en `sm`) y no crecen con dedo.
- Zoom en iOS: el `input` usa `text-sm` (14 px) también bajo 1024, y Safari acerca al enfocar.

## Dudas abiertas

- `REPEAT_EVERY_MS` (90) está declarado en la nativa pero no se usa; el ritmo sale de multiplicar por 0,85.
- ¿El dinero se escribe como cajero (1 → 0,01)? Sigue abierto desde la ola C.
