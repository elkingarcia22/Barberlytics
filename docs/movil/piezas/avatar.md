# Avatar en móvil

## Pieza web actual

`src/components/ui/avatar.tsx`, sobre Radix. Círculo de 24 · 32 · 40 px (`sm`, `default`, `lg`) con un
borde fino, foto o iniciales de 14 (12 en `sm`). Trae `AvatarBadge` (punto de 8 a 12 px abajo a la
derecha), `AvatarGroup` (solapados con anillo) y `AvatarGroupCount`. El nombre accesible es el `alt` de
la imagen, que es opcional.

En la app: `apps/mobile/src/vaho/data-display/Avatar.tsx`. Una sola pieza con `name` y `src`, en 28 · 40
· 56 · 80 pt. Si la foto falla, iniciales al 38 % del tamaño con tope de letra grande. Siempre
`role="img"` con el nombre. No tiene punto, grupo ni contador.

## Cómo lo resuelven otros

### Apple HIG · VoiceOver
<https://developer.apple.com/design/human-interface-guidelines/voiceover>
- Describe las imágenes con sentido y quita del lector las decorativas.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- El avatar es una parte de la fila: contenedor al inicio con su etiqueta, opcional.

### Polaris · Avatar
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/images-and-icons/avatar.mdx>
- Cinco tamaños de 20 a 40 px. `alt` con el nombre, o vacío si el nombre ya está escrito al lado.

### Ant Design Mobile · Avatar
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/avatar/index.en.md>
- 44 px por defecto, radio de 4 y `fallback` cuando no hay imagen.

## Decisión para Vaho

La matriz acierta en la clase, pero la app aún no tiene todo lo de la web.

- **Medidas.** Web: 24, 32 y 40 px, iniciales de 12 a 14. App: 28, 40, 56 y 80 pt, iniciales al 38 %.
- **Al tocar.** Web: no se toca; si abre algo, lo hace la fila o el botón que lo envuelve. App: igual de
  quieto; la fila de 56 es el blanco.
- **Estados.** Web: cargando, foto y respaldo con iniciales tras `delayMs`. App: foto o iniciales al
  fallar; no hay espera ni punto de estado.
- **Disposición.** Web: suelto o en grupo solapado con contador. App: suelto, al inicio de la fila o en la
  cabecera de una ficha.
- **Lector.** Web: el `alt` de la foto, que puede faltar. App: `role="img"` con el nombre, también en una
  fila que ya lo dice.
- **Solo en la app.** Los tamaños 56 y 80 para fichas y cabeceras de perfil.
- **Solo en la web.** `AvatarBadge`, `AvatarGroup` y `AvatarGroupCount`.

## Diferencias con la matriz

Clase y ola, ninguna. Pido a la app dos cosas para que sea «igual»: `decorative` (sin nombre al lector
cuando el nombre está al lado) y el grupo solapado, que usan la cita nueva del calendario, la agenda de la reserva y Niveles.

## Fallos de la web vistos

- `AvatarImage` no exige `alt`: una foto sin nombre queda muda para el lector.

## Dudas abiertas

- `AvatarBadge` no tiene uso en el producto. Propongo no llevarlo a la app y decir el estado como texto.
- La ola B pedía `expo-image` con caché; la app usa `Image` de React Native.
