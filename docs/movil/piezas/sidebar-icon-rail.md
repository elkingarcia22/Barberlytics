# SidebarIconRail en móvil

## Pieza web actual

`src/components/app-shell/SidebarIconRail.tsx`. El rail de 64 px que queda cuando el menú se pliega.
Botones de 40 px (`size-10`, `rounded-lg`) con iconos de 18, un punto de 8 si hay novedad y la etiqueta
como tooltip a la derecha. Una sección con hijos abre un desplegable con submenús. Arriba, expandir
(28 px), la marca (32) y el cambio entre «Workspace» y «Agente IA» (dos botones de 28). En `AppSidebar`
lleva `max-lg:hidden`: bajo 1024 px no existe.

## Cómo lo resuelven otros

### Apple HIG · Sidebars
<https://developer.apple.com/design/human-interface-guidelines/sidebars>
- La barra lateral pide mucho espacio. Con poco sitio, una barra de pestañas navega mejor; empieza
  por la barra de pestañas.

### Apple HIG · Tab bars
<https://developer.apple.com/design/human-interface-guidelines/tab-bars>
- Las pestañas llevan a las secciones más usadas; evita la pestaña «Más» si puedes. El globo de aviso,
  solo para lo crítico.

### Material 3 · Navigation rail (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/NavigationRail.md>
- El rail es para tableta y escritorio, de 80 a 96 dp de ancho.

### Android · Adaptive navigation
<https://developer.android.com/develop/ui/compose/layouts/adaptive/build-adaptive-navigation>
- `NavigationSuiteScaffold` pone barra de abajo en ancho compacto y rail en el resto.

## Decisión para Vaho

Solo web. En el teléfono la navegación es `ThemaMobileTabBar`, con «Más» para lo que no cabe.

- **Medidas.** Web: rail de 64, botones de 40, iconos de 18 y cambio de modo de 28. App: barra de
  pestañas del sistema, de 49 pt en iPhone y 80 dp en Android, con pestañas de 44 como mínimo.
- **Al tocar.** Web: clic en un icono navega; si tiene hijos, abre un desplegable con submenús. App:
  tocar una pestaña cambia de pila; volver a tocarla sube al inicio de esa pila.
- **Estados.** Web: activo, encima, foco y con novedad; el tooltip al pasar. App: activa, inactiva y con
  globo; no hay encima ni tooltip.
- **Disposición.** Web: columna fija a la izquierda, a todo el alto. App: barra fija abajo, sobre el
  área segura; lo que no cabe en cinco va en «Más».
- **Lector.** Web: `nav` con `aria-label` y `aria-current="page"` en el activo. App: rol `tab` en cada
  pestaña, con el número de pestaña («2 de 5») y el globo dicho.
- **Solo en la app.** Volver a tocar la pestaña para subir al inicio, que es costumbre del sistema.
- **Solo en la web.** Los tooltips, los submenús por sección y el cambio de modo en el rail.

## Diferencias con la matriz

Clase y ola bien. Pero la web chica no hace lo que dice la matriz («Lo sustituyen las pestañas de
abajo»): bajo 1024 px la web abre el menú completo como cajón de 240 px. `ThemaMobileTabBar` solo
existe en la doc.

## Fallos de la web vistos

- `aria-label="Workspace"` está en inglés, y «Navegación compacta» no pasa por `t()`.
- Los botones del rail son `<button>` sin `data-slot="button"`: en un iPad horizontal (más de 1024 y
  con dedo) el cambio de modo y expandir se quedan en 28 px.

## Dudas abiertas

- Las medidas de la barra de pestañas (49 pt y 80 dp) vienen de memoria; no las vi en las páginas.
- En iPad, ¿pestañas que se vuelven barra lateral, como propone Apple? Lo decide la ola A.
