# Settings en móvil

## Pieza web actual

`src/components/forms/Settings.tsx`: `SettingsBlock`, `SettingsRow` y `SettingsSwitch`. En `plain`, el
bloque se separa con una línea y las filas van en dos columnas desde `md` (nombre en 240 px, control a la
derecha) con `py-3`. En `card`, filas de 40 px dentro de una caja `rounded-xl` con divisores. Nombre de 14,
ayuda de 12 e interruptor de 32 × 18. Tocar el nombre cambia el interruptor (`htmlFor`).

No hay versión nativa todavía. Está decidida en la ola G y se apoya en `Switch` y `FormSection`.

## Cómo lo resuelven otros

### Apple HIG · Settings
<https://developer.apple.com/design/human-interface-guidelines/settings>
- Pocos ajustes y buenos valores por defecto. Lo de una tarea va en su pantalla, no en Ajustes.

### Apple HIG · Toggles
<https://developer.apple.com/design/human-interface-guidelines/toggles>
- El interruptor va solo en una fila de lista; el contenido de la fila le da el contexto.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- `Switch.ListItem` y `Checkbox.ListItem` al final de la fila.

### Ant Design Mobile · List
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/list/index.en.md>
- `header` por grupo, `mode="card"` y el control en `extra`, a la derecha.

## Decisión para Vaho

La matriz acierta: lista agrupada con controles nativos.

- **Medidas.** Filas de 44 pt como mínimo, nombre de 17, ayuda de 15; grupo `rounded-2xl`.
- **Al tocar.** La fila entera cambia el interruptor. Una fila con valor empuja su pantalla de selección.
- **Estados.** Encendido, apagado, desactivado con motivo y guardando (`pending`).
- **Disposición.** Grupos como Ajustes: título arriba, control a la derecha, nota debajo. Con letra
  grande la fila se apila sola.
- **Lector.** «Avisar al barbero, activado»; la ayuda como pista.
- **Solo en la app.** Fila entera como control, `pending` y la flecha a otra pantalla.
- **Solo en la web.** `htmlFor`, `labelId` y `columns`.

API: se quedan `title`, `hint`, `action`, `footer`, `label`, `icon`, `checked`, `onCheckedChange` y
`disabled`. `variant` y `layout` se van: en el teléfono solo hay un molde.

## Diferencias con la matriz

Ninguna en clase ni ola. La ola G conserva `variant` y `layout`; propongo quitarlos de la app porque
Ajustes tiene un solo molde y la letra grande ya decide cuándo apilar.

## Fallos de la web vistos

- Pantalla chica: en `plain`, bajo 768 px el interruptor cae debajo del nombre, no a su derecha. Apple y
  Material lo ponen siempre al final de la fila. `SettingsSwitch` debería forzar `inline` ahí.
- Área táctil: la fila `card` mide 40 px; con dedo cuenta el `::after` del `Switch`.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Un solo molde: sin `variant` ni `layout`.
- Con `pending` la fila no se atenúa: el giro ya lo dice.

## Dudas abiertas

- ¿El grupo va con sangría y esquinas en Android, o en lista plana como pide la ola G? Hoy `FormSection`
  usa la misma superficie en las dos.
- ¿Una fila con `NumberField` dentro, o una fila con el valor que abre su pantalla? Propongo la segunda
  para más de un dígito.
