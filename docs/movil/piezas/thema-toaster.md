# ThemaToaster en móvil

## Pieza web actual

`src/components/feedback/ThemaToaster.tsx`, sobre Sonner. Una vez en la app. Arriba a la derecha, a
76 px del borde (despeja la cabecera); bajo 1024 px pasa arriba al centro y se cierra deslizando hacia
arriba. Sonner da 356 px de ancho, 4 s de vida y 3 visibles; bajo 600 px ocupa el ancho con 12 px a cada
lado. Botón de cierre de 28 px. La región es `aria-live="polite"`.

En la app existe: `apps/mobile/src/vaho/feedback/ThemaToaster.tsx` y `toast.ts`, con sonner-native arriba
al centro, 3 visibles, deslizar hacia arriba, letra hasta 1,5 veces y radio `xl`. `toast.success` vibra
y lo anuncia; en Android dura 6 s y en iOS 4.

## Cómo lo resuelven otros

### Apple HIG · Feedback
<https://developer.apple.com/design/human-interface-guidelines/feedback>
- Estado de forma pasiva; confirmar solo lo importante. Que llegue con color, texto, sonido y háptico.
- iOS no tiene un aviso pasajero genérico del sistema.

### Material 3 · Snackbar (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Snackbar.md>
- Abajo, una acción como mucho (deshacer, reintentar), se cierra deslizando. Uno a la vez: el nuevo
  quita al anterior. Duraciones corta, larga e indefinida.

### Polaris · Toast
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/deprecated/toast.mdx>
- Mensaje de no más de 3 palabras, sustantivo y verbo («Cliente guardado»). 5 s por defecto. Casi nunca
  para errores: esos van en un banner.

### Ant Design Mobile · Toast
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/toast/index.en.md>
- Uno a la vez, 2 s por defecto y centrado; puede ir arriba o abajo.

## Decisión para Vaho

La matriz acierta: se transforma. Arriba y no abajo como Material, porque abajo están las pestañas y la
barra de acciones.

- **Medidas.** Web: 356 px en escritorio, ancho menos 24 bajo 600 px, cierre de 28. App: a todo el ancho
  dentro del área segura, radio `xl`, título de 17 y la acción en un botón de 44.
- **Al tocar.** Web: clic en ✕ o en la acción; con dedo, deslizar hacia arriba. App: deslizar hacia
  arriba cierra y tocar la acción la hace; vibra por tipo.
- **Estados.** Web: uno, apilados, con acción, con promesa y oscuro. App: lo mismo, más letra grande con
  tope y teclado abierto, que arriba no tapa.
- **Disposición.** Web: arriba a la derecha bajo la cabecera; bajo 1024 px, arriba al centro. App: arriba
  al centro, bajo la isla o la barra de estado, sin esquinas.
- **Lector.** Web: la región viva de Sonner lee el mensaje. App: `announceForAccessibility` lo lee una
  vez, con la descripción.
- **Solo en la app.** El háptico del resultado y los 6 s de Android para quien lee despacio.
- **Solo en la web.** El botón ✕, `topOffset`, `className` y la esquina derecha del escritorio.

## Diferencias con la matriz

Ninguna. Cierro la duda de la ola B: sin ✕ en la app, porque se cierra deslizando. Un aviso con acción
dura 6 s en las dos plataformas para dar tiempo a tocarla.

## Dudas abiertas

- ¿Lo pasamos a la regla de Polaris (mensajes de 3 palabras)? Hoy hay 460 llamadas con textos más largos.
- En la web bajo 1024 px, ¿quitamos también el ✕ para que se vea como la app?
