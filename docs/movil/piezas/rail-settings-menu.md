# RailSettingsMenu en móvil

## Pieza web actual

`src/components/action-rail/RailSettingsMenu.tsx`. Engranaje de 40 px que abre un menú de 240 px con
tres grupos: Acciones («Editar acciones»), Visibilidad (fija u ocultarse) y dónde van las acciones
(barra o cabecera). Filas con icono de 32 y palomita de 16. Se oculta bajo 1024 px.

## Cómo lo resuelven otros

### Apple HIG · Toolbars
<https://developer.apple.com/design/human-interface-guidelines/toolbars>
- Personalizar la barra es para iPad y Mac, en apps de uso largo; no para el iPhone.

### Material 3 · Floating toolbar (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/FloatingToolbar.md>
- Se oculta sola al bajar; quien la usa no la ajusta.

### Ant Design Mobile · FloatingBubble
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/floating-bubble/index.en.md>
- La posición la fija la página; no hay menú de ajustes.

## Decisión para Vaho

Solo web. La app no tiene nada que ajustar en la barra.

- **Medidas.** Ninguna propia; si hiciera falta, la preferencia iría a Ajustes en filas de 44 pt.
- **Al tocar.** Nada que tocar.
- **Estados.** Ninguno.
- **Disposición.** Sin sitio en la pantalla.
- **Lector.** Nada que anunciar.
- **Solo en la app.** Nada: decide el sistema.
- **Solo en la web.** Eje, visibilidad, «Editar acciones» y barra o cabecera.

## Diferencias con la matriz

Ninguna.

## Dudas abiertas

- Ninguna.
