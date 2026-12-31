# CompactActionsRow en móvil

Web: `src/components/action-rail/CompactActionsRow.tsx`. App: `ScreenActionsRow` en `apps/mobile/src/vaho/actions/`.

## De dónde sale

Hasta el 30 dic 2026 las acciones de una pantalla estaban en dos sitios: el «⋯» de la cabecera y un botón redondo abajo. El usuario pidió
juntarlas como en el calendario y eligió, entre tres propuestas, **una fila con la principal, «⋮» y los filtros, el buscador debajo y sin
botón redondo**. Al verla, el mismo día, pidió el buscador en icono y la principal a la derecha, también solo con su icono.

## Cómo lo resuelven otros

- **Apple HIG · Toolbars** (<https://developer.apple.com/design/human-interface-guidelines/toolbars>): una sola acción principal; lo menos
  usado, en un menú «Más».
- **Material 3 · FAB** (<https://github.com/material-components/material-components-android/blob/master/docs/components/FloatingActionButton.md>):
  la principal flota abajo a la derecha. Vaho lo deja solo en la agenda.
- **Polaris · Index table**: las acciones en lote se quitan en pantallas chicas si no son esenciales. Aquí ninguna se quita: pasan a «⋮».

## Decisión para Vaho

- **Medidas.** Botones de 44 (48 dp en Android), 8 entre ellos, a la derecha del título o del recuento.
- **Al tocar.** La principal se hace; «⋮» abre una hoja por grupos; la lupa, su campo debajo. Con una sola acción más, va directa.
- **Disposición.** Encima de la lista o bajo las pestañas; en una ficha, antes de las pestañas. Al marcar filas se va.
- **Lector.** Cada botón dice su nombre; el motivo de un bloqueo se lee como pista.
- **Solo en la app.** La acción con id `filters` sale con su icono.
- **Solo en la web.** `search` trae el campo; en la app lo pone `DataList`.

## La agenda, aparte

Llena la pantalla y ya tiene sus botones junto a la fecha: conserva el botón redondo con `roundPrimary`.
