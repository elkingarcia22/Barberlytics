# ImageCropper en móvil

## Pieza web actual

`src/components/upload/ImageCropper.tsx`, sobre `react-easy-crop`. Lienzo cuadrado a lo ancho con
fondo de damero de 16 px y `rounded-xl`. Debajo: zoom con dos botones de icono y `Slider`, giro de 90° y
fino de ±45°, «Encajar entera» y «Restablecer». Lo envuelve `ImageCropDialog`, con vistas de 96, 48 y
32 px al lado. Tres usos: logo, foto de catálogo y foto de perfil.

No hay versión nativa: la decisión es usar la del sistema (ola I).

## Cómo lo resuelven otros

### Expo · ImagePicker
<https://docs.expo.dev/versions/latest/sdk/imagepicker/>
- `allowsEditing` muestra la edición del sistema al elegir.
- En iOS solo recorta, y siempre en cuadrado. En Android recorta, gira, admite `aspect` y óvalo.

### Android · Photo picker
<https://developer.android.com/training/data-storage/shared/photo-picker>
- El selector es del sistema; el recorte viene después, del que lo pide.

### Apple HIG · Images
<https://developer.apple.com/design/human-interface-guidelines/images>
- Las imágenes se ven a la escala de la pantalla; hay que darlas con la resolución que pide.

### Expo · ImageManipulator
<https://docs.expo.dev/versions/latest/sdk/imagemanipulator/>
- Recorta, gira y comprime en el teléfono; reemplaza a `cropImage`.

## Decisión para Vaho

La matriz acierta: nativa para lo cuadrado. El logo se queda en la web.

- **Medidas.** Las del recorte del sistema, a pantalla completa.
- **Al tocar.** Arrastrar mueve y pellizcar acerca, con los gestos del sistema.
- **Estados.** Recortando, cancelado (no es error) y demasiado grande (se reduce sola).
- **Disposición.** Pantalla completa del sistema, encima de todo.
- **Lector.** El del recorte del sistema.
- **Solo en la app.** El óvalo de Android para la foto de perfil.
- **Solo en la web.** Proporción libre, «Encajar entera» con transparencia, giro fino y vistas de tamaños.

## Diferencias con la matriz

Ninguna. En la web, `ImageCropDialog` ya apila las vistas debajo del lienzo por debajo de 768 px (`md:grid-cols`).

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- **23 dic 2026: ya hay pieza propia**, `ImageCropper` en `~/vaho/upload`. Se arrastra y se pellizca, gira de 90
  en 90 y admite cualquier proporción (el logo y la portada también). `cropImage(uri, value)` da el archivo.
- Para una foto suelta sigue `crop` en `FileUpload` o en `pickImages` (`square` o `circle`): abre el del sistema.
- Con varias fotos a la vez no se recorta: el sistema no lo permite.

## Dudas abiertas

- El diálogo mide `max-h-[92dvh]`, no pantalla completa: ¿pasa a hoja completa bajo 1024 px?
- ¿Hace falta editar el logo desde el teléfono? Si sí, recorte propio con Gesture Handler.
