# ThemaMobileTabBar en móvil

> **Desde el 22 dic 2026 manda `docs/movil/REGLAS.md`, reglas 3 y 4.** Lo de abajo es la investigación; donde la contradiga, vale esto:
> Clipper es la pestaña del centro para todos los roles, con su orbe y un punto si hay respuesta sin leer. La lista está en
> `src/features/access/mobileTabs.ts`. En la web chica la etiqueta mide 11 px y el lector oye el punto.

## Pieza web actual

`src/components/navigation/ThemaMobileTabBar.tsx`. La barra de abajo de la web por debajo de 1024 px
(`AdminShell` la monta con `lg:hidden`). Mide 64 px más la zona segura, con hasta cinco botones que se
reparten el ancho. Cada uno lleva icono de 24 y etiqueta de 10 px; la activa se pinta en primario. El
aviso es un óvalo de 14 px con número de 10, o un punto de 8.

La nativa existe: `apps/mobile/src/app/(tabs)/_layout.tsx` con `NativeTabs` de Expo Router. Cada rol
tiene sus pestañas (`mobileTabsFor`), la última es «Más».

## Cómo lo resuelven otros

### Apple HIG · Tab bars
<https://developer.apple.com/design/human-interface-guidelines/tab-bars>
- Navega, no actúa. Siempre visible salvo bajo un modal.
- No deshabilites ni escondas pestañas: si una sección está vacía, explica por qué dentro.
- Etiquetas de una palabra, símbolos rellenos y el aviso solo para lo crítico.
- En iOS la barra flota sobre el contenido y puede minimizarse al bajar.

### Material 3 · Navigation bar (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/BottomNavigation.md>
- De tres a cinco destinos, cada uno con icono y etiqueta.
- M3 Expressive baja el alto de 80 a 64 dp; el indicador activo mide 56 × 32 dp y el icono 24 dp.
- Avisos chicos (punto) y grandes con número.

### Ant Design Mobile · TabBar
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/tab-bar/index.en.md>
- Barra de abajo para cambiar de página, con `badge` (número o punto) y `safeArea` para el iPhone.

## Decisión para Vaho

La matriz acierta: en la app es la barra del sistema y Vaho solo pone color y letra.

- **Medidas.** Web: 64 px más la zona segura, icono de 24, etiqueta de 10 y aviso de 14. App: lo que
  mide el sistema; en Android, 64 dp con el indicador de 56 × 32.
- **Al tocar.** Web: clic en la pestaña llama a `onItemSelect`. App: tocar cambia de pila; tocar la
  activa vuelve a la raíz y sube arriba. Sin háptico propio.
- **Estados.** Web: activa, inactiva, desactivada y con aviso. App: activa, inactiva y con aviso. No
  hay desactivada: Apple pide no apagar pestañas.
- **Disposición.** Web: fija abajo, debajo del contenido, con `env(safe-area-inset-bottom)`. App:
  flota sobre el contenido en iOS y va pegada abajo en Android.
- **Lector.** Web: `nav` con `aria-label` y `aria-current`; el `aria-label` del botón tapa el aviso.
  App: «Agenda, pestaña, 3 avisos, 1 de 5»; el aviso se dice.
- **Solo en la app.** Minimizar al bajar en iOS 26, la barra lateral del iPad y volver a la raíz al
  tocar la activa.
- **Solo en la web.** `disabled` por pestaña y `activeItemId`/`onItemSelect`: en la app lo lleva el
  router.

## Diferencias con la matriz

Ninguna en clase, ola ni esfuerzo. Un ajuste a la API: `disabled` no pasa a la app, y en la web
también sobra por la misma regla de Apple.

## Fallos de la web vistos

- `aria-label="Mobile navigation"` está en inglés.
- Cada botón lleva `aria-label={item.label}`: el lector no oye el aviso ni su número.
- La etiqueta de 10 px y el número del aviso de 10 px quedan bajo el mínimo legible.
- `badge` no llega desde `AdminShell`: las pestañas de la web nunca muestran avisos.

## Dudas abiertas

- El alto de la barra en iPhone (49 pt) y la etiqueta de 10 pt vienen de memoria; la HIG de hoy no
  da medidas porque la barra la dibuja el sistema.
- La nativa aún no pinta avisos (`NativeTabs.Trigger.Badge`). ¿Qué pestaña lleva aviso y por qué?
