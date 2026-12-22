# Utilidades de fecha en móvil

## Pieza web actual

`src/components/date/dateUtils.ts`. Funciones puras sobre `Date` e `Intl.DateTimeFormat`:
`formatDate`, `formatDateRange`, `isDateInRange`, `startOfDay`, `formatQuarter` y otras. No pintan
nada. Si no recibe idioma usa `en-US` y escribe «12/23/2026».

## Cómo lo resuelven otros

### Apple HIG · Pickers
<https://developer.apple.com/design/human-interface-guidelines/pickers>
- El orden de los valores de una fecha lo pone la región del teléfono, no la app.

### Hermes · Intl APIs
<https://github.com/facebook/hermes/blob/main/doc/IntlAPIs.md>
- Hermes usa el `Intl` del sistema. De `DateTimeFormat` solo nombra `format`, `resolvedOptions` y
  `supportedLocalesOf`; avisa de diferencias entre iOS y Android.

### Material 3 · Date pickers (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md>
- El selector trabaja en milisegundos UTC (`todayInUtcMilliseconds`): hay que pasarlo al día local.

## Decisión para Vaho

Igual, como dice la matriz. Las mismas funciones, compartidas como núcleo.

- **Medidas.** No pintan nada. El texto mide lo que mida el campo que lo muestra.
- **Al tocar.** Nada que tocar.
- **Estados.** Fecha buena, fecha mala (cadena vacía) e idioma malo (vuelve a `en-US`). En la app, el
  resultado puede variar un poco entre iOS y Android.
- **Disposición.** Un solo archivo para las dos, en el núcleo de la fase 2.
- **Lector.** La app pasa siempre el idioma: VoiceOver lee mejor «23 de diciembre» que «12/23/2026».
- **Solo en la app.** Convertir el UTC del selector de Android al día local.
- **Solo en la web.** El `Intl` completo del navegador, aunque estas funciones no lo necesitan.

## Diferencias con la matriz

Ninguna. Un ajuste: el idioma por defecto `en-US` no sirve en la app; que llegue siempre del i18n.

## Dudas abiertas

- La página de Hermes cita la 7.ª edición de ECMA-402 (2020). No confirmé si hoy trae más.
