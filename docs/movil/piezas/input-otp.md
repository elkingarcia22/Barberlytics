# InputOtp en móvil

## Pieza web actual

`src/components/forms/InputOtp.tsx`. Seis `input` reales de 40 × 44 px, letra de 16, `rounded-md`,
separados 8, con `autocomplete="one-time-code"` e `inputMode="numeric"`. Pegar el código entero lo reparte
desde la primera celda. `groups` pinta un separador de 8 px. No tiene estado de error.

Nativa: `apps/mobile/src/vaho/forms/InputOtp.tsx` (beta). Un solo `TextInput` invisible encima de celdas
de 44 × 56 pt con letra de 22. `one-time-code` en iOS y `sms-otp` en Android. `errorKey` hace temblar,
vibrar, vaciar y anunciar «Código incorrecto».

## Cómo lo resuelven otros

### Apple · Password AutoFill
<https://developer.apple.com/documentation/security/enabling-password-autofill-on-a-text-input-view>
- Con un campo propio para el código, iOS no puede mostrar el autorrelleno. Hace falta un campo de texto
  real con tipo `oneTimeCode`.

### Android · SMS Retriever
<https://developer.android.com/identity/sms-retriever>
- La app escucha el SMS con el código y lo envía al servidor sin que se teclee.

### web.dev · SMS OTP form
<https://web.dev/articles/sms-otp-form>
- Un solo `input` con `type="text"`, `inputmode="numeric"` y `autocomplete="one-time-code"`. WebOTP con
  `@dominio #código` al final del SMS.

### Ant Design Mobile · PasscodeInput
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/passcode-input/index.en.md>
- Celdas de 40 px, hueco de 6 y estilo de error. Avisa que el autorrelleno de iOS a veces no dispara
  el cambio de estado.

## Decisión para Vaho

La matriz acierta en «igual» para la API, con un cambio por dentro ya hecho: un solo campo.

- **Medidas.** Celdas de 44 × 56 pt (se encogen a 40 en un teléfono de 320, donde la primera quedaba cortada), letra de 22, `rounded-xl`, dos grupos de tres.
- **Al tocar.** Cualquier celda enfoca el campo; el código del SMS entra de un toque sobre el teclado.
- **Estados.** Vacío, escribiendo, completo (envía), incorrecto (tiembla y vibra) y desactivado.
- **Disposición.** Centrado, con el teclado numérico abierto desde el principio.
- **Lector.** Un campo: «Código de verificación, 6 dígitos, 4 escritos».
- **Solo en la app.** `errorKey`, `sms-otp` y `autoFocus` por defecto.
- **Solo en la web.** Recorrer celdas con flechas y `Delete`.

## Diferencias con la matriz

Ninguna en clase. Propongo además que la web pase a un solo `input` con celdas pintadas, como la app:
web.dev lo recomienda y el lector oiría un campo en lugar de seis.

## Fallos de la web vistos

- Lector: seis campos que dicen «Carácter 1 de 6»; no se oye cuántos van escritos.
- Sin estado de error ni anuncio cuando el código falla.

## Dudas abiertas

- ¿El SMS puede acabar en `@dash.barberlytics.com #123456` para WebOTP? Lo heredo de la ola C.
- El temblor y su duración (4 × 50 ms) no los comparé con apps reales.
