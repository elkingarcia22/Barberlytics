# Probar la app en un teléfono

Lo único que falta antes de dar por buenas las pantallas. Hazlo en un iPhone y en un Android.

## Ponerla en marcha

El teléfono y el computador van en la misma red wifi.

1. En una terminal, el servidor de demo: `cd apps/mobile && nvm use && npm run api`
2. En otra, la app: `cd apps/mobile && nvm use && npx expo start`
3. En el teléfono, instala **Expo Go**, de la SDK 58 (la misma de la app). En iPhone, escanea el código con la cámara; en
   Android, desde Expo Go. Si dice que la versión no es compatible, la de Android está en https://expo.dev/go.
4. Entra con el celular 3001234567 y el código 246810.

Con Expo Go se mira casi todo. **La voz, los avisos, Face ID, los widgets y los atajos del icono piden la app instalada**:
`npx expo run:ios --device` (con Xcode abierto una vez y su licencia aceptada) o `npx expo run:android` (con Android Studio).

| Rol | Celular |
|---|---|
| Dueño | 3001234567 |
| Administración | 3007654321 |
| Recepción | 3005550103 |
| Barbero por comisión | 3005550104 |
| Barbero en renta | 3005550130 |

## Primera vuelta: con Expo Go

- [ ] **Entrar.** El teclado propone el código que llega y no tapa el botón. Al cerrar y abrir, la sesión sigue.
- [ ] **Hojas.** Suben a su altura, bajan con el dedo y avisan si hay cambios sin guardar.
- [ ] **Agenda.** Mover una cita con el dedo no choca con desplazar. Pasar de barbero no mueve ninguna.
- [ ] **Clientes.** Los gestos de la fila, llamar, y el formulario con el teclado abierto.
- [ ] **Caja.** Contar billetes con el teclado numérico, vender, anotar una salida y cerrar el día.
- [ ] **Inicio y Mi pago.** La cifra de Inicio es la misma de Caja. Cada barbero ve solo lo suyo.
- [ ] **Gráficas.** El dedo recorre los puntos sin frenar el desplazamiento de la pantalla.
- [ ] **Fotos.** Pellizcar para acercar, bajar para cerrar y tomar una foto nueva.
- [ ] **Sin internet.** En modo avión sale la franja y se ve lo último cargado; cobrar y mover quedan bloqueados.
- [ ] **Letra grande y modo oscuro.** Nada se corta, tampoco en un iPhone SE.
- [ ] **Inglés.** Con el teléfono en inglés, no queda ningún texto en español salvo los nombres y servicios de la barbería.

## Segunda vuelta: con la app instalada

- [ ] **Clipper.** Pedir el micrófono, hablarle, oírlo e interrumpirlo. Que entre una llamada en medio.
- [ ] **Face ID o huella** al volver a la app, y el código si falla.
- [ ] **Avisos.** Se piden al activarlos, llegan con la app cerrada y abren su pantalla.
- [ ] **Widget, cita en curso y atajos del icono.**
- [ ] **VoiceOver y TalkBack.** Recorrer Agenda y Caja sin mirar.
- [ ] **Un Android sencillo.** La entrada con vapor, el orbe de Clipper y las listas largas no van a tirones.

Lo que falle se anota en `docs/movil/DECISIONES.md`, en la sección de su pantalla.
