# RotatingSeal en móvil

## Pieza web actual

`src/components/atmosphere/RotatingSeal.tsx`. Un sello de 128 px por defecto (`size`): el texto del
anillo gira una vuelta cada 28 s, una corona de marcas gira al revés cada 44 s y la flecha del logo,
en un círculo del 46 % del lado, late cada 2,1 s. Es `aria-hidden` y no se toca. Con «reducir
movimiento» se queda quieto (`atmosphere.css`). Vive en la landing y en la doc, no en el producto.

No hay versión nativa ni la habrá: la matriz la deja como «web».

## Cómo lo resuelven otros

### Apple HIG · Branding
<https://developer.apple.com/design/human-interface-guidelines/branding>
- «La marca siempre cede ante el contenido». No pongas el logo por toda la app salvo que dé contexto.
- La pantalla de bienvenida puede llevar la marca; la de arranque, no.

### Apple · Reduced Motion evaluation criteria (App Store Connect)
<https://developer.apple.com/help/app-store-connect/manage-app-accessibility/reduced-motion-evaluation-criteria>
- El giro y el movimiento continuo cuentan como disparadores. Lo decorativo se para del todo con
  «Reducir movimiento».

### Apple HIG · Motion
<https://developer.apple.com/design/human-interface-guidelines/motion>
- «No añadas movimiento por añadirlo». Evita objetos que oscilen de forma sostenida.

### web.dev · Animation and motion
<https://web.dev/learn/accessibility/motion>
- Lo que se mueve solo más de 5 s junto a otro contenido necesita pausa (WCAG 2.2.2). Evita los bucles
  infinitos que no aportan.

## Decisión para Vaho

Se queda en la web. En la app la marca es el logo quieto del inicio de sesión.

- **Medidas.** Web: 128 px de lado, texto de unos 8 px en el anillo, sin área táctil. App: el
  `BarberlyticsLogo` del inicio de sesión, quieto y sin toque.
- **Al tocar.** Web: no responde al puntero ni al teclado. App: tampoco hay nada que tocar; la marca
  no se pulsa.
- **Estados.** Web: girando y quieto con «reducir movimiento». App: el logo solo tiene claro y oscuro.
- **Disposición.** Web: junto al titular de una portada. App: el logo arriba del formulario de
  entrada, centrado.
- **Lector.** Web: `aria-hidden`, el texto del anillo debe estar también como contenido. App: el logo
  se lee «Barberlytics» una vez, como imagen.
- **Solo en la app.** Nada: no hay pieza; el logo ya existe.
- **Solo en la web.** El sello entero: el texto en anillo, la corona y el latido.

## Diferencias con la matriz

Ninguna. Un texto que gira no se lee en un teléfono y es justo el tipo de movimiento que Apple pide
quitar.

## Dudas abiertas

- ¿La pantalla de bienvenida de la app (si llega) quiere un sello quieto, sin giro? Hoy no hace falta.
