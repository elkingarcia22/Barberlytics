# DataListActionRail en móvil

> **Desde el 22 dic 2026 manda `docs/movil/REGLAS.md`, reglas 3 y 4.** Lo de abajo es la investigación; donde la contradiga, vale esto:
> la principal va al botón redondo de abajo y el resto a la hoja del «⋯», por grupos (`group`: ver, hacer, ajustes; lo peligroso al final).
> Nada de acción con texto en la cabecera ni diferencia entre iOS y Android.

## Pieza web actual

`src/components/action-rail/DataListActionRail.tsx`. Las acciones de una lista sobre
`ActionRailShell`: barra de 56 px, botones de 40 y la principal con texto de 13. Sin selección, las de
pantalla; al marcar filas, las del lote. `isBlocked` la atenúa y `layoutKey` guarda «Editar acciones».
Bajo 1024 px pasa a `ActionFab`. Es la pieza de la familia que más pantallas tocan.

## Cómo lo resuelven otros

### Apple HIG · Toolbars
<https://developer.apple.com/design/human-interface-guidelines/toolbars>
- Una sola acción destacada por contexto; lo demás, en el menú «Más».

### Material 3 · Floating toolbar y FAB (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/FloatingToolbar.md> · <https://github.com/material-components/material-components-android/blob/master/docs/components/FloatingActionButton.md>
- La barra agrupa acciones del contenido y desborda lo que no cabe; el FAB va aparte, para la acción
  principal.

### Polaris · Index table
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/tables/index-table.mdx>
- En pantalla chica la tabla conserva selección y lote si son esenciales.

## Decisión para Vaho

- **Medidas.** Sin selección, cabecera con botones de 44 pt. Con selección, la barra de selección. En
  Android, crear como FAB de 56 dp.
- **Al tocar.** La principal y el «⋯» en la cabecera; mantener una fila entra en selección.
- **Estados.** Sin selección, con selección y con acción bloqueada.
- **Disposición.** `ModuleScreen` reparte (una visible, el resto en «⋯»); `SelectionToolbar` con filas.
- **Lector.** Verbo y número en cada acción de lote; el cambio de modo se anuncia.
- **Solo en la app.** El FAB de crear en Android.
- **Solo en la web.** `isBlocked` y `layoutKey`.

## Diferencias con la matriz

Ninguna.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- `DataList` ya la trae: `screenActions` para la pantalla y `actions` para las filas. La pieza suelta es para pantallas con selección propia.
- El reparto entre lo visible y el menú es el de la web (`railTiers.ts`).

## Dudas abiertas

- El agente de IA (`useRailAgentAction`): ¿en el «⋯» o como botón de cabecera? Lo cierra la ola H.
