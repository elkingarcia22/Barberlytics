# AttentionCenter en móvil

## Pieza web actual

`src/components/feedback/AttentionCenter.tsx`. Lo que una pantalla tiene por atender, en una tarjeta.
Cerrada mide unos 56 px: icono de 32 en el tono, «3 temas · 12 casos» y lo más urgente. Abierta, es un
acordeón con los temas en dos columnas (una bajo 640 px), cuatro a la vista y «ver N más». Cada tema
(fila de ~52 px) abre un `DrawerShell` con navegación: temas, casos de uno y detalle de un caso. Los
casos traen su acción como botón `sm` de 28 px. Bajo 1024 px el cajón cae a la hoja de abajo.

No hay versión nativa todavía. Está decidida en la ola G.

## Cómo lo resuelven otros

### Apple HIG · Feedback
<https://developer.apple.com/design/human-interface-guidelines/feedback>
- El estado va de forma pasiva, para verlo cuando haga falta; solo interrumpe lo que puede hacer daño.
  Que el aviso llegue con color, texto, sonido y háptico, no solo con color.

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- La flecha (*disclosure indicator*) entra al siguiente nivel de la jerarquía. Es el patrón para
  «tema → casos → caso».

### Apple HIG · Disclosure controls
<https://developer.apple.com/design/human-interface-guidelines/disclosure-controls>
- Lo más usado arriba y siempre visible; lo demás, oculto hasta que importe.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- Filas de dos líneas con el blanco táctil como alto mínimo.

### Polaris · Banner
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/banner.mdx>
- Lo crítico primero, y explica cómo se resuelve. En pantallas muy chicas se puede quitar el icono.

### Ant Design Mobile · NoticeBar y Collapse
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/collapse/index.en.md>
- Para la web móvil usan un acordeón en la misma página. Vaho no lo copia: el acordeón con casos
  dentro de una hoja da tres niveles en una pantalla de 375.

## Decisión para Vaho

La matriz y la ola G aciertan en la forma: en la app no hay acordeón ni cajón. Hay una tarjeta y una
pila de pantallas.

- **Medidas.** Tarjeta de 64 pt como mínimo, con icono de 36, título de 17 y detalle de 15. Las filas de
  tema y de caso son `ListItem` de 56. La acción de un caso es un `Button` `sm` (36, se toca en 44). La
  acción del tema va en el pie, a lo ancho, de 44 o 48.
- **Al tocar.** Tocar la tarjeta hace `push` a «Por atender». Cada tema hace `push` a sus casos y cada
  caso, a su detalle. Volver es el gesto del sistema. Deslizar un caso descubre su acción.
- **Estados.** Los dos: calma, con temas y un solo tema. La app no tiene «abierto» ni «ver más»; suma
  cargando con skeleton y sin conexión.
- **Disposición.** La tarjeta va arriba del módulo, a lo ancho. Temas y casos en pantallas propias, en
  una columna.
- **Lector.** Web: `section` con `aria-label` y botón con `aria-expanded`; el tono solo se ve en color.
  App: «Por atender: 3 temas, 12 casos. Lo más urgente: …», con el tono dicho en palabra.
- **Solo en la app.** Deslizar el caso para su acción y la vibración del resultado.
- **Solo en la web.** `defaultOpen`, `visible` con «ver N más» y los temas en dos columnas.

## Diferencias con la matriz

Ninguna en clase, ola ni esfuerzo. Dos ajustes a la API de la ola G:
- `visible` no sirve en la app: la pantalla de temas tiene sitio para todos.
- La duda de la ola G (resolver un caso deslizando) la cierro a favor: es lo que hacen Mail y Gmail con
  una acción por fila, y ya existe `swipe-row`. El botón se queda visible para quien no desliza.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Los temas, los casos y el detalle son la misma ruta con más parámetros.
- La acción de un caso está a la vista; deslizar es el atajo.
- No tiene estado de carga: mientras tanto va un `Skeleton` en su lugar.

## Dudas abiertas

- ¿La tarjeta muestra en la app el tema más urgente como fila tocable, para ahorrar un paso?
- Con «Reducir movimiento», ¿el `push` pasa a fundido? Lo decide la ola A para toda la pila.
