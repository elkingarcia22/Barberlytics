# ShiftWeekCompact en móvil

## Pieza web actual

`src/components/scheduling/ShiftWeekCompact.tsx`. La semana del equipo en un cajón: columna de nombre de
96 px como máximo y siete cuadros de 32 px de alto (`h-8`, `rounded-md`), con las horas en 12. Sin turno
dice «—». Un punto marca el cambio de un solo día. Tocar un cuadro abre ese turno. Sin versión nativa.

## Cómo lo resuelven otros

### Apple HIG · Accessibility
<https://developer.apple.com/design/human-interface-guidelines/accessibility>
- 44 × 44 pt por control. Siete cuadros y un nombre no caben a ese tamaño en 375 pt.

### Apple HIG · Typography
<https://developer.apple.com/design/human-interface-guidelines/typography>
- Con letra grande, menos columnas y el texto apilado sobre lo secundario.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- Filas de una a tres líneas, con el blanco táctil como alto mínimo (`minTouchTargetSize`).

### Ant Design Mobile · CalendarPickerView
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/calendar-picker-view/calendar-picker-view.en.md>
- Siete columnas solo con un número por día. Un dato más ya no cabe.

## Decisión para Vaho

La matriz acierta en la clase. Elijo la forma que la ola E recomendaba: día por día.

- **Medidas.** App: `DayStrip` arriba y debajo una fila de 56 pt por persona, con foto de 40, nombre en
  17 y horas en 15.
- **Al tocar.** Tocar un día cambia la lista con háptico `selection`. Tocar una persona abre su turno.
- **Estados.** Los dos: libre, cambiado ese día, cierre o festivo y persona no editable. La app suma
  cargando y letra grande.
- **Disposición.** Pantalla propia o hoja grande: tira de días y lista en una columna.
- **Lector.** Cada fila dice la frase de `cellLabel`: «Emilio, sábado, de 9 a 6». El cierre se anuncia
  sobre la lista.
- **Solo en la app.** La tira de días y la foto en cada fila.
- **Solo en la web.** La semana entera de un vistazo y el `title` de cada cuadro.

## Diferencias con la matriz

Cambio la nota: no «la semana en scroll horizontal», sino la tira de días con la lista del día. Es la misma
idea que la agenda y deja filas de 56.

## Fallos que vi en la web

- Los cuadros miden 32 px y no llevan rol: no reciben el blanco de 44 de `pointer: coarse`.
- El cierre o festivo solo se cuenta en el `title` del encabezado; con el dedo no se lee.
- Sin turno se pinta «—»; el lector sí oye la frase, pero se ve vacío.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Acciones de casilla (`shiftActions`) no: tocar la fila abre el turno con `onSelect`.
- Al pasar de semana, si el día que se miraba no está, abre en el primero.

## Dudas abiertas

- ¿El dueño echa de menos ver la semana entera? Si sí, un resumen por persona («5 días, 40 h»).
