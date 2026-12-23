# ModuleShell en móvil

> **Desde el 22 dic 2026 manda `docs/movil/REGLAS.md`, reglas 3 y 4.** Lo de abajo es la investigación; donde la contradiga, vale esto:
> título en la cabecera, el «⋯» con la hoja y **una** fila de control debajo: las pestañas o lo que la pantalla ponga en `control`.
> `ModuleScreen` recibe todas las acciones en `actions` y él las reparte.

## Pieza web actual

`src/components/blocks/ModuleShell.tsx`. El marco de las pantallas de un módulo: migas en la cabecera
del marco (`Breadcrumbs`), `PageHeader` con título de 24 px en negrita, descripción, `meta` y `actions`,
y la tira `ThemaTabs` en variante `page` con 48 px de aire debajo. Con `forbidden`, se queda el título y
un vacío con candado en vez de pestañas y pantalla.

La versión nativa existe: `apps/mobile/src/vaho/navigation/ModuleScreen.tsx` (beta).

## Cómo lo resuelven otros

### Apple HIG · Toolbars
<https://developer.apple.com/design/human-interface-guidelines/toolbars>
- Título grande que pasa a normal al hacer scroll, de menos de 15 caracteres. Botón Atrás estándar.
- Una sola acción principal a la derecha; las demás en el menú «Más».

### Apple HIG · Segmented controls
<https://developer.apple.com/design/human-interface-guidelines/segmented-controls>
- Para vistas hermanas, un segmentado; en iPhone, cinco segmentos como mucho y del mismo ancho.

### Material 3 · Tabs (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Tabs.md>
- Pestañas primarias bajo la barra superior, de 48 dp; fijas si caben, deslizables si no.

### Polaris · Page
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/page.mdx>
- Título corto, una acción principal y las secundarias agrupadas, que se juntan en una en pantalla chica.

## Decisión para Vaho

Pantalla de la pila con el título en la cabecera del sistema y las pestañas como segmentado.

- **Medidas.** Web: título de 24 px y tira de pestañas ajustada al texto. App: título grande de 34 pt
  que baja a 17 al hacer scroll; segmentado de 32 y pestañas deslizables de 48.
- **Al tocar.** Web: clic en migas, acciones y pestañas. App: Atrás y el gesto del borde; una acción
  de texto arriba a la derecha y el «⋯»; cambiar de pestaña vibra.
- **Estados.** Web: con pestañas, una sola (sin tira), cargando (solo migas) y sin permiso. App: los
  mismos, sin migas; sin permiso dice «No tienes acceso» y el motivo.
- **Disposición.** Web: migas arriba, título con acciones a la derecha y la tira debajo. App: título
  en la cabecera; debajo, descripción y pestañas.
- **Lector.** Web: el título es `h1` y las pestañas, `tablist`. App: el título es encabezado y cada
  segmento se lee «pestaña, 2 de 3».
- **Solo en la app.** `primaryAction`, `menu` y `scroll={false}` para una lista que ya hace scroll.
- **Solo en la web.** `breadcrumbs`, `leading` y `actions` libres: en la app el camino lo da Atrás.

## Diferencias con la matriz

Ninguna. La ola A decía «hasta cuatro, segmentado»; la pieza nativa usa hasta cinco, que es lo que pide
Apple. Me quedo con cinco, y tres con letra grande.

## Dudas abiertas

- `leading` (la foto de la ficha de una persona) no tiene sitio en la cabecera del sistema. ¿Va en el
  contenido, encima de la descripción?
