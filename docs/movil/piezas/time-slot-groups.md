# TimeSlotGroups en móvil

## Pieza web actual

`src/components/scheduling/TimeSlotGroups.tsx`. Las horas por franja (mañana, tarde, noche), cada una
una pastilla `rounded-full` de 36 px de alto y 76 de ancho mínimo (`lg`: 44 × 88), con letra de 14. La
elegida lleva check; cada hora admite caras a la derecha. Sin versión nativa.

## Cómo lo resuelven otros

### Material 3 · Chip (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Chip.md>
- El chip de filtro mide 32 dp de alto, pero su blanco crece a 48 dp (`ensureMinTouchTargetSize`). El
  grupo admite selección única (`singleSelection`).

### Apple HIG · Accessibility
<https://developer.apple.com/design/human-interface-guidelines/accessibility>
- 44 × 44 pt y unos 12 pt de aire entre controles con borde.

### Apple HIG · Pickers
<https://developer.apple.com/design/human-interface-guidelines/pickers>
- Menos precisión en los minutos ayuda: intervalos que dividen la hora, como cada 15.

### Ant Design Mobile · Selector
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/selector/index.en.md>
- Opciones en rejilla con `columns`, marca de elegido (`showCheckMark`) y `multiple`.

## Decisión para Vaho

La matriz acierta: igual.

- **Medidas.** Web: 36 × 76 px, o 44 × 88 con `lg`. App: siempre 44 × 88 pt, con letra de 15 y 8 pt
  de aire.
- **Al tocar.** Web: clic o Intro. App: tocar con háptico `selection`; la elegida vuelve a tocarse sin
  efecto.
- **Estados.** Los dos: elegida con check, apagada y franja vacía sin dibujar. Con letra grande, la app
  pasa de 4 a 3 o 2 por fila.
- **Disposición.** Una sección por franja con su título y las horas envueltas en filas.
- **Lector.** Cada franja es un grupo con nombre. App: cada hora es un radio que dice «10:30 a. m. con
  Emilio, seleccionado».
- **Solo en la app.** El háptico y el motivo de la hora apagada en la pista del lector.
- **Solo en la web.** `size` y el hover.

## Diferencias con la matriz

Ninguna.

## Fallos que vi en la web

- Las pastillas miden 36 px y son `button` sin rol: no reciben el blanco de 44 de `pointer: coarse`.
- La elegida va con `disabled`: el lector la anuncia «atenuada» y el teclado no puede llegar a ella.
- Usa `aria-pressed` en vez de radio: el lector no sabe que es una sola entre varias.

## Dudas abiertas

- ¿La hora apagada se oculta o se tacha en la app? Hoy lo decide quien llama.
