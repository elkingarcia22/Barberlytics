# Resizable en móvil

## Pieza web actual

`src/components/layout/Resizable.tsx`. Paneles que se reparten el ancho o el alto con porcentajes y
un asa entre ellos. El asa mide 8 px de ancho (`w-2`) con una raya de 1 px; con `withGrip`, un tirador
de 6 × 32. Se arrastra con puntero (`setPointerCapture`) o con flechas (2 puntos por pulsación),
Inicio y Fin. Es un `role="separator"` con `aria-valuenow`. Hoy no la usa ninguna pantalla: solo la doc.

## Cómo lo resuelven otros

### Apple HIG · Split views
<https://developer.apple.com/design/human-interface-guidelines/split-views>
- La vista dividida es para ancho regular, no compacto: en un iPhone vertical no caben dos paneles.
  En macOS el divisor se arrastra; prefiere el fino de 1 pt y topes que no lo escondan.

### Android · Canonical layouts
<https://developer.android.com/develop/ui/compose/layouts/adaptive/canonical-layouts>
- Lista y detalle: en compacto se ve uno u otro, y atrás vuelve a la lista. Panel de apoyo: en
  compacto va debajo o en una hoja; en mediano, mitad y mitad; en expandido, 70 y 30.

### Ant Design Mobile · SideBar
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/side-bar/index.en.md>
- En la web móvil no hay paneles que se arrastran: una barra vertical fija cambia el contenido de al
  lado.

## Decisión para Vaho

Solo web. La app no la tiene: lista y detalle van en dos pantallas de la pila, y el panel de apoyo va
debajo o en una hoja.

- **Medidas.** Web: asa de 8 px, raya de 1 y tirador de 6 × 32. App: no hay asa; en iPad, los dos
  paneles tienen anchos fijos de 1/3 y 2/3.
- **Al tocar.** Web: arrastrar el asa o usar las flechas. App: tocar una fila hace `push` al detalle y
  atrás vuelve; no hay nada que arrastrar.
- **Estados.** Web: reposo, encima, foco, arrastrando y plegado. App: lista sola, detalle solo y, en
  iPad, los dos a la vez.
- **Disposición.** Web: paneles lado a lado o uno sobre otro. App: una columna; en iPad horizontal,
  dos columnas fijas.
- **Lector.** Web: separador con valor actual, mínimo y máximo. App: cada panel es una pantalla con su
  título; no hay separador que anunciar.
- **Solo en la app.** Lista y detalle en la pila, con el gesto de volver.
- **Solo en la web.** El reparto arrastrable y sus flechas: con dedo, un asa de 8 px no se puede usar.

## Diferencias con la matriz

Clase y ola bien. Corrijo `WEB_COMPACTA` («Paneles apilados»): el grupo no apila nada solo. Debería
decir «La pantalla pasa a lista y detalle; el grupo no se monta bajo 1024 px».

## Fallos de la web vistos

- El asa mide 8 px y es un `div`: con dedo no llega a 44 ni recibe el `::after` del sistema.
- Bajo 1024 px no cambia de forma; quien la use debe montar otra cosa a mano.

## Dudas abiertas

- ¿Vale la pena en iPad un divisor arrastrable? Apple lo deja para macOS; mientras ninguna pantalla lo
  use, no se construye.
