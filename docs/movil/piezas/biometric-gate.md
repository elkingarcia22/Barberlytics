# BiometricGate en móvil

Sale de la investigación de la ola I (`docs/movil/olas/ola-i.md`).

## Pieza web actual

No hay pieza web. Se entra con el celular y el código por SMS.

## Cómo lo resuelven otros

### Android
<https://developer.android.com/identity/sign-in/biometric-auth>
- Usar el diálogo de biometría del sistema, nunca una pantalla propia.

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/privacy>
- Nombrar el método exacto del aparato y dar siempre otra forma de entrar.

### Expo
<https://docs.expo.dev/versions/v58.0.0/sdk/local-authentication/>
- `expo-local-authentication` abre Face ID o huella; Face ID no corre en Expo Go.

## Decisión para Vaho

- **Medidas.** Web: La pantalla de entrar pide el celular y seis dígitos. App: Icono de 64, una frase y dos botones de 52 pt abajo, al alcance del pulgar.
- **Al tocar.** Web: Se escribe el código en `InputOtp`. App: «Entrar con Face ID» abre el diálogo del sistema. «Usar código» es la otra salida.
- **Estados.** Web: Con sesión o sin sesión. App: Abierta, cerrada, no te reconocimos y sin cara ni huella guardadas. Cancelar no es un error.
- **Disposición.** Web: Una página aparte, antes de la plataforma. App: Tapa la app entera. Mientras está cerrada no se pinta nada de dentro.
- **Lector.** Web: El campo del código tiene su nombre y anuncia el error. App: El fallo se anuncia. El botón dice el método del teléfono: Face ID, Touch ID o huella.
- **Solo en la app.** Web: La sesión dura lo que diga el servidor. App: `lockAfter`, 15 minutos fuera, y `sharedDevice`, que la apaga en el teléfono de la sucursal.
- **Solo en la web.** Web: Llaves de acceso con WebAuthn, para otra fase. App: No existen en la app: usa la biometría del sistema.

## Al construirla (22 dic 2026)

- `onUseCode` recibe la función que abre: quien la monta pone la pantalla del código.
- Si el almacén seguro no contesta, se cierra. Nunca se abre por un fallo.
- No está montada en la app: falta el inicio de sesión.

## Dudas abiertas

- ¿Cómo sabe la app que el teléfono es de la sucursal y no de una persona? Hoy se le dice con `sharedDevice`.
