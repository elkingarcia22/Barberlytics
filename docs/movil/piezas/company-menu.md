# CompanyMenu en móvil

## Pieza web actual

`src/components/app-shell/CompanyMenu.tsx`. El selector de sucursal o empresa: un disparador de 44 px a
lo ancho con la marca de 32 y el nombre en 15 negrita, o un chip de cabecera. Abre un menú de 264 px con
la identidad, los enlaces y un submenú de 272 para cambiar. Sin uso en el producto: lo hace
`AccountMenu`.

**Fallo de la web:** el `aria-label` termina en «Abrir menú» escrito a mano, sin `useT`.

## Cómo lo resuelven otros

### Apple HIG · Menus
<https://developer.apple.com/design/human-interface-guidelines/menus>
- Submenús de un nivel y unos cinco elementos; una lista larga de sucursales no cabe ahí.

### Apple HIG · Pull-down buttons
<https://developer.apple.com/design/human-interface-guidelines/pull-down-buttons>
- El desplegable es para órdenes. Para elegir entre opciones que se excluyen, Apple pide un botón emergente, no un desplegable.

### Material 3 · Menus (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Menu.md>
- Dos variantes de menú, ambas en una superficie temporal y anclada.

### Ant Design Mobile · ActionSheet
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/action-sheet/index.en.md>
- En el teléfono, las opciones de la escena salen desde abajo en un panel, sin dejar la pantalla.

## Decisión para Vaho

Corrijo la matriz, como ya hizo la ola A: no se porta. Cambiar de sucursal vive en la pantalla de cuenta.

- **Medidas.** Web: disparador de 44, menú de 264. App: no la pinta; la fila «Sucursal» de la cuenta
  mide 48.
- **Al tocar.** Web: clic abre el menú y el submenú. App: tocar una sucursal en la cuenta la elige y
  vuelve a montar la app.
- **Estados.** Web: cerrado, abierto y submenú. App: la cuenta muestra la sucursal elegida; con una sola,
  el grupo no aparece.
- **Disposición.** Web: arriba del menú lateral o en la cabecera. App: un grupo de la hoja de cuenta.
- **Lector.** Web: el disparador dice la sucursal y «Abrir menú». App: cada sucursal es `radio` con su
  `checked`.
- **Solo en la app.** No existe la pieza. `CompanyMark` sí sirve: la cuenta debería pintarlo en cada
  sucursal.
- **Solo en la web.** Toda la pieza, que hoy solo vive en la doc.

## Diferencias con la matriz

Sí. Paso de «transforma» (ola A, S) a **solo web**, sin ola. `WEB_COMPACTA`: «Sin uso; en pantalla chica,
la fila Sucursal de la cuenta». Sobra la dependencia de `bottom-sheet`.

## Dudas abiertas

- ¿Se retira también en la web? Con cero usos, sí, salvo que un producto sin roles la pida.
