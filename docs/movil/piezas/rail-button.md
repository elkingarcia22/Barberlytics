# RailButton en móvil

## Pieza web actual

`src/components/action-rail/RailButton.tsx`. Botón de icono de 40 × 40 px, `rounded-xl`, icono de 20,
con tooltip que dice el nombre o el motivo del bloqueo. `pressed` lo deja encendido.
`RailPrimaryAction` mide 40 de alto con texto de 13. Al cambiar de contexto, las acciones entran con
un destello de color.

## Cómo lo resuelven otros

### Apple HIG · Toolbars
<https://developer.apple.com/design/human-interface-guidelines/toolbars>
- Símbolos claros en la barra, o texto si el icono no se entiende.

### Apple HIG · Menus
<https://developer.apple.com/design/human-interface-guidelines/menus>
- Lo no disponible se ve atenuado y no responde.

### Material 3 · Floating toolbar (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/FloatingToolbar.md>
- Los botones que no caben pasan al menú de desborde.

## Decisión para Vaho

- **Medidas.** 44 pt en iOS, 48 dp en Android; con letra grande, el nombre bajo el icono.
- **Al tocar.** Respuesta del sistema; sin háptico al tocar.
- **Estados.** Reposo, pulsado, en curso, desactivado con motivo y peligro.
- **Disposición.** En fila en la barra de selección, junto al «⋯».
- **Lector.** Verbo y número; desactivado, el motivo como pista.
- **Solo en la app.** Aviso con `blockedReason` al tocar uno bloqueado.
- **Solo en la web.** Tooltip, `pressed` y destello.

## Diferencias con la matriz

La nota «sin háptico» es la buena (la ola G corrigió el «háptico ligero»).

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- El nombre va siempre bajo el icono, no solo con letra grande: sin puntero, un icono solo no se explica.

## Dudas abiertas

- Ninguna.
