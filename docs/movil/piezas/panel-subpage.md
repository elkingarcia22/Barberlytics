# PanelSubpage en móvil

## Pieza web actual

`src/components/panel/PanelSubpage.tsx`. Una página dentro del panel: entra con fundido y 16 px desde
la derecha en 200 ms (solo sin «Reducir movimiento»). Arriba, «Volver» como botón de icono de 28 px
(`icon-sm`; con dedo, 44 por el `::after`), el título `Heading` 3 (24 px) truncado y un `aside`. Al
montar, el foco va a «Volver». Hoy la usan el panel de la cita, el horario y las ausencias (12 usos).

No hay versión nativa. La ola G la decide como ruta hija de la pila.

## Cómo lo resuelven otros

### Apple HIG · Toolbars
<https://developer.apple.com/design/human-interface-guidelines/toolbars>
- Usa el botón «Atrás» estándar, con su símbolo, y no un texto que diga «Atrás». Título corto, de menos
  de 15 caracteres.

### Android · Canonical layouts (list-detail)
<https://developer.android.com/develop/ui/compose/layouts/adaptive/canonical-layouts>
- En ancho compacto se ve la lista o el detalle; el botón atrás del sistema vuelve a la lista.

### Ant Design Mobile · NavBar
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/nav-bar/index.en.md>
- En la web móvil, barra de 45 px con flecha atrás, título al centro y acciones a la derecha.

## Decisión para Vaho

La matriz acierta: se transforma. En la app es un `push` de la pila con la cabecera del sistema. En la
web chica sigue entrando de lado dentro de la hoja.

- **Medidas.** Web: «Volver» de 28 px (44 con dedo), título de 24 y 20 px hasta el contenido. App: la
  cabecera del sistema, con «Atrás» de 44 pt en iOS y 48 dp en Android, y el título en ella.
- **Al tocar.** Web: clic en «Volver» llama a `onBack`. App: «Atrás», deslizar desde el borde en iOS y
  el gesto atrás de Android.
- **Estados.** Web: entrando y quieta; sin animación con «Reducir movimiento». App: con formulario y
  pie sobre el teclado, y con cambios sin guardar, donde volver pide confirmar.
- **Disposición.** Web: sustituye el cuerpo del panel o de la hoja, que sigue abierta. App: pantalla
  propia de la pila; el `aside` pasa a `headerRight`.
- **Lector.** Web: el foco cae en «Volver» y se oye «Atrás, botón»; el título no se anuncia. App: al
  entrar se anuncia el título de la pantalla; «Atrás» lo pone el sistema.
- **Solo en la app.** Los gestos de volver y la confirmación de cambios sin guardar con `beforeRemove`.
- **Solo en la web.** `onBack` y la entrada de 16 px, porque la pila no existe dentro de un cajón.

## Diferencias con la matriz

Ninguna en clase ni ola.

## Fallos de la web vistos

- Al entrar, el foco va al botón y no se anuncia el título de la subpágina.
- Por el código, el atrás del navegador no vuelve a la página anterior del panel: el estado vive en
  React, no en la URL. No lo probé en un teléfono.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Pregunta con `usePreventRemove`, que también cubre el gesto de iOS y el botón de Android.

## Dudas abiertas

- En la web chica, ¿conviene que la subpágina empuje una entrada al historial para que el gesto atrás
  de Android vuelva un paso y no cierre la hoja? No lo probé en un teléfono.
