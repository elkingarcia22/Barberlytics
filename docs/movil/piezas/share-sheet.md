# ShareSheet en móvil

Sale de la investigación de la ola I (`docs/movil/olas/ola-i.md`).

## Pieza web actual

No hay pieza web. Los enlaces se comparten con un botón «Copiar».

## Cómo lo resuelven otros

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/activity-views>
- La hoja de actividad del sistema, sin hacer una propia.

### Android
<https://developer.android.com/training/sharing/send>
- La hoja de compartir del sistema, con título y vista previa.

### Expo
<https://docs.expo.dev/versions/v58.0.0/sdk/sharing/>
- `expo-sharing` comparte archivos del teléfono y dice si está disponible.

## Decisión para Vaho

- **Medidas.** Web: Un botón «Copiar» con el tamaño del resto. App: La hoja del sistema. El botón que la abre mide 44 pt.
- **Al tocar.** Web: Clic copia el enlace y sale «Copiado». App: Tocar abre la hoja y ahí se elige WhatsApp, correo o copiar.
- **Estados.** Web: Copiado o no se pudo copiar. App: Compartido, cerrado (no es error) y no se pudo compartir, con su aviso.
- **Disposición.** Web: El botón va junto al enlace. App: La hoja sube desde abajo, encima de la app.
- **Lector.** Web: El botón dice «Copiar» y el aviso se anuncia. App: El botón dice qué comparte. La hoja la lee el sistema.
- **Solo en la app.** Web: Los archivos se descargan. App: `shareFile` comparte un archivo del teléfono, como el recibo.
- **Solo en la web.** Web: «Copiar» a la vista. App: No hace falta en la app: la hoja del sistema ya trae copiar.

## Al construirla (22 dic 2026)

- Son funciones, no un componente: `share` y `shareFile`.
- En el visor de fotos, un archivo del teléfono se comparte como archivo y lo demás como enlace.
- En iPad la hoja necesita saber de qué botón sale: falta probarlo.

## Dudas abiertas

- ¿El recibo se genera en el teléfono o lo da el servidor en PDF?
