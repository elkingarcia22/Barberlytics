# AccountMenu en móvil

## Pieza web actual

`src/components/app-shell/AccountMenu.tsx`. El chip de la cabecera: foto de 32 px, la sucursal en 12 px
y el rol en una píldora de 10. Mide 40 px de alto, 224 de ancho máximo y, bajo `md`, el 40 % de la fila.
Abre un `DropdownMenu` de 300 px con la persona, la sucursal (un submenú lateral de 272 px), los roles
como radio y «Cerrar sesión».

La nativa existe: `apps/mobile/src/app/cuenta.tsx`. Es una hoja con la persona (avatar de 56), grupos
«Sucursal» y «Ver la app como» en filas de 48 y «Cerrar sesión» con alerta. Hoy se abre desde «Más».

**Fallos de la web:** el chip mide 40 px y no lleva `data-slot="button"`, así que el `::after` de 44 no
lo alcanza. El submenú lateral no cabe a 375 px.

## Cómo lo resuelven otros

### Apple HIG · Menus
<https://developer.apple.com/design/human-interface-guidelines/menus>
- Submenús de un nivel y de unos cinco elementos como máximo; si hay más, otro menú.

### Apple HIG · Managing accounts
<https://developer.apple.com/design/human-interface-guidelines/managing-accounts>
- Si la app deja crear cuentas, también tiene que dejar borrarlas desde dentro, con una vía clara.

### Material 3 · Search (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Search.md>
- La barra de búsqueda lleva el avatar al final: es la puerta de la cuenta, como en Gmail.

### Polaris · Top bar
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/deprecated/top-bar.mdx>
- Un menú de usuario que abre el avatar, con la persona conectada y sus acciones globales.

## Decisión para Vaho

La matriz acierta: en la app es una pantalla, no un menú. Tres ramas y una lista larga de sucursales no
caben en un `UIMenu`.

- **Medidas.** Web: chip de 40, menú de 300. App: avatar de 32 en la cabecera, tocable en 44. En la
  hoja, avatar de 56, nombre de 22 y filas de 48 en grupos de radio 16.
- **Al tocar.** Web: clic abre el menú y el submenú se abre al pasar o con la flecha. App: tocar el
  avatar abre la hoja. Elegir sucursal o rol vibra (`selection`) y vuelve a montar la app.
- **Estados.** Web: cerrado, abierto y submenú abierto. App: una sola sucursal (sin grupo), un solo rol
  (sin grupo) y cerrando sesión con alerta. No hay submenú.
- **Disposición.** Web: menú anclado a la esquina. App: hoja de alturas media y completa, con los grupos
  apilados y «Cerrar sesión» al final.
- **Lector.** Web: el chip dice nombre, correo, sucursal y rol. App: el avatar dice «Cuenta: Sucursal
  Centro, Recepción»; cada fila es `radio` con su `checked`.
- **Solo en la app.** La hoja con alturas, el háptico y volver a montar la app al cambiar.
- **Solo en la web.** `links` con iconos, el consumo del espacio (`showUsage`) y el submenú lateral.

## Diferencias con la matriz

Ninguna en clase ni ola. Un ajuste: la matriz pide abrirla con la foto de la cabecera y la nativa la abre
desde «Más». Que sean las dos: el avatar en la cabecera de la raíz y una fila en «Más».

## Dudas abiertas

- ¿Borrar la cuenta va aquí? Apple lo exige si la cuenta se crea en la app. Las del equipo las crea el
  dueño: hay que confirmarlo con quien lleve la tienda.
- El consumo del espacio (`showUsage`) no tiene sitio decidido en la app.
- Bajo 1024 px la web debería abrir la hoja inferior, no el menú. No lo hace todavía.
