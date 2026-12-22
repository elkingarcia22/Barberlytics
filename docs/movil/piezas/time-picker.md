# TimePicker en móvil

## Pieza web actual

`src/components/date/TimePicker.tsx`. Campo de 40 px (`role="combobox"`) donde se escribe la hora, con
botón de reloj de 40. Abre una `listbox` de 240 px de alto (`max-h-60`) con horas cada 30 minutos por
defecto (`step`), `min`, `max` e `isTimeDisabled` (tachadas). Letra de 16 bajo 1024 px y de 13 encima.
Con dedo, cada opción crece a 44. Once usos en nueve archivos: horario, turnos, bloqueos, lista de espera.

## Cómo lo resuelven otros

### Apple HIG · Pickers
<https://developer.apple.com/design/human-interface-guidelines/pickers>
- Ruedas para la hora; menos detalle en los minutos, con intervalos que dividan 60.

### Material 3 · Time pickers (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/TimePicker.md>
- Esfera o teclado; el formato de 12 o 24 horas sigue al sistema. El título se lee al abrir.

### Expo UI · DateTimePicker
<https://docs.expo.dev/versions/v58.0.0/sdk/ui/drop-in-replacements/datetimepicker/>
- `minuteInterval` no está soportado. En iOS el selector va siempre en línea.

### Ant Design Mobile · DatePicker
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/date-picker/date-picker-date-utils.ts>
- Precisión `minute` y `filter` para quitar las horas que no valen.

## Decisión para Vaho

Cambio la clase. La app usa la lista de Vaho en la hoja de abajo, la misma que la web en pantalla chica.

Por qué: el `step` y las horas bloqueadas son la razón de ser de la pieza en una barbería. El selector de
Expo no tiene intervalo ni horas apagadas, y redondear al soltar (9:10 → 9:15) sorprende. Apple pide justo
lo contrario: dar menos minutos para elegir.

- **Medidas.** Campo de 44 pt (48 dp), letra de 17. Filas de 48 con cifras tabulares.
- **Al tocar.** Un toque abre la hoja ya situada en la hora; tocar una hora elige, vibra y cierra.
- **Estados.** Vacío, con hora, bloqueada con motivo, sin horas, desactivado.
- **Disposición.** Campo en la columna; lista en la hoja a media altura.
- **Lector.** «Apertura, 9:00, botón»; las bloqueadas dicen «no disponible».
- **Solo en la app.** Hoja situada en la hora, vibración, formato según el teléfono.
- **Solo en la web.** Escribir a mano, `size="sm"` y `placeholder`.

## Diferencias con la matriz

Aplicada el 22 dic. La matriz decía «nativa, E, M»; «transforma», E, M: lista propia en hoja, en la app y en la web
chica. Si más adelante Expo admite `minuteInterval`, se puede volver a la rueda del sistema.

## Dudas abiertas

- ¿Con `step` de 15 y sin `min` ni `max` cuesta encontrar la hora entre 96 filas? Se mira en el teléfono.

## Al construirla (22 dic 2026)

- El paso por defecto es 30, como en la web. La lista va por mañana, tarde y noche, y abre en la elegida.
- Una hora guardada fuera del paso (9:10) también sale en la lista.
