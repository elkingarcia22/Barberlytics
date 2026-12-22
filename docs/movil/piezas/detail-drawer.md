# DetailDrawer en móvil

## Pieza web actual

`src/components/blocks/DetailDrawer.tsx`. Del dato al detalle: un `DrawerShell` de 512 px (`size="lg"`)
a todo el alto, con la cifra que se tocó (`hero`, hasta cuatro números de 14 px con su etiqueta de 12),
pestañas con conteo (`DetailTabs`) y un solo botón al pie hacia la pantalla donde eso se trabaja, más
el «⋮» con otros destinos. Lo que se abre desde una fila es una `PanelSubpage` del mismo cajón. Bajo
1024 px, el cajón sube como hoja de abajo (hasta el alto menos 64 px, esquinas de 16).

No hay versión nativa todavía. Está decidida en la ola F.

## Cómo lo resuelven otros

### Apple HIG · Sheets
<https://developer.apple.com/design/human-interface-guidelines/sheets>
- Dos alturas: `medium` (la mitad) y `large`. En iPhone, `medium` permite mostrar el contenido poco a
  poco. Con asa si cambia de altura.
- Una sola hoja a la vez; si una acción abre otra, primero se cierra la primera.

### Apple HIG · Charting data
<https://developer.apple.com/design/human-interface-guidelines/charting-data>
- La gráfica pequeña es una vista previa de la grande, que usa el mismo estilo (Tendencias de Salud).

### Material 3 · Bottom sheets (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md>
- Estados contraída, media y expandida; el asa de 48 dp funciona con TalkBack.

### Ant Design Mobile · FloatingPanel
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/floating-panel/index.en.md>
- Panel con alturas fijas (`anchors`) que se arrastra entre ellas.

## Decisión para Vaho

Una ruta en hoja con dos alturas: a media altura la cifra; arriba, las pestañas y la lista.

- **Medidas.** Web: cajón de 512 px a todo el alto. App: hoja a media pantalla y completa, asa de 48 y
  filas de 56 pt en las listas.
- **Al tocar.** Web: se cierra con la equis, Esc o un clic fuera. App: arrastrar entre alturas y hacia
  abajo cierra; cambiar de pestaña vibra suave.
- **Estados.** Web: cargando, vacío, con pestañas y subpágina. App: los mismos, más media altura y
  altura completa; con letra grande abre completa.
- **Disposición.** Web: cajón a la derecha y botón al pie con el «⋮» al lado. App: hoja de abajo;
  la subpágina cambia el contenido de la misma hoja y el «⋯» va arriba.
- **Lector.** Web: diálogo con su título y foco dentro. App: el título se anuncia al abrir y la cifra
  se lee entera, con su tendencia.
- **Solo en la app.** `chart`, la misma `ChartSpec` de la tarjeta en grande, y las dos alturas.
- **Solo en la web.** `open` y `onClose`: en la app la abre `router.push` y se cierra con el gesto.

## Diferencias con la matriz

Ninguna.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Se abre con `useDetailDrawer`, sobre la misma hoja viva que los filtros (`overlays/liveSheet.ts`).
- La gráfica va debajo de la cifra: a media altura asoma y al subir se ve entera.
- El destino cierra la hoja antes de abrir la otra pantalla. El atrás de Android sale primero de la subpágina.

## Dudas abiertas

- ¿A media altura se ve la gráfica grande o solo la cifra? Propongo solo la cifra; la gráfica al subir.
