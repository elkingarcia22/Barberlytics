# ConditionBuilder en móvil

## Pieza web actual

`src/components/filters/ConditionBuilder.tsx`. Arma un filtro por condiciones: una fila por condición con
dato, comparación y valor (`Select` de 36 px, de 144 de base, que bajan de línea si no caben), el «y» o
«o» a la izquierda y una ✕ de 28. Admite grupos, marcados con una raya de 2 px. Abajo, «Añadir condición»
y «Añadir grupo» en `sm`. Entrega JSON; no filtra. Lo usa `BookConditionsDrawer` en Clientes.

No hay versión nativa, ni la habrá.

## Cómo lo resuelven otros

### Apple HIG · Sheets
<https://developer.apple.com/design/human-interface-guidelines/sheets>
- Una hoja para una tarea corta, con «Cancelar» y la acción arriba. Armar un grupo de clientes no lo es.

### Material 3 · Chips (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Chip.md>
- Los chips de filtro afinan una lista con opciones sueltas, sin lógica entre ellas.

### Polaris · Filters
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/filters.mdx>
- Promueve 2 o 3 filtros y pide pensar en pantallas chicas al diseñar cada filtro.

### LogRocket · Filtros en el teléfono
<https://blog.logrocket.com/ux-design/best-practices-mobile-search-filter>
- Filtros rápidos arriba con un toque, áreas grandes y el número de resultados en «Aplicar». Para
  filtros complejos, pantalla completa.

## Decisión para Vaho

La matriz acierta: solo web. Armar «visitas al menos 5 y (sin cita o sin teléfono)» es trabajo de
escritorio.

- **Medidas.** Web: filas de `Select` de 36 px y ✕ de 28. App: en su lugar, chips de filtro de 32 pt con
  toque de 44, y la frase del grupo en letra de 15.
- **Al tocar.** Web: clic en cada `Select`, añadir y quitar filas. App: tocar un grupo guardado lo aplica;
  tocar la frase no la edita.
- **Estados.** Web: vacío, a medio llenar, con grupos y lleno. App: grupo aplicado, sin aplicar y «se
  edita en la web» para los grupos con condiciones.
- **Disposición.** Web en escritorio, filas en un cajón. App: los grupos guardados en la fila de chips
  de la lista; la condición se lee en una frase bajo el título.
- **Lector.** Web: cada fila es `group` con «Condición 2» y cada `Select` lleva su nombre. App: el chip se
  lee con la frase entera («Fieles: visitas al menos 5 y sin cita»).
- **Solo en la app.** Nada propio: usa los chips de filtro y la frase que ya da el grupo guardado.
- **Solo en la web.** Armar y editar condiciones, el «o» y los grupos anidados.

## Diferencias con la matriz

Ninguna en la app. En la web bajo 1024 px confirmo `WEB_COMPACTA`: una condición por fila, con los tres
campos apilados a lo ancho, dentro de la hoja. Hoy bajan de línea según quepan, y a 375 px no cuadran.

## Dudas abiertas

- ¿La frase del grupo («visitas al menos 5 y sin cita») ya existe como función, o hay que escribirla?
- ¿El dueño pide armar grupos desde el teléfono? Ninguna investigación del módulo lo dice.
