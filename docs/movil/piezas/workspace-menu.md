# WorkspaceMenu en móvil

## Pieza web actual

`src/components/app-shell/WorkspaceMenu.tsx`. El menú que cuelga de la marca en el sidebar: un
`DropdownMenu` de 280 px como mínimo y 75 % del alto como máximo. Arriba, el producto en 14 negrita y
el lema en 11. Luego `extra` (tema, idioma), los grupos de ajustes como submenús de 240 px y, al pie,
«Ver toda la configuración». Con dedo, cada fila crece a 44 px (`role="menuitem"`). Bajo 1024 px se
sigue abriendo, dentro del sidebar en cajón.

## Cómo lo resuelven otros

### Apple HIG · Settings
<https://developer.apple.com/design/human-interface-guidelines/settings>
- Un área de ajustes propia para lo general y poco cambiado, como la cuenta o el aspecto. No repitas
  lo que ya está en los Ajustes del sistema.

### Apple HIG · Menus
<https://developer.apple.com/design/human-interface-guidelines/menus>
- Submenús con moderación y de un solo nivel; si pasan de unos cinco elementos, mejor otro menú.

### Material 3 · Menus (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Menu.md>
- Menú emergente con elevación de 3 dp y letra *body large*; los submenús salen de `addSubMenu`.

### Ant Design Mobile · Popover
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/popover/index.en.md>
- El menú burbuja desde un icono de la barra es para funciones de poco uso.

## Decisión para Vaho

Solo web. En la app, lo que reúne el menú es la pantalla «Cuenta», que se abre desde «Más».

- **Medidas.** Web: menú de 280, filas de 32 (44 con dedo), lema de 11. App: pantalla propia con filas
  de 56 pt, letra de 17 y la identidad arriba con el nombre en 20.
- **Al tocar.** Web: clic en la marca abre el menú; pasar o hacer clic en un grupo abre su submenú.
  App: tocar «Cuenta» hace `push`; cada grupo es una `ListSection` y cada ajuste, un `NavRow`.
- **Estados.** Web: cerrado, abierto y con un submenú abierto. App: una pantalla con scroll; no hay
  abierto ni cerrado, y el tema elegido se ve con su marca.
- **Disposición.** Web: cuelga bajo la marca y los submenús salen a la derecha. App: lista agrupada a
  lo ancho; los grupos van uno debajo del otro, sin submenús.
- **Lector.** Web: `menu` con `menuitem`, y el submenú anuncia que tiene más. App: cada grupo es un
  encabezado y cada fila, un botón con pista del destino.
- **Solo en la app.** Los grupos a la vista de una vez, porque la pantalla tiene sitio y el dedo no
  sigue un submenú.
- **Solo en la web.** Los submenús, «Ver toda la configuración» y la apertura desde el rail.

## Diferencias con la matriz

Clase y ola bien. `WEB_COMPACTA` dice «Va en la pantalla de cuenta», pero hoy la web chica sigue con el
desplegable dentro del cajón.

## Fallos de la web vistos

- El lema va a 11 px (`text-[11px]`): bajo el mínimo de 12 del sistema.
- A 375 px, un menú de 280 con submenú de 240 a la derecha no cabe. Radix lo recoloca, pero tapa el
  menú padre.

## Dudas abiertas

- ¿«Cuenta» vive en «Más» o en el avatar de la cabecera? La ola A decide la cabecera del teléfono.
