# MonthOccupancyGrid en móvil

## Pieza web actual

`src/components/scheduling/MonthOccupancyGrid.tsx`. El mes en siete columnas y seis semanas. Cada día es
un botón de 104 px de alto como mínimo, con el número en un círculo de 24, el porcentaje en 18, una barra
de 6 px y «12 citas» en 12. Desde el 80 % el número va en naranja. Con el contenedor bajo 480 px la celda
mide unos 48 px y se centra. Tocar un día lleva a la vista Día. Sin versión nativa.

## Cómo lo resuelven otros

### Apple · Calendario de iPhone
<https://support.apple.com/en-asia/guide/iphone/iphfd1054569/13.0/ios>
- En la vista Mes, el botón de lista muestra los eventos del día debajo del mes. Tocar no salta al día.

### Apple HIG · Accessibility
<https://developer.apple.com/design/human-interface-guidelines/accessibility>
- Blancos de 44 × 44 pt. El color no puede ser lo único que cuente algo.

### Material 3 · Date picker (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/DatePicker.md>
- El mes se cambia deslizando de lado; hoy y el elegido tienen estilo propio.

### Ant Design Mobile · CalendarPickerView
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/calendar-picker-view/calendar-picker-view.en.md>
- `renderTop` y `renderBottom` ponen un dato chico arriba y abajo del número. No caben barra y conteo.

## Decisión para Vaho

La matriz acierta: se transforma.

- **Medidas.** App: siete columnas de unos 48 pt y 56 de alto. Solo número (círculo de 28) y porcentaje
  en 13. La barra, el conteo y la marca van en la franja del día elegido.
- **Al tocar.** Tocar un día lo elige con háptico `selection` y abre la franja debajo, con «Ver el día».
  Deslizar de lado cambia de mes.
- **Estados.** Los dos: sin jornada, lleno, hoy, elegido. La app suma cargando y letra grande, que quita
  el porcentaje y deja la franja.
- **Disposición.** El mes arriba y la franja del día debajo, a lo ancho.
- **Lector.** Cada día dice «Martes 15, 82 % ocupado, 12 citas». Lleno se dice con palabra.
- **Solo en la app.** La franja del día y deslizar entre meses.
- **Solo en la web.** La barra y el conteo dentro de la celda, y el hover.

## Diferencias con la matriz

Ninguna en clase. Pido que la web chica también use la franja: hoy salta a la vista Día con un toque.

## Fallos que vi en la web

- `role="grid"` promete moverse con flechas, pero las flechas no hacen nada: cada día es un botón suelto.
- La marca de «día pesado» va fuera del botón con su propio tooltip; con el dedo no se puede leer.
- «Lleno» solo se ve en naranja; el lector no lo dice.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- La celda muestra el porcentaje en tono de aviso desde el 80 %. De 80 a 99 se lee «casi lleno» y con 100, «lleno».
- Deslizar pide `onStep`; las flechas las pone `PeriodStepper`.

## Dudas abiertas

- ¿Se acepta el toque en dos pasos (elegir y luego «Ver el día»)? Viene de la ola E, sin respuesta.
- Los 48 × 56 pt salen de dividir 375 entre siete; no los medí en un teléfono.
