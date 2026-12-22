# Breadcrumbs en móvil

## Pieza web actual

`src/components/navigation/Breadcrumbs.tsx`. `nav` con tramos de 12 px y chevrones de 12. Un tramo con
`onClick` es botón; el último nunca. Bajo 640 px solo queda la página actual recortada. Lo usan
`ModuleShell`, `Header`, el calendario, métricas, el inicio, la ficha de clientes y el centro de ayuda.

No va a la app: la matriz la marca «web».

## Cómo lo resuelven otros

### Apple HIG · Toolbars
<https://developer.apple.com/design/human-interface-guidelines/toolbars>
- La barra de arriba lleva el título de la vista y la navegación, como «Atrás».

### Apple HIG · Path controls
<https://developer.apple.com/design/human-interface-guidelines/path-controls>
- La ruta existe solo en macOS; no se admite en iOS ni iPadOS.

### Material 3 · Top app bar
<https://github.com/material-components/material-components-android/blob/master/docs/components/TopAppBar.md>
- Icono de navegación para subir y título de la pantalla.

### Atlassian · Breadcrumbs
<https://atlassian.design/components/breadcrumbs/usage>
- Complementan la navegación principal, no la sustituyen. Se contraen en un «…» con nombre propio.

## Decisión para Vaho

Confirmo: en la app no hay migas. Lo hacen «Atrás» de la pila y el título.

- **Medidas.** «Atrás» de 44 pt; título de 17 en la barra o de 34 en grande.
- **Al tocar.** «Atrás» o deslizar desde el borde. En iOS, mantener «Atrás» muestra la pila.
- **Estados.** Raíz sin «Atrás» y pantalla hija con «Atrás».
- **Disposición.** Título en la cabecera, «Atrás» a la izquierda con el nombre anterior en iOS.
- **Lector.** «Atrás» con el nombre de la pantalla anterior; el título es encabezado.
- **Solo en la app.** Gesto de volver y pila completa.
- **Solo en la web.** Saltar a cualquier nivel.

## Fallos de la web que vi

- `aria-label="Breadcrumb"` está en inglés.
- La página actual no lleva `aria-current="page"`.
- Entre 640 y 1024 px los tramos tocables miden unos 16 px de alto y no crecen con el dedo.
- Bajo 640 px se esconden los tramos de antes: si la cabecera no pone un «Atrás», no hay forma de subir.

## Diferencias con la matriz

Ninguna en la clase. `WEB_COMPACTA` dice «Solo Atrás y el título», pero hoy la web solo deja el título:
falta el «Atrás» bajo 640 px.

## Dudas abiertas

- ¿El «Atrás» de la web chica lo pone `Breadcrumbs` (con el tramo anterior) o la cabecera del shell?
