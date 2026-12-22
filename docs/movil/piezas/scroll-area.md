# ScrollArea en móvil

## Pieza web actual

`src/components/ui/scroll-area.tsx`, sobre Radix. Envuelve un bloque con su propia barra de 10 px
(`w-2.5`), pulgar redondo del color del borde y anillo de foco de 3 px. Fuera de la doc no se usa: solo
se exporta en `src/index.ts`.

No hay versión nativa ni la habrá: la matriz la deja solo en la web.

## Cómo lo resuelven otros

### Apple HIG · Scroll views
<https://developer.apple.com/design/human-interface-guidelines/scroll-views>
- El desplazamiento no tiene forma propia: el indicador aparece al moverse y se va.
- No pongas un scroll dentro de otro en el mismo sentido. Horizontal dentro de vertical sí vale.
- Deja ver contenido cortado en el borde para que se note que hay más.

### Android · Scroll (Compose)
<https://developer.android.com/develop/ui/compose/touch-input/pointer-input/scroll>
- `verticalScroll` y `horizontalScroll` para un bloque; para listas, `LazyColumn`, que solo pinta lo visible.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- Las listas largas desplazan la pantalla entera, no una caja dentro de ella.

## Decisión para Vaho

La matriz acierta: solo web. En el teléfono, una barra propia estorba al dedo y al gesto elástico.

- **Medidas.** Web: barra de 10 px y pulgar redondo. App: el indicador fino del sistema, sin medida propia.
- **Al tocar.** Web: rueda, arrastrar la barra o las flechas con foco. App: deslizar con inercia y rebote.
- **Estados.** Web: con barra, sin barra y con foco. App: el indicador solo se ve mientras te mueves.
- **Disposición.** Web: una caja con alto fijo dentro de la página. App: la pantalla entera desplaza;
  un carrusel horizontal puede ir dentro.
- **Lector.** Web: la zona recibe foco y se mueve con flechas. App: tres dedos en VoiceOver o dos en TalkBack.
- **Solo en la app.** `ScrollView` y `FlatList` del sistema, con el área segura y el teclado resueltos.
- **Solo en la web.** La barra con el color del tema, que el navegador no deja pintar igual.

## Diferencias con la matriz

Ninguna. En la web chica, el scroll del navegador, como dice `WEB_COMPACTA`.

## Dudas abiertas

- Sin usos en el producto: ¿la retiramos también de la web?
- Los gestos del lector (tres dedos en VoiceOver, dos en TalkBack) los pongo de memoria: no los vi en
  las páginas abiertas.
