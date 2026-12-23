# PeriodNavigator en móvil

## Pieza web actual

`src/components/date/PeriodNavigator.tsx`. Un `SegmentedControl` `sm` (Día, Semana, Mes; letra de 11,
`role="radiogroup"`) y un `PeriodStepper` en chip con flechas de 28. Todo en una línea desde 640 px; en un
teléfono, el periodo baja a otra línea. `clampToToday` frena el avance. Con dedo, la regla global de
`globals.css` lleva segmentos y flechas a 44. Cuatro usos: Métricas, Transacciones, Nómina y «Mi pago».

## Cómo lo resuelven otros

### Apple HIG · Segmented controls
<https://developer.apple.com/design/human-interface-guidelines/segmented-controls>
- Para cambiar entre vistas muy relacionadas; en iPhone, unas cinco partes como mucho.

### Material 3 · Toggle button group (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/ToggleButtonGroup.md>
- Los botones segmentados se retiran en M3 Expressive; el reemplazo es el grupo de botones conectados.

### Fluent 2 iOS · Segmented control
<https://fluent2.microsoft.design/components/ios/core/segmentedcontrol/usage>
- Llena el contenedor, nunca baja a dos líneas y elige una opción.

### Apple HIG · Gestures
<https://developer.apple.com/design/human-interface-guidelines/gestures>
- Un gesto de atajo complementa al botón, no lo sustituye.

## Decisión para Vaho

Se transforma (S): es `period-stepper` con el `segmented-control` nativo encima, como Salud de Apple.

- **Rótulo.** «Mié 18 nov», «16 a 22 de nov», «Noviembre»: cabe en una línea junto a «Hoy»; el año solo si no es este.
- **Medidas.** Segmentado de 36 pt de alto, tocable en 44 (el de Vaho ya mide así). Stepper con flechas de 44.
- **Al tocar.** Tocar un grano vibra «selección»; deslizar el contenido da un paso.
- **Estados.** Grano, hoy, otro periodo con «Hoy», avance frenado (el gesto rebota) y cargando.
- **Disposición.** Siempre dos filas a lo ancho.
- **Lector.** «Semana, 2 de 3, seleccionado» y el periodo nuevo en voz.
- **Solo en la app.** Deslizar de lado con vibración.
- **Solo en la web.** Una línea desde 640 px y `className`.

## Diferencias con la matriz

Ninguna.

## Dudas abiertas

- Con tres granos cabe; si un día suma «Año», el segmentado sigue dentro del límite de cinco.
