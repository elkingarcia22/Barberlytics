# PageHeader en móvil

> **Desde el 22 dic 2026 manda `docs/movil/REGLAS.md`, reglas 3 y 4.** Lo de abajo es la investigación; donde la contradiga, vale esto:
> la cabecera lleva «Atrás» si toca, el título entero, el avatar en las pestañas y el «⋯». La acción principal baja al botón redondo.
> En la web chica el título sube a la cabecera del marco y la descripción salta de línea.

## Pieza web actual

`src/components/utility/PageHeader.tsx`. La cabecera de una página que no es de módulo. Título `h1` de
24 en negrita, descripción en una línea que se corta con «…» y sale entera en un tooltip. Migas arriba,
acciones y `extras` (el agente de IA) a la derecha desde `md`, y `meta` debajo en 14. Separación de 16
y `pb-6` (24 px).

En la app no hay pieza aparte: es `ModuleScreen` sin pestañas (`apps/mobile/src/vaho/navigation/ModuleScreen.tsx`).

## Cómo lo resuelven otros

### Apple HIG · Toolbars
<https://developer.apple.com/design/human-interface-guidelines/toolbars>
- Título grande que pasa a normal al hacer scroll y vuelve arriba. Título corto, de menos de 15 letras.
- Una sola acción principal, a la derecha. El resto, en un menú «Más».

### Material 3 · Top app bar (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/TopAppBar.md>
- Barra pequeña, y «medium flexible» y «large flexible» que se pliegan. Las tres admiten subtítulo.
- Las acciones que no caben van al menú de desborde.

### Polaris · Page
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/page.mdx>
- Título corto y sin cortar. Subtítulo opcional. En pantalla chica, los grupos de acciones se juntan en uno.

### Ant Design Mobile · NavBar
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/nav-bar/index.en.md>
- Barra de 45 px con volver, título en el centro y acciones a la derecha.

## Decisión para Vaho

La matriz acierta: se transforma. El título se va a la cabecera del sistema y el resto queda arriba del
contenido.

- **Medidas.** App: el título lo pinta la cabecera del sistema, grande en iOS. Descripción de 15 y la
  acción como `Button` `ghost` `sm` que se toca en 44/48.
- **Al tocar.** La acción principal con un toque y el «⋯» abre el menú. Volver es el gesto del sistema.
- **Estados.** Normal, sin permiso (`forbidden`, solo el motivo) y título plegado al hacer scroll.
- **Disposición.** Título en la barra; descripción y `meta` arriba del contenido. La descripción salta de
  línea entera.
- **Lector.** El título lo anuncia la cabecera como encabezado. No hay tooltip: el texto ya se ve entero.
- **Solo en la app.** El título grande que se pliega y `forbidden`.
- **Solo en la web.** Migas, `extras` y varias acciones en fila.

## Diferencias con la matriz

Ninguna en clase, ola ni esfuerzo. Es `screen-header` más la descripción, como dice la matriz.

Fallo de la web que no arreglé:
- **Tooltip con dedo.** Bajo 1024 px la descripción se sigue cortando en una línea. El tooltip no se abre
  con el dedo (`TruncationTooltip` descarta `pointerType` «touch»), así que el resto no se puede leer.
  La ola A pedía dos líneas.
- Lo que sí está bien: bajo `md` (768 px) las acciones bajan bajo el título (`flex-col`).
- El comentario de la pieza está en inglés.

## Dudas abiertas

- El título grande de iOS mide 34 pt de memoria; no lo vi en una página de Apple.
- `extras` (el agente de IA) en la app espera a la ola H.
- En Android, ¿barra pequeña siempre o «large flexible» hecha a mano? Viene abierta de la ola A.
