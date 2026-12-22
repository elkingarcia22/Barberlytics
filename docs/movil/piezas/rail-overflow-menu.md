# RailOverflowMenu en móvil

## Pieza web actual

`src/components/action-rail/RailOverflowMenu.tsx`. El «⋯» de la barra (40 px) con un menú de Radix de
248 px, `rounded-2xl`, filas con icono de 32 y texto de 13, y submenús de 220. El motivo de bloqueo
sale en tooltip. Bajo 1024 px no se pinta.

## Cómo lo resuelven otros

### Apple HIG · Menus
<https://developer.apple.com/design/human-interface-guidelines/menus>
- Lo menos usado en un «Más»; lo no disponible, atenuado.

### Material 3 · Menus (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Menu.md>
- Menú desplegable anclado a su botón, filas de 48 dp.

### Ant Design Mobile · Popover.Menu
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/popover/index.en.md>
- Menú corto junto al botón en la web móvil.

### Polaris · Popover
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/overlays/popover.mdx>
- Las acciones secundarias en un `Popover` que se abre a pedido.

## Decisión para Vaho

Se absorbe en `Menu` (ola A).

- **Medidas.** Las del sistema: 44 pt y letra de 17 en iOS; 48 dp y 16 en Android.
- **Al tocar.** Toque abre; en iOS, mantener y deslizar elige.
- **Estados.** Abierto, cerrado, opción desactivada y destructiva.
- **Disposición.** Derecha de la cabecera o final de la barra de selección.
- **Lector.** «Más acciones, menú»; desactivada dice «atenuado».
- **Solo en la app.** Deslizar para elegir y el aviso con el motivo.
- **Solo en la web.** Submenús propios, iconos en pastilla y tooltip.

## Diferencias con la matriz

La matriz dice «nativa». Es «se absorbe» en `dropdown-menu` (`Menu`), sin esfuerzo propio.

## Dudas abiertas

- ¿El aviso del motivo de bloqueo cabe en un `MenuItem` desactivado de iOS, que no recibe toques? Si no,
  la opción se deja activa y el toque muestra el aviso.
