# Sonner (Toaster y `toast()`) en móvil

## Pieza web actual

`src/components/ui/sonner.tsx`: el `Toaster` de Sonner con los iconos de Vaho (16 px, uno por tono),
fondo `popover`, borde del tono al 20 % y sombra de cajón. La equis va dentro de la fila, de 28 px.
`toast()` se llama unas 460 veces en el producto. El contenedor que se monta es `ThemaToaster`.

En la app existe: `apps/mobile/src/vaho/feedback/toast.ts`, la misma llamada sobre sonner-native. Vibra
con el resultado, lo anuncia al lector y en Android dura 6 s (4 en iOS).

## Cómo lo resuelven otros

### Apple HIG · Feedback
<https://developer.apple.com/design/human-interface-guidelines/feedback>
- Estado de forma pasiva; interrumpe solo lo importante. Color, texto, sonido y háptico juntos.

### Material 3 · Snackbar (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Snackbar.md>
- Se va sola o deslizando. Una acción como mucho («Deshacer»). Margen de 8 dp y elevación de 6.

### Ant Design Mobile · Toast
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/toast/index.en.md>
- 2 s por defecto, en el centro, arriba o abajo. Iconos de éxito, fallo y carga.

## Decisión para Vaho

La matriz acierta: se transforma. La llamada es la misma; cambia cómo se ve y cómo avisa.
La forma del aviso está en `thema-toaster.md`; aquí va la API.

- **Medidas.** Web: iconos de 16, radio del tema y equis de 28. App: a lo ancho del área segura, radio
  `xl`, título de 17 y acción en un botón de 44.
- **Al tocar.** Web: clic en la equis o en la acción. App: deslizar hacia arriba lo cierra y la acción se toca.
- **Estados.** Web: éxito, error, aviso, info, cargando y con promesa. App: los mismos tonos, cada uno con su vibración.
- **Disposición.** Web: lo decide `ThemaToaster`, arriba a la derecha. App: arriba al centro, bajo la isla.
- **Lector.** Web: la región viva de Sonner lee el mensaje. App: `announceForAccessibility` lo lee una vez.
- **Solo en la app.** El háptico por tono y los 6 s de Android.
- **Solo en la web.** La equis, `toast.promise` y `classNames` para cada parte.

## Diferencias con la matriz

Ninguna. Dos fallos de la web, para arreglar aparte:
- Sonner trae sus textos en inglés: la región se llama «Notifications» y la equis «Close toast».
  `ThemaToaster` no pasa `containerAriaLabel` ni `closeButtonAriaLabel`.
- La equis de 28 no lleva `data-slot="button"`: con dedo no llega a 44.

## Dudas abiertas

- `toast.promise` no está en el `toast.ts` de la app. ¿Hace falta o basta con «cargando» y luego el resultado?
