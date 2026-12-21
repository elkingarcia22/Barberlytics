# Ola C · Formularios — investigación

21 dic 2026. Investigación de las 33 piezas de la ola C de `docs/movil/MATRIZ.md`, con el protocolo de
`docs/MOVIL_PLAN.md`. Cubre dos alcances a la vez: la app nativa (React Native + Expo SDK 58,
NativeWind 4, Expo UI, Reanimated 4) y la web por debajo de 1024 px.

Es una **propuesta**. Nada se construye hasta que la revises. Las preguntas abiertas van al final de
cada pieza y, resumidas, en «Preguntas para ti».

Cómo leerla:

- Primero, **las decisiones de la ola**: lo que vale para todos los campos (teclado, validación,
  selects, controles nativos, la web en pantalla chica). Las fichas de las piezas las citan y no las
  repiten.
- Luego **una sección por pieza**, en el orden de construcción.
- Al final, **orden de construcción**, **riesgos** y **fuentes**.

Las cifras de «Uso real» cuentan los usos JSX en `src/` sin la doc, sin pruebas y sin
`src/components` (es decir, pantallas del producto y de la reserva). Se midieron el 21 dic con grep.

---

## Lo que se encontró antes de decidir

1. **Los formularios casi no usan react-hook-form.** Solo 5 pantallas del producto lo usan
   (`CustomerFormDrawer` y cuatro de `features/auth`). El resto lleva estado propio y valida con
   `safeParse` de zod (19 archivos). La pieza móvil tiene que servir a los dos modos.
2. **La guía de formularios ya fija cuándo se valida**: `mode: "onTouched"`, al salir del campo y al
   enviar, nunca mientras se escribe la primera vez (`src/docs/pages/guides/FormulariosPage.tsx`).
   Coincide con Apple (ver «Validación»). Se conserva.
3. **El error de `Field` no se anuncia.** En web se enlaza con `aria-describedby` y solo se lee al
   volver al campo. No hay región viva ni resumen al enviar. Hay que arreglarlo en los dos alcances.
4. **Nadie usa `enterKeyHint`** en la web (0 usos). Por eso el teclado del teléfono nunca dice
   «Siguiente».
5. **`autoComplete="off"` en 100 campos.** Es correcto donde la recepción escribe los datos *de un
   cliente* (el teléfono le ofrecería los suyos). En el login, el perfil propio y la reserva, ahí sí
   conviene el autocompletar del sistema.
6. **`PhoneInput` fuerza `autoComplete="tel-national"`** después de `{...props}`
   (`src/components/forms/PhoneInput.tsx:94-99`): no se puede apagar. En la ficha del cliente, en el
   kiosco o en «Enviar al cliente», el teléfono ofrece el número de quien escribe. Es un error de hoy.
7. **El `Input` web mide 13 px de letra** (`text-[13px]` en `src/components/ui/input.tsx`). Safari en
   iPhone hace zoom al enfocar un campo con letra de menos de 16 px. En pantalla chica, todos los
   campos de Vaho hoy hacen zoom.
8. **Siete piezas no se usan en el producto**: `Slider`, `RangeSlider`, `Toggle`, `InputGroup`,
   `CheckboxCardGroup`, `RadioCardGroup` y `SelectableCard` (0 usos fuera de `src/components`).
   Propuesta: documentar su forma móvil y no construirlas hasta que una pantalla las pida.
9. **Dos alcances de la matriz están mal**: `Stepper` se usa en el cobro, en el alta de equipo y en
   campañas (no solo en la reserva); `Rating` se usa en Satisfacción y en la ficha del cliente.
   Ambas pasan a «plataforma, reserva».

---

## Decisiones de la ola

### 1. El teclado

**Una sola manera de pedir el teclado, con los nombres de la web.** React Native acepta `inputMode`,
`enterKeyHint` y `autoComplete` con los mismos valores que el HTML, y los dos primeros mandan sobre
`keyboardType` y `returnKeyType` ([RN TextInput](https://reactnative.dev/docs/textinput)). Así la
pieza de Vaho tiene **la misma API en web y en móvil** y no se escribe `keyboardType` nunca.

| Dato | `inputMode` | `autoComplete` (dato propio) | `autoComplete` (dato de un cliente) | `autoCapitalize` |
|---|---|---|---|---|
| Nombre | `text` | `given-name` / `family-name` / `name` | `off` | `words` |
| Correo | `email` | `email` | `off` | `none` |
| Teléfono | `tel` | `tel` (iOS y Android) | `off` | — |
| Código de un solo uso | `numeric` | `one-time-code` | — | — |
| Dinero, porcentaje, cantidad | `decimal` | `off` | `off` | — |
| Duración en minutos, cupos | `numeric` | `off` | `off` | — |
| Código postal | `numeric` | `postal-code` | `off` | — |
| Buscar | `search` | `off` | `off` | `none` |
| Nota, comentario | `text` | `off` | `off` | `sentences` |
| Código de referido | `text` | `off` | `off` | `characters` |

- **`textContentType` no se usa.** RN desaconseja usarlo junto a `autoComplete` y, si están los dos,
  manda `textContentType` ([RN TextInput](https://reactnative.dev/docs/textinput)). `autoComplete`
  ya cubre `one-time-code`, `tel`, `email` y `name` en las dos plataformas.
- **Dato propio o de otro.** La regla del punto 5: la pieza no decide sola. `Input`, `PhoneInput` y
  `NumberField` reciben `autoComplete` y el valor por defecto es `off` en la plataforma. La reserva,
  el login y el perfil propio lo encienden.
- **Valores solo de Android** (`sms-otp`, `tel-national`) se usan con `Platform.select` y solo donde
  lo diga la ficha (OTP).

**«Siguiente» entre campos.**

- Cada campo de texto lleva `enterKeyHint="next"` salvo el último, que lleva el verbo del envío
  (`done`, `send` o `go`). Lo pone el formulario, no la pantalla: el `Field` móvil sabe si es el
  último (ver API de `field`).
- Con «Siguiente», `submitBehavior="submit"` para que el teclado no baje y suba entre campos
  ([RN TextInput](https://reactnative.dev/docs/textinput)). En el último, `blurAndSubmit`.
- El orden lo da un registro del formulario (`FormFocusScope`, nuevo, interno): cada campo se apunta
  al montarse y «Siguiente» enfoca el siguiente que esté habilitado y visible.
- **Los teclados numéricos de iPhone no tienen tecla de retorno**, y con `phone-pad`
  `onSubmitEditing` no se llama en iOS ([RN TextInput](https://reactnative.dev/docs/textinput)).
  Por eso hace falta una **barra sobre el teclado** con anterior, siguiente y «Listo»:
  `KeyboardToolbar` de react-native-keyboard-controller, que ordena los campos por el árbol de vistas
  y deja aislar un grupo (`KeyboardToolbar.Group`) dentro de una hoja
  ([KeyboardToolbar](https://kirillzyusko.github.io/react-native-keyboard-controller/docs/api/components/keyboard-toolbar)).
  Se muestra en todo formulario de dos o más campos y siempre que haya un campo numérico.

**Que el teclado no tape el campo.**

| Opción | Lo bueno | Lo malo |
|---|---|---|
| `KeyboardAvoidingView` de RN | Sin dependencia | Expo pide `behavior` en las dos plataformas porque Android va de borde a borde y la ventana ya no se encoge; con `softwareKeyboardLayoutMode: "pan"` y `padding` el campo sube dos veces; bajo una cabecera hay que pasar la altura a mano ([Expo, teclado](https://docs.expo.dev/guides/keyboard-handling/)). No desplaza hasta el campo enfocado. |
| **react-native-keyboard-controller** | `KeyboardAwareScrollView` desplaza solo hasta el campo enfocado; `KeyboardToolbar` y `KeyboardStickyView` resuelven la barra y el pie que sube con el teclado ([Expo, teclado](https://docs.expo.dev/guides/keyboard-handling/)) | Una dependencia nativa más; pide Reanimated (ya está) |

**Decisión: react-native-keyboard-controller**, versión recomendada para SDK 58: 1.22.7, que la
referencia de Expo marca como incluida en Expo Go
([Expo SDK 58, keyboard-controller](https://docs.expo.dev/versions/v58.0.0/sdk/keyboard-controller/)).
Ojo: la guía general de Expo todavía dice que no está en Expo Go. Se comprueba en el vistazo de la
ola A (ver «Riesgos»). Es la misma pieza que necesita `keyboard-footer` en la ola A: **se decide allí
y aquí se usa**; si la ola A ya la eligió, esta ola no añade nada.

- Todo formulario de pantalla o de hoja va dentro de `KeyboardAwareScrollView`.
- El botón principal va en `keyboard-footer` (ola A), que sube pegado al teclado.
- Tocar fuera de un campo baja el teclado (`keyboardShouldPersistTaps="handled"` en el scroll, para
  que un toque en un botón no se pierda).

### 2. Validación y errores

- **El mismo zod.** Los esquemas viven hoy en `src/features/*/types.ts`; en la fase 2 pasan a
  `packages/core`. Web y móvil validan con el mismo archivo. Ningún mensaje se escribe dos veces: el
  esquema devuelve la clave de i18n, como hoy (`message(errors.x?.message)`).
- **react-hook-form sirve en React Native**, pero allí no hay `register`: se usa `Controller`
  ([RHF, React Native](https://react-hook-form.com/get-started#ReactNative)). La raíz ya tiene
  `react-hook-form` 7.75; `apps/mobile` no lo tiene todavía.
- **Cuándo se ve el error**: igual que la guía web, `onTouched`. Apple dice lo mismo: el correo se
  valida al pasar a otro campo; el usuario o la contraseña, antes de salir
  ([HIG, Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields)).
  Después del primer error, se revalida mientras se escribe (para que el error se vaya en cuanto
  está bien).
- **Dónde**: debajo del campo y **en lugar** de la ayuda, nunca las dos. Es lo que ya hace `Field` y
  lo que hacen Material Components en Android (el error reemplaza a la ayuda;
  [MDC Android, TextField](https://github.com/material-components/material-components-android/blob/f394903fd3552f9331bbc772f26be879c9515696/docs/components/TextField.md)).
  El error lleva icono además del color: el color solo no lo distingue todo el mundo.
- **Al enviar con errores**:
  1. Se enfoca el primer campo con error (RHF lo hace con `shouldFocusError` si el `ref` llega al
     `TextInput`; con estado propio, lo hace `FormFocusScope`).
  2. Se anuncia un resumen: «Revisa 2 campos». En la app con
     `AccessibilityInfo.announceForAccessibility`
     ([RN AccessibilityInfo](https://reactnative.dev/docs/accessibilityinfo)); en la web, con una
     región `aria-live="polite"` del formulario.
  3. Háptico `error` (token de `src/lib/haptics/haptics.ts`).
  4. El scroll lleva el campo a la vista (`KeyboardAwareScrollView` lo hace al enfocarlo).
- **El error de un campo se lee con el campo.** En móvil, el `TextInput` recibe
  `accessibilityLabel` = la etiqueta y `accessibilityHint` = el error (o la ayuda). En Android,
  además, el texto del error lleva `accessibilityLiveRegion="polite"` para que TalkBack lo diga al
  aparecer ([RN Accessibility](https://reactnative.dev/docs/accessibility)). iOS no tiene región viva:
  se queda con el anuncio al enviar.
- **Lo que no se pierde**: si el guardado falla, lo escrito se queda (regla de `FormDrawer`). En el
  teléfono, además, si la app pasa a segundo plano, el borrador se queda en memoria mientras la
  pantalla esté montada.

### 3. Selects: menú nativo o pantalla de selección

Apple: lista corta → botón con menú; media o larga → picker; muy larga → lista o tabla, que crece y
puede tener índice ([HIG, Pickers](https://developer.apple.com/design/human-interface-guidelines/pickers)).
Ionic, que resuelve lo mismo en la web móvil, no deja la hoja de acciones con selección múltiple
([Ionic, ion-select](https://ionicframework.com/docs/api/select)).

**El umbral de Vaho** (lo decide la pieza sola a partir de `options`, la pantalla no escribe `if`):

| Caso | En la app | En web, pantalla chica |
|---|---|---|
| 2 a 5 opciones cortas, todas a la vista, cambian una vista | Control segmentado (`segmented-control`) | El mismo, a ancho completo |
| 2 a 5 opciones con explicación | Lista de opciones con marca (`radio-group` / `option-tile`) | Igual |
| **Hasta 7 opciones**, solo texto, sin buscar, una sola | **Menú del sistema** (Picker en menú: SwiftUI `Picker` / Compose `ExposedDropdownMenuBox`) | Hoja de acciones con las opciones y la marca de elegida |
| **8 o más**, o con foto o detalle, o varias | **Pantalla de selección**: se empuja en la pila (o hoja grande si ya se está en una hoja), lista con la marca a la derecha | La misma pantalla, como hoja grande |
| **Más de 10** | La pantalla de selección **con buscador** arriba | Igual |
| Cientos (clientes) | Pantalla de selección que busca en el servidor | Igual |

- **7 y 10** salen de dos datos: Apple pone el límite del segmentado en unas cinco opciones en
  iPhone ([HIG, Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls)),
  y la ficha web de `searchable-select` ya fija el buscador a partir de diez. El 7 es la longitud
  que cabe en un menú del sistema sin desplazarse en un iPhone SE; **se mide en el simulador** y,
  si no cabe, baja.
- **La pantalla de selección es una pieza nueva de la ola**: `selection-screen`. La usan
  `single-select`, `select`, `multi-select`, `searchable-select`, `phone-input` (país) y
  `picker-field`. Se construye una vez.
- **En la pantalla de selección simple, tocar elige y vuelve.** En la múltiple, cada toque marca y
  la cabecera lleva «Listo (3)»; volver con el gesto también guarda (en iOS, el estándar de Ajustes).
- **Háptico `selection`** al cambiar la marca.

### 4. Controles nativos (Expo UI) frente a propios

Expo UI trae tres capas: SwiftUI (`@expo/ui/swift-ui`), Jetpack Compose (`@expo/ui/jetpack-compose`)
y **componentes universales** (`@expo/ui`) que eligen solos el control de cada plataforma y también
funcionan en la web y en Expo Go: `Switch`, `Checkbox`, `Picker`, `Slider`, `TextInput`,
`FieldGroup`, `List`, `BottomSheet`… Todos van dentro de un `Host`
([Expo UI](https://docs.expo.dev/versions/latest/sdk/ui/), [Universal](https://docs.expo.dev/versions/latest/sdk/ui/universal/)).

| Control | Decisión | Con qué | Por qué |
|---|---|---|---|
| Interruptor | **Nativo** | `Switch` universal de `@expo/ui` (SwiftUI `Toggle` / Compose `Switch`) | Es el control que la gente reconoce; trae su háptico y su accesibilidad |
| Slider | **Nativo** | `Slider` universal | Igual. El de dos pulgares no lo da Expo UI (ver `range-slider`) |
| Menú de opciones (≤ 7) | **Nativo** | `Picker` universal, `appearance="menu"` | Menú del sistema en las dos |
| Segmentado | **Nativo** | SwiftUI `Picker` con `pickerStyle('segmented')` / Compose `SegmentedButton` | El universal no tiene segmentado ([Picker universal](https://docs.expo.dev/versions/latest/sdk/ui/universal/picker/)) |
| Color | **Nativo en iOS**, propio en Android | SwiftUI `ColorPicker` | Compose no lo trae en Expo UI |
| Casilla | **Propia** | rn-primitives + `SelectMark` | iOS no tiene casilla: Apple la define solo en macOS ([HIG, Toggles](https://developer.apple.com/design/human-interface-guidelines/toggles)). Vive dentro de filas con foto y texto |
| Radio | **Propio** | rn-primitives + `SelectMark` | Igual: no hay radio en iOS. En Android se imita la fila entera seleccionable de Material |
| Campo de texto | **Propio** (RN `TextInput`) | NativeWind | Necesita el tema, prefijos, el registro de foco y la barra del teclado. `TextInput` ya es el control del sistema por dentro |
| OTP, teléfono, número | **Propios** sobre `TextInput` | — | No existen en el sistema |

- **Un `Host` por control tiene coste.** En una lista de 40 filas no se pone un `Switch` de Expo UI
  por fila sin medir antes. Se mide en la pantalla piloto (ver «Riesgos»).
- **El color del tema** en los nativos se pasa por los modificadores de cada plataforma (`modifiers`
  del universal). Hay que comprobar que el interruptor y el segmentado aceptan el primario de cada
  uno de los 10 temas; si no, se queda el color del sistema (Apple pide no cambiar el verde salvo
  que haga falta, [HIG, Toggles](https://developer.apple.com/design/human-interface-guidelines/toggles)).

### 5. La web en pantalla chica

Todo esto pasa **dentro de las piezas web** por debajo de 1024 px, con el hook único de viewport
compacto que pide el plan (hoy hay varios, entre ellos `useCompactViewport` en
`src/components/action-rail/`).

| Qué | Hoy | En pantalla chica |
|---|---|---|
| Tamaño de letra del campo | 13–14 px: **Safari hace zoom al enfocar** ([CSS-Tricks](https://css-tricks.com/?p=339455), [West Wind](https://weblog.west-wind.com/posts/2023/Apr/17/Preventing-iOS-Textbox-Auto-Zooming-and-ViewPort-Sizing)) | 16 px en `Input`, `Textarea`, `PhoneInput`, `NumberField`, `InputOtp` y buscadores. **No** se quita el zoom del `viewport`: rompe la accesibilidad |
| Teclado | `inputMode` en 3 piezas | `inputMode` en todas según la tabla del punto 1 |
| «Siguiente» | 0 usos de `enterKeyHint` | `enterKeyHint` igual que en la app ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/enterkeyhint)). El paso al siguiente campo lo hace el navegador |
| Fecha y hora | 14 usos de `type="date"`/`"time"` | Se quedan: abren el selector del sistema (ola E) |
| OTP | `autocomplete="one-time-code"` | Igual, más WebOTP en Chrome de Android (ver `input-otp`) |
| Selects | Popover | Hoja de acciones (≤ 7) o pantalla de selección en hoja (8+) |
| Interruptor, casilla | 16–32 px | Mismo dibujo, **blanco táctil de 44 px** (la fila entera) |
| Teclado abierto | — | El pie con el botón principal sube con el teclado (`visualViewport`, pieza `keyboard-footer` de la ola A) y el campo enfocado se desplaza a la vista |
| Errores | Sin anuncio | Resumen en región viva al enviar y foco en el primero, igual que la app |

Lo que el navegador no puede: barra propia sobre el teclado, háptico en iPhone, menú nativo con el
aspecto del sistema (`<select>` sí lo abre, pero no lleva foto ni detalle; ver pregunta abierta en
`select`).

---

## Las piezas

Las 33 de la matriz, más una nueva (`selection-screen`). En cada una, «Tarea en el teléfono» dice
qué rol la usa de pie en la barbería. Las de tarjetas y filas de elegir comparten casi todo: sus
fichas son cortas y remiten a `selectable-row`.

### field

- **Uso real hoy.** 326 usos en 100 archivos. Ajustes de reserva (17), sucursales (15), ficha del
  cliente (12). Es la pieza más usada de la ola.
- **Tarea en el teléfono.** Recepción crea un cliente o una cita con una mano, entre dos cortes. El
  dueño cambia un ajuste desde el sofá. Lo que importa: ver la etiqueta siempre, saber qué falta y
  no perder lo escrito.
- **HIG / Material 3.** Apple: el placeholder desaparece al escribir, así que conviene una etiqueta
  aparte ([HIG, Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields)).
  Material: la ayuda debajo, que el error reemplaza ([M3, Text fields](https://m3.material.io/components/text-fields/guidelines)).
- **Referentes.** Material usa etiqueta flotante dentro del campo (MDC Android). De las apps del
  sector no hay capturas verificadas todavía (ver «Riesgos»): no se citan.
- **Clase.** Igual (confirmada). Etiqueta arriba, campo, ayuda o error. No se adopta la etiqueta
  flotante de Material: la web no la tiene y la misma ficha vale para los dos.
- **API móvil.**

```ts
interface FieldProps {
  label?: string;
  description?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  children: React.ReactElement; // un control por Field, como en web
  // Nuevas en móvil
  layout?: "stacked" | "row"; // "row": etiqueta a la izquierda y control a la derecha (Switch, Checkbox)
  last?: boolean;             // fuerza el fin del orden de foco; si no, lo calcula FormFocusScope
}
// Al hijo le inyecta: accessibilityLabel, accessibilityHint (error ?? description),
// aria-invalid, aria-required, enterKeyHint ("next" o el del envío) y el ref para el foco.
```

- **Estados.** Vacío, con ayuda, con error (borde, icono y texto), deshabilitado, solo lectura,
  enfocado. Letra grande: la etiqueta pasa a varias líneas y nunca se corta. Teclado abierto: el
  campo queda visible sobre el teclado y la barra.
- **Accesibilidad.** La etiqueta no se lee dos veces: el texto visible se oculta del lector y el
  campo lleva `accessibilityLabel`. «Obligatorio» se dice con palabra, no con el asterisco (hoy el
  asterisco ya va con `aria-hidden`). Tocar la etiqueta enfoca el campo.
- **Tacto.** El error entra con un fundido corto (`motion` de los tokens); con reducir movimiento,
  aparece sin animar. Sin háptico por campo; el háptico es del envío.
- **iOS vs Android.** Igual en los dos.
- **Web en pantalla chica.** Igual. Se añade la región viva del formulario y el foco al primer error.
- **Preguntas abiertas.** ¿Arreglamos ya en web el anuncio del error (punto 3), o se espera a que la
  web en pantalla chica lo pida?

### input

- **Uso real hoy.** 150 usos en 73 archivos; ficha del cliente (10), sucursales (7), perfil (6).
- **Tarea en el teléfono.** Escribir nombre, correo, código de referido. Rápido y sin errores de
  teclado.
- **HIG / Material 3.** Teclado adecuado al dato, botón de borrar al final del campo, campo seguro
  para contraseñas ([HIG, Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields));
  [M3, Text fields](https://m3.material.io/components/text-fields/overview).
- **Referentes.** El autocompletar del sistema (nombre, correo, teléfono) que ofrecen iOS y Android
  sobre el teclado cuando el campo lo declara ([RN TextInput](https://reactnative.dev/docs/textinput)).
- **Clase.** Igual (confirmada), con 44 pt / 48 dp de alto en móvil (40 px en web) y letra de 16.
- **API móvil.**

```ts
interface InputProps {
  value?: string;
  defaultValue?: string;
  onChangeText?: (text: string) => void; // en móvil; onChange queda solo en web
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  "aria-invalid"?: boolean;
  // Iguales a web y obligatorias de pensar
  inputMode?: "text" | "email" | "tel" | "numeric" | "decimal" | "search" | "url";
  autoComplete?: string;        // "off" por defecto en la plataforma
  enterKeyHint?: "next" | "done" | "send" | "go" | "search"; // si no, lo pone Field
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  // Nuevas en móvil
  clearable?: boolean;          // botón de borrar al final mientras se edita
  secure?: boolean;             // contraseña (secureTextEntry)
  onSubmitEditing?: () => void;
}
// Fuera en móvil: type (se expresa con inputMode/secure), los estilos de file.
```

- **Estados.** Vacío, escrito, enfocado, error, deshabilitado, solo lectura, letra grande (el alto
  crece con la letra, no se corta), oscuro.
- **Accesibilidad.** Lo pone `Field`. Sin `Field`, `aria-label` obligatorio (el check lo vigila).
  Botón de borrar con nombre «Borrar».
- **Tacto.** Sin háptico. El cursor y la selección son los del sistema.
- **iOS vs Android.** Igual. En Android, `returnKeyLabel` existe como alternativa, pero
  `enterKeyHint` basta ([RN TextInput](https://reactnative.dev/docs/textinput)).
- **Web en pantalla chica.** 16 px, `inputMode` y `enterKeyHint` según la tabla.
- **Preguntas abiertas.** ¿`clearable` encendido por defecto en buscadores y apagado en el resto?

### label

- **Uso real hoy.** 10 usos sueltos (login, filtros del historial). Casi siempre lo pone `Field`.
- **Tarea en el teléfono.** Nombrar un control que no está en `Field`.
- **HIG / Material 3.** Etiqueta cerca de su campo y separada del siguiente
  ([HIG, Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields)).
- **Referentes.** —
- **Clase.** Igual (confirmada).
- **API móvil.** `{ children: string; nativeID?: string; onPress?: () => void }`. No hay `htmlFor`:
  el control apunta a la etiqueta con `aria-labelledby={nativeID}`.
- **Estados.** Normal, deshabilitado, letra grande.
- **Accesibilidad.** Si el control ya la nombra, la etiqueta se oculta al lector para no leerla dos
  veces.
- **Tacto.** Tocarla enfoca o cambia su control.
- **iOS vs Android.** Igual.
- **Web en pantalla chica.** Igual.
- **Preguntas abiertas.** —

### textarea

- **Uso real hoy.** 40 usos en 38 archivos: notas, quejas, disputas de pago, cierre de caja.
- **Tarea en el teléfono.** Dejar una nota de la cita o del cliente. A menudo con dictado.
- **HIG / Material 3.** [HIG, Text views](https://developer.apple.com/design/human-interface-guidelines/text-views);
  [M3, Text fields](https://m3.material.io/components/text-fields/overview) (multilínea).
- **Referentes.** —
- **Clase.** Igual (confirmada). **Crece con el texto** hasta un máximo y luego desplaza dentro.
- **API móvil.**

```ts
interface TextareaProps extends Omit<InputProps, "inputMode" | "secure" | "clearable"> {
  minRows?: number;   // 3 por defecto (en web, 120 px de alto mínimo)
  maxRows?: number;   // 8 por defecto; luego desplaza
  maxLength?: number; // con contador visible cuando faltan 20
}
// Retorno = salto de línea (submitBehavior "newline"); por eso «Siguiente» va en la barra del teclado.
```

- **Estados.** Vacío, crece, llega al máximo, error, contador cerca del límite, letra grande.
- **Accesibilidad.** El contador se anuncia solo al acercarse al límite, no en cada letra.
- **Tacto.** Sin háptico.
- **iOS vs Android.** Igual.
- **Web en pantalla chica.** Crece con `field-sizing: content` donde exista y, si no, con su altura
  calculada. 16 px.
- **Preguntas abiertas.** —

### number-field

- **Uso real hoy.** 84 usos en 41 archivos: ajustes de reserva (8), compensación (6), servicios (6).
  Precios, minutos, porcentajes, cupos.
- **Tarea en el teléfono.** Cambiar la duración de un servicio o una comisión. Casi siempre ±1 o
  ±5; a veces escribir el número entero.
- **HIG / Material 3.** Teclado numérico para números
  ([HIG, Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields)).
  Apple tiene un control de − y + propio
  ([HIG, Steppers](https://developer.apple.com/design/human-interface-guidelines/steppers)); Expo UI
  no lo trae en su lista de SwiftUI ([Expo UI SwiftUI](https://docs.expo.dev/versions/latest/sdk/ui/swift-ui/)).
- **Referentes.** —
- **Clase.** Se transforma (confirmada). Campo con teclado numérico y **− y + de 44 pt** a los lados.
- **API móvil.**

```ts
interface NumberFieldProps {
  value?: number | null;
  defaultValue?: number;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  prefix?: React.ReactNode;  // "$"
  suffix?: React.ReactNode;  // "min", "%"
  disabled?: boolean;
  readOnly?: boolean;
  "aria-label"?: string;
  // Cambia en móvil
  stepper?: "sides" | "none"; // "inline" (flechas pequeñas) no existe en móvil: blanco táctil insuficiente
  // Nueva en móvil
  repeatOnHold?: boolean;     // mantener pulsado + repite; true por defecto
}
// inputMode: "decimal" si precision > 0, si no "numeric". Fuera: size "sm" (en móvil hay un solo alto).
```

- **Estados.** Vacío, en el mínimo (− apagado), en el máximo (+ apagado), error, solo lectura, letra
  grande (los botones crecen con el campo).
- **Accesibilidad.** El campo es `adjustable`: VoiceOver sube y baja con deslizar arriba/abajo
  (`accessibilityActions` increment/decrement; [RN Accessibility](https://reactnative.dev/docs/accessibility)).
  Los botones dicen «Sumar 5 minutos» / «Restar 5 minutos».
- **Tacto.** Háptico `selection` en cada paso y `warning` al tocar el límite. Mantener pulsado
  repite y acelera.
- **iOS vs Android.** El teclado `decimal` de iPhone no tiene retorno: la barra del teclado lo
  cubre. La coma o el punto decimal los pone la región del teléfono; el valor se lee con el
  formateador de i18n, no con `parseFloat`.
- **Web en pantalla chica.** Igual: `inputMode` ya está; botones a 44 px.
- **Preguntas abiertas.** ¿El dinero se escribe como cajero (los dígitos entran por la derecha:
  1 → 0,01) o como número normal? Hoy la web usa lo segundo.

### phone-input

- **Uso real hoy.** 18 usos en 17 archivos: login, alta, ficha del cliente, kiosco, enviar recibo,
  reserva (identidad, regalo, perfil). 22 países.
- **Tarea en el teléfono.** El cliente escribe el suyo en la reserva (autocompletar). Recepción
  escribe el de otro (sin autocompletar).
- **HIG / Material 3.** Teclado de teléfono
  ([HIG, Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields)).
  Lista de países ordenada y predecible, por ejemplo alfabética
  ([HIG, Pickers](https://developer.apple.com/design/human-interface-guidelines/pickers)).
- **Referentes.** —
- **Clase.** Se transforma (confirmada). Prefijo con bandera a la izquierda que abre la pantalla de
  selección con buscador; número a la derecha con teclado de teléfono.
- **API móvil.**

```ts
interface PhoneInputProps {
  value?: string;                       // E.164, igual que web
  onValueChange?: (e164: string) => void;
  defaultCountry?: CountryCode;         // si falta: región del teléfono (expo-localization), luego "CO"
  countries?: readonly Country[];
  placeholder?: string;
  disabled?: boolean;
  // Cambia: hoy está forzado a "tel-national" y no se puede apagar
  autoComplete?: "tel" | "off";         // "off" por defecto en la plataforma; "tel" en reserva y login
}
```

- **Estados.** Vacío, escribiendo (agrupado «300 123 4567»), completo, incompleto al salir (error),
  país cambiado, pegar un número con prefijo (se reconoce el país), deshabilitado.
- **Accesibilidad.** El botón del país dice «País: Colombia, +57. Cambiar». El número se lee por
  grupos.
- **Tacto.** Háptico `selection` al elegir país.
- **iOS vs Android.** En iPhone el teclado `tel` no tiene retorno y `onSubmitEditing` no se llama:
  la barra del teclado da «Siguiente» ([RN TextInput](https://reactnative.dev/docs/textinput)).
- **Web en pantalla chica.** País en la pantalla de selección en hoja. **Arreglo web también**:
  `autoComplete` deja de ir después de `{...props}`.
- **Preguntas abiertas.** ¿El país por defecto sale de la región del teléfono o de la sucursal?
  Propuesta: de la sucursal en la plataforma y del teléfono en la reserva.

### input-otp

- **Uso real hoy.** 7 usos: login, cuenta bloqueada, ajustes de acceso y cuatro de la reserva.
- **Tarea en el teléfono.** Llega el SMS y el código tiene que entrar solo.
- **HIG / Material 3.** El tipo de contenido de código de un solo uso deja que el teclado ofrezca el
  código del SMS ([RN TextInput](https://reactnative.dev/docs/textinput), `one-time-code`).
- **Referentes.** WebOTP en Chrome de Android y `autocomplete="one-time-code"` en Safari
  ([Chrome, WebOTP](https://developer.chrome.com/docs/identity/web-apis/web-otp)).
- **Clase.** Igual (confirmada), con un cambio por dentro: **un solo `TextInput` invisible** que
  recibe todo y las celdas solo dibujan. En web cada celda es un `input`; en móvil eso rompe el
  autocompletar (el sistema rellena un campo, no seis).
- **API móvil.**

```ts
interface InputOtpProps {
  length?: number;                     // 6
  value?: string;
  onChange?: (value: string) => void;
  onComplete?: (value: string) => void; // envía solo al completarse
  mask?: boolean;
  groups?: number[];                   // [3, 3]
  type?: "numeric" | "alphanumeric";
  disabled?: boolean;
  autoFocus?: boolean;                 // true por defecto en móvil
  "aria-label"?: string;
}
// Por dentro: autoComplete Platform.select({ ios: "one-time-code", android: "sms-otp" }),
// inputMode "numeric", maxLength = length.
```

- **Estados.** Vacío con la primera celda activa, escribiendo, completo (envía), código incorrecto
  (las celdas tiemblan y se vacían), reenviar con cuenta atrás, deshabilitado mientras verifica.
- **Accesibilidad.** Se lee como un solo campo: «Código de verificación, 6 dígitos, 4 escritos». Al
  fallar, anuncio «Código incorrecto».
- **Tacto.** Háptico `success` al verificar; `error` al fallar. El temblor se apaga con reducir
  movimiento.
- **iOS vs Android.** iOS ofrece el código sobre el teclado. En Android, `sms-otp` es valor solo de
  Android ([RN TextInput](https://reactnative.dev/docs/textinput)); la sugerencia la da el teclado.
- **Web en pantalla chica.** Igual que hoy (`one-time-code`), más WebOTP en Chrome de Android si el
  SMS termina con `@dominio #código` ([Chrome, WebOTP](https://developer.chrome.com/docs/identity/web-apis/web-otp)).
- **Preguntas abiertas.** ¿Se puede cambiar el texto del SMS para que acabe en `@dash.barberlytics.com #123456`?
  Lo pide WebOTP. ¿Merece la pena el SMS Retriever de Android (un módulo nativo y un hash en el SMS)?
  Propuesta: no por ahora.

### switch

- **Uso real hoy.** 33 usos en 26 archivos (más 8 `SettingsSwitch`): saldo a favor en el cobro,
  turnos, cierres, ajustes.
- **Tarea en el teléfono.** Encender o apagar algo que se aplica al momento.
- **HIG / Material 3.** En iOS, el interruptor va **solo en una fila de lista**; fuera de una lista,
  un botón de dos estados ([HIG, Toggles](https://developer.apple.com/design/human-interface-guidelines/toggles)).
  [M3, Switch](https://m3.material.io/components/switch/guidelines).
- **Referentes.** — (sin capturas verificadas).
- **Clase.** Nativa del sistema (confirmada). `Switch` universal de Expo UI
  ([Switch universal](https://docs.expo.dev/versions/latest/sdk/ui/universal/switch/)).
- **API móvil.**

```ts
interface SwitchProps {
  checked: boolean;                          // en Expo UI se llama value: lo traduce Vaho
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;                            // nueva: la fila entera con su texto (Expo UI lo trae)
  description?: string;
  pending?: boolean;                         // nueva: guardando en el servidor; no se puede tocar
}
// Fuera: size "sm" (el sistema tiene un tamaño), aria-invalid (un interruptor no tiene error).
```

- **Estados.** Encendido, apagado, deshabilitado, guardando (si falla, vuelve y avisa), letra grande.
- **Accesibilidad.** Lo trae el control del sistema. La fila entera es el blanco táctil.
- **Tacto.** El háptico lo da el sistema; Vaho no añade otro.
- **iOS vs Android.** El dibujo es el de cada sistema (verde en iOS, Material en Android) salvo que
  el tema se pueda aplicar (ver «Riesgos»).
- **Web en pantalla chica.** El Switch de hoy con la fila entera de 44 px como blanco táctil.
- **Preguntas abiertas.** ¿Interruptor con el color del tema o el del sistema? Apple recomienda el
  del sistema salvo necesidad.

### checkbox

- **Uso real hoy.** 15 archivos del producto (cierre de caja, reglas de nivel, guías de ayuda) y 14
  dentro de otras piezas (selección de filas, filtros).
- **Tarea en el teléfono.** Marcar varias cosas de una lista o aceptar algo.
- **HIG / Material 3.** iOS no tiene casilla: es estilo de macOS
  ([HIG, Toggles](https://developer.apple.com/design/human-interface-guidelines/toggles)). Android
  sí, con estado indeterminado (`TriStateCheckbox`) ([Compose, Checkbox](https://developer.android.com/develop/ui/compose/components/checkbox)).
- **Referentes.** — (sin capturas verificadas).
- **Clase.** Se transforma (confirmada) **con una corrección**: no se usa la casilla de Material en
  Android. Se usa la misma `SelectMark` en los dos, porque iOS no tiene casilla nativa y las
  casillas de Vaho viven en filas con foto y texto. Dibujo de 24, fila de 44 pt / 48 dp.
- **API móvil.**

```ts
interface CheckboxProps {
  checked?: boolean | "indeterminate";
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean | "indeterminate") => void;
  disabled?: boolean;
  required?: boolean;
  "aria-invalid"?: boolean;
  label?: string;          // nueva: con texto, toda la fila es el blanco táctil
  description?: string;
}
// Fuera: name/value (no hay formulario nativo del DOM).
```

- **Estados.** Sin marcar, marcada, indeterminada, deshabilitada, error («Acepta los términos»).
- **Accesibilidad.** `role="checkbox"` con `checked: "mixed"` para la indeterminada
  ([RN Accessibility](https://reactnative.dev/docs/accessibility)).
- **Tacto.** Háptico `selection`. La marca entra con un trazo corto; sin él con reducir movimiento.
- **iOS vs Android.** Igual en los dos (decisión de arriba).
- **Web en pantalla chica.** La de hoy, con fila de 44 px.
- **Preguntas abiertas.** ¿Te convence la misma marca en las dos, o prefieres la casilla Material en
  Android aunque iOS quede distinto?

### radio-group

- **Uso real hoy.** 1 uso (editor de turnos). Las elecciones únicas del producto se hacen casi
  siempre con `SegmentedControl`, `CardSelection` u `OptionTile`.
- **Tarea en el teléfono.** Elegir una entre pocas opciones con texto.
- **HIG / Material 3.** iOS no tiene radio (solo macOS,
  [HIG, Toggles](https://developer.apple.com/design/human-interface-guidelines/toggles)). Material:
  **la fila entera es seleccionable** y el grupo se marca para el lector
  ([Compose, Radio button](https://developer.android.com/develop/ui/compose/components/radio-button)).
- **Referentes.** — (sin capturas verificadas).
- **Clase.** Se transforma (confirmada). Lista de filas con `SelectMark` radio; en iOS el check a la
  derecha, en Android el círculo a la izquierda (`markPosition`).
- **API móvil.**

```ts
interface RadioGroupProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  options: { value: string; label: string; description?: string; disabled?: boolean }[]; // nueva: en móvil se pasan datos, no hijos
  "aria-label": string;
}
// Fuera: orientation (en el teléfono siempre vertical).
```

- **Estados.** Ninguna elegida, una elegida, opción apagada, error.
- **Accesibilidad.** Contenedor `radiogroup`, filas `radio` con `checked`.
- **Tacto.** Háptico `selection`.
- **iOS vs Android.** Lugar de la marca (arriba).
- **Web en pantalla chica.** Igual que la app.
- **Preguntas abiertas.** ¿Marca a la derecha en iOS y a la izquierda en Android, o en el mismo
  lado en las dos para que la doc enseñe una sola?

### segmented-control

- **Uso real hoy.** 31 usos en 25 archivos: opciones del calendario, cobro (cuenta y pago),
  reembolso, ausencias, turnos, reserva. Ninguno usa la variante `underline`.
- **Tarea en el teléfono.** Cambiar de vista o de modo con el pulgar (día/semana, efectivo/tarjeta).
- **HIG / Material 3.** Hasta unas **cinco** opciones en iPhone, del mismo ancho, texto o iconos
  pero no mezclados, y nunca acciones dentro de un control de selección
  ([HIG, Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls)).
  Material: botón segmentado de una o varias opciones; con más de cinco, chips
  ([Compose, Segmented button](https://developer.android.com/develop/ui/compose/components/segmented-button)).
- **Referentes.** — (sin capturas verificadas).
- **Clase.** Nativa del sistema (confirmada). iOS: SwiftUI `Picker` con `pickerStyle('segmented')`
  ([Expo UI Picker](https://docs.expo.dev/versions/latest/sdk/ui/swift-ui/picker/)). Android:
  `SegmentedButton` de Expo UI ([Expo UI Compose](https://docs.expo.dev/versions/latest/sdk/ui/jetpack-compose/)).
- **API móvil.**

```ts
interface SegmentedControlProps {
  options: { value: string; label: string; icon?: IconConcept; disabled?: boolean }[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  label?: string;
  description?: string;
  ariaLabel?: string;
}
// Fuera: variant (el sistema tiene uno), size, fullWidth (siempre a ancho completo), error.
// Más de 5 opciones: el check de Vaho falla y propone single-select.
```

- **Estados.** Una elegida, opción apagada, letra grande (el texto se recorta: hay que medirlo con
  las etiquetas reales en español, que son largas), oscuro.
- **Accesibilidad.** La da el sistema.
- **Tacto.** Háptico del sistema.
- **iOS vs Android.** Android muestra un check en la opción elegida y bordes; iOS una píldora. Es lo
  esperado en cada uno.
- **Web en pantalla chica.** El de hoy a ancho completo; con más de 5 opciones, el check avisa.
- **Preguntas abiertas.** ¿Quitamos `underline` del catálogo (0 usos)? Parece una pestaña, no un
  segmentado.

### toggle-group

- **Uso real hoy.** 3 usos (encuesta, momentos y seguimiento). Todos de una sola opción.
- **Tarea en el teléfono.** Lo mismo que un segmentado.
- **HIG / Material 3.** Igual que `segmented-control`; la variante múltiple es el botón segmentado
  de varias opciones de Material ([Compose, Segmented button](https://developer.android.com/develop/ui/compose/components/segmented-button)).
- **Referentes.** —
- **Clase.** Se transforma (confirmada). `type="single"` → `segmented-control`. `type="multiple"` →
  chips de filtro (ola D), porque iOS no tiene segmentado múltiple.
- **API móvil.** La de web; por dentro delega. En `single`, tocar el activo **no** lo apaga en
  móvil (la trampa de la ficha web desaparece).
- **Estados / Accesibilidad / Tacto.** Los de `segmented-control`.
- **iOS vs Android.** Ver `segmented-control`.
- **Web en pantalla chica.** Igual que la app.
- **Preguntas abiertas.** ¿Migramos los 3 usos a `SegmentedControl` y dejamos `toggle-group` solo
  para barras de formato?

### toggle

- **Uso real hoy.** 0 usos en el producto.
- **Tarea en el teléfono.** Fijar, mostrar u ocultar, en una barra.
- **HIG / Material 3.** Fuera de una lista, en iOS, el interruptor se hace con un botón que cambia de
  fondo ([HIG, Toggles](https://developer.apple.com/design/human-interface-guidelines/toggles)).
  Compose trae `ToggleButton` en Expo UI ([Expo UI Compose](https://docs.expo.dev/versions/latest/sdk/ui/jetpack-compose/)).
- **Referentes.** El filtro de llamadas perdidas del Teléfono de iOS (ejemplo de la HIG).
- **Clase.** Igual (confirmada). Botón de icono de Vaho con estado `pressed`.
- **API móvil.** `{ pressed, onPressedChange, disabled, "aria-label", icon }`. Fuera: `variant`, `size`.
- **Estados.** Activo, inactivo, apagado.
- **Accesibilidad.** `role="togglebutton"` con `checked`
  ([RN Accessibility](https://reactnative.dev/docs/accessibility)).
- **Tacto.** Háptico `tap`.
- **iOS vs Android.** Igual.
- **Web en pantalla chica.** Igual, blanco de 44.
- **Preguntas abiertas.** No construir hasta que una pantalla lo pida.

### slider

- **Uso real hoy.** 0 usos en el producto (3 dentro de otras piezas).
- **Tarea en el teléfono.** Ajustar un valor aproximado (intensidad, rango de precio).
- **HIG / Material 3.** Etiqueta, mínimo a la izquierda y máximo a la derecha, valor en vivo
  ([HIG, Sliders](https://developer.apple.com/design/human-interface-guidelines/sliders));
  [Compose, Slider](https://developer.android.com/develop/ui/compose/components/slider).
- **Referentes.** —
- **Clase.** Nativa del sistema (confirmada). `Slider` universal de Expo UI
  ([Slider universal](https://docs.expo.dev/versions/latest/sdk/ui/universal/slider/)).
- **API móvil.**

```ts
interface SliderProps {
  value: number;                         // en móvil un solo pulgar; el rango es range-slider
  onValueChange: (value: number) => void;
  onValueCommit?: (value: number) => void; // al soltar (onValueChangeFinished en Compose)
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  "aria-label": string;
  formatValue?: (value: number) => string;
}
// Fuera: orientation vertical, minStepsBetweenThumbs, thumbLabels.
```

- **Estados.** Arrastrando, en un extremo, apagado.
- **Accesibilidad.** Del sistema (ajustable con deslizar arriba/abajo).
- **Tacto.** Háptico del sistema en los pasos.
- **iOS vs Android.** Del sistema.
- **Web en pantalla chica.** El Slider de hoy con pulgar de 28 px y blanco de 44.
- **Preguntas abiertas.** No construir hasta que una pantalla lo pida.

### range-slider

- **Uso real hoy.** 0 usos.
- **Tarea en el teléfono.** Acotar un rango (precio de un filtro).
- **HIG / Material 3.** Compose tiene `RangeSlider`
  ([Compose, Slider](https://developer.android.com/develop/ui/compose/components/slider)); SwiftUI
  no tiene uno de dos pulgares en la lista de Expo UI, y el `Slider` de Compose de Expo UI tampoco
  (solo `lowerLimit` / `upperLimit`, [Expo UI Compose Slider](https://docs.expo.dev/versions/latest/sdk/ui/jetpack-compose/slider/)).
- **Referentes.** —
- **Clase.** Se transforma (confirmada). **Propio**, con Gesture Handler y Reanimated: dos pulgares
  de 28 con blanco de 44.
- **API móvil.** La de web: `value: [number, number]`, `onChange`, `onValueCommit` (nueva), `min`,
  `max`, `step`, `label`, `valueFormatter`.
- **Estados.** Pulgares juntos (el que se toca es el último movido), extremos, apagado.
- **Accesibilidad.** Cada pulgar es un `adjustable` aparte: «Mínimo, 20 000» y «Máximo, 80 000».
  Alternativa sin gesto: tocar el valor abre dos `number-field`.
- **Tacto.** Háptico `selection` en cada paso.
- **iOS vs Android.** Igual.
- **Web en pantalla chica.** El de hoy con pulgares más grandes.
- **Preguntas abiertas.** No construir hasta que un filtro lo pida.

### color-picker

- **Uso real hoy.** 2 usos, ambos en el editor del tema «Personalizado».
- **Tarea en el teléfono.** El dueño ajusta el color de su marca. Rara vez.
- **HIG / Material 3.** Apple recomienda el selector del sistema: es familiar y guarda los colores
  de la persona entre apps ([HIG, Color wells](https://developer.apple.com/design/human-interface-guidelines/color-wells)).
  Material 3 no tiene selector de color.
- **Referentes.** —
- **Clase.** Nativa del sistema (confirmada): SwiftUI `ColorPicker` con `selection` en HEX
  ([Expo UI ColorPicker](https://docs.expo.dev/versions/latest/sdk/ui/swift-ui/colorpicker/)).
  Android: el ColorPicker de Vaho portado (área, matiz y HEX) en una hoja.
- **API móvil.** La de web (`value`, `onChange`, `label`, `swatches`). Las muestras sugeridas (los
  colores del logo) van como fila de Vaho encima del selector, porque el del sistema no las acepta.
- **Estados.** Color elegido, muestra sugerida elegida, HEX mal escrito, contraste bajo (aviso).
- **Accesibilidad.** El nombre del color se lee («Azul, #1E40AF»), no solo el HEX.
- **Tacto.** Háptico `selection` al tocar una muestra.
- **iOS vs Android.** Del sistema en iOS, propio en Android.
- **Web en pantalla chica.** El de hoy, en una hoja.
- **Preguntas abiertas.** ¿Hace falta en el teléfono? El editor de tema podría quedarse solo en web.

### rating

- **Uso real hoy.** 14 usos en 10 archivos. **Casi todos de solo lectura** (Satisfacción, ficha del
  cliente); editable en la reserva (reseña) y en quejas. Corrige el alcance: plataforma y reserva.
- **Tarea en el teléfono.** El cliente puntúa al salir. El dueño lee la puntuación.
- **HIG / Material 3.** No hay control de estrellas en ninguno de los dos.
- **Referentes.** —
- **Clase.** Igual (confirmada). Estrellas de 32 con blanco de 44 cuando es editable.
- **API móvil.** La de web. `size` pasa a `"sm" | "lg"` (lg para editar). Nueva: deslizar el dedo
  por las estrellas elige.
- **Estados.** Vacía, elegida, media estrella (solo lectura), solo lectura, apagada.
- **Accesibilidad.** Editable: `adjustable` («3 de 5 estrellas»). Solo lectura: imagen con texto.
- **Tacto.** Háptico `selection` en cada estrella al deslizar; `success` al enviar la reseña.
- **iOS vs Android.** Igual.
- **Web en pantalla chica.** Igual, con estrellas grandes.
- **Preguntas abiertas.** —

### selection-screen (nueva)

- **Uso real hoy.** No existe. La necesitan 6 piezas de esta ola.
- **Tarea en el teléfono.** Elegir un barbero, un servicio, un país o un cliente entre muchos.
- **HIG / Material 3.** Lista muy larga → lista o tabla con índice
  ([HIG, Pickers](https://developer.apple.com/design/human-interface-guidelines/pickers)).
- **Referentes.** — (sin capturas verificadas).
- **Clase.** Solo móvil (nueva). En la web en pantalla chica, la misma hecha con la hoja.
- **API móvil.**

```ts
interface SelectionScreenProps<T extends string> {
  title: string;
  options: { value: T; label: string; detail?: string; leading?: React.ReactNode; disabled?: boolean; section?: string }[];
  mode: "single" | "multiple";
  value: T | T[] | null;
  onChange: (value: T | T[]) => void;   // single: elige y cierra
  search?: { placeholder: string; empty: string; remote?: (query: string) => Promise<unknown> };
  create?: { label: (text: string) => string; onCreate: (text: string) => T | null }; // MultiSelect.onCreate
  presentation?: "push" | "sheet";       // por defecto: push en la pila; sheet si ya está en una hoja
}
```

- **Estados.** Cargando (skeleton de filas), vacía, sin resultados, error con reintentar, sin
  conexión (enseña lo cargado), muchas (lista virtualizada), letra grande.
- **Accesibilidad.** El buscador recibe el foco solo si hay más de 10. Cada fila dice si está
  elegida. «Listo (3)» dice cuántas.
- **Tacto.** Háptico `selection` al marcar. Volver con el gesto guarda en la múltiple.
- **iOS vs Android.** iOS: se empuja con la cabecera grande y el buscador nativo (ola D,
  `search-field`). Android: pantalla con la barra superior y búsqueda arriba.
- **Web en pantalla chica.** Hoja grande con la misma lista.
- **Preguntas abiertas.** —

### select

- **Uso real hoy.** 69 usos en 47 archivos: sucursales (6), reserva (4), transacciones (3). Las
  opciones casi siempre salen de un `.map`: no se sabe cuántas son hasta ejecutar.
- **Tarea en el teléfono.** Elegir sucursal, tipo, motivo.
- **HIG / Material 3.** Lista corta → menú; larga → lista
  ([HIG, Pickers](https://developer.apple.com/design/human-interface-guidelines/pickers)). Material:
  menú anclado al campo (`ExposedDropdownMenuBox`; [Compose, Menus](https://developer.android.com/develop/ui/compose/components/menu)).
- **Referentes.** Ionic elige entre alerta, hoja de acciones, popover y modal para lo mismo
  ([Ionic, ion-select](https://ionicframework.com/docs/api/select)).
- **Clase.** Se transforma (confirmada). Umbral de la decisión 3: menú del sistema hasta 7,
  `selection-screen` desde 8.
- **API móvil.** Compuesta como web (`Select`, `SelectTrigger`, `SelectItem`…) para no reescribir
  las 69 pantallas; por dentro cuenta los `SelectItem` y elige la forma.

```ts
interface SelectProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  // Nueva en móvil (rara vez): forzar la forma
  presentation?: "auto" | "menu" | "screen";
}
// Fuera: size, position, collisionPadding (los decide el sistema).
```

- **Estados.** Sin elegir (placeholder), elegido, apagado, error, opciones cargando.
- **Accesibilidad.** El disparador es `combobox` con el valor elegido. El menú es del sistema.
- **Tacto.** Háptico `selection` al elegir.
- **iOS vs Android.** Menú: UIMenu en iOS, menú Material anclado en Android.
- **Web en pantalla chica.** Hoja de acciones (≤ 7) o hoja grande con la lista (8+).
- **Preguntas abiertas.** En la web en pantalla chica, ¿hoja de Vaho o `<select>` nativo, que abre
  la rueda del sistema en iPhone? El nativo es más del teléfono pero no lleva icono ni detalle.
  Propuesta: hoja de Vaho, para que se vea igual que la app.

### single-select

- **Uso real hoy.** 21 usos en 13 archivos: seguimiento (3), filtros de Satisfacción (2), filtros de
  visitas (2).
- **Tarea en el teléfono.** Elegir un valor de filtro o de formulario.
- **HIG / Material 3.** Como `select`.
- **Referentes.** —
- **Clase.** Se transforma (confirmada). Igual que `select`; corrige la trampa de web: **el buscador
  solo sale con más de 10 opciones**.
- **API móvil.** La de web (`options`, `value`, `onValueChange`, `placeholder`, `searchPlaceholder`,
  `emptyMessage`, `disabled`, `aria-label`) más `presentation?: "auto" | "menu" | "screen"`.
- **Estados / Accesibilidad / Tacto.** Los de `select`.
- **iOS vs Android.** Como `select`.
- **Web en pantalla chica.** Como `select`.
- **Preguntas abiertas.** ¿Fusionamos `single-select` y `select` en móvil? Hoy son dos pieles de lo
  mismo; en el teléfono las dos acaban en el mismo menú.

### searchable-select

- **Uso real hoy.** 5 usos: lista de espera (2), fila sin cita del kiosco, cuentas del cobro.
- **Tarea en el teléfono.** Buscar un cliente o un servicio sabiendo el nombre.
- **HIG / Material 3.** Lista con búsqueda ([HIG, Pickers](https://developer.apple.com/design/human-interface-guidelines/pickers)).
- **Referentes.** —
- **Clase.** Se transforma (confirmada). Siempre `selection-screen` con buscador enfocado.
- **API móvil.** La de web más `search.remote` (la ficha web avisa: con miles, buscar en servidor).
- **Estados.** Los de `selection-screen`.
- **Accesibilidad.** El foco cae en el buscador al abrir.
- **Tacto.** —
- **iOS vs Android.** Como `selection-screen`.
- **Web en pantalla chica.** Hoja grande con buscador.
- **Preguntas abiertas.** —

### multi-select

- **Uso real hoy.** 14 usos en 13 archivos: cupones, cierres, filtros de visitas. Lo elegido va en
  chips dentro del campo.
- **Tarea en el teléfono.** Elegir varias sucursales o servicios.
- **HIG / Material 3.** El menú del sistema no sirve para varias (Ionic tampoco permite la hoja de
  acciones múltiple, [Ionic, ion-select](https://ionicframework.com/docs/api/select)).
- **Referentes.** —
- **Clase.** Se transforma (confirmada). La fila muestra el resumen («3 sucursales» o los dos
  primeros nombres y «+N»); al tocar, `selection-screen` múltiple con «Listo (N)».
- **API móvil.** La de web (`options`, `value`, `onValueChange`, `placeholder`, `onCreate`,
  `createLabel`…) más `summary?: (selected: Option[]) => string`.
- **Estados.** Nada elegido, varias, todas («Todas las sucursales»), crear una nueva, error.
- **Accesibilidad.** La fila dice cuántas hay elegidas.
- **Tacto.** Háptico `selection` por marca.
- **iOS vs Android.** Como `selection-screen`.
- **Web en pantalla chica.** Hoja grande con casillas.
- **Preguntas abiertas.** ¿Los chips quitables se conservan en la fila (web) o solo el resumen?
  Propuesta: solo el resumen; los chips en un teléfono empujan el formulario.

### picker-field

- **Uso real hoy.** 19 usos en 8 archivos: crear cita (5), venta sin cita (4), campos de la cita (3).
  Es el selector dentro del panel de la cita.
- **Tarea en el teléfono.** Recepción arma una cita: cliente, barbero, servicio. Es la tarea de
  formulario más frecuente del producto.
- **HIG / Material 3.** Apple: evitar cambiar de vista para un picker, mejor junto al campo
  ([HIG, Pickers](https://developer.apple.com/design/human-interface-guidelines/pickers)). En un
  teléfono, la lista debajo del campo no cabe con el teclado abierto: se usa la pantalla de
  selección.
- **Referentes.** —
- **Clase.** Se transforma (confirmada). La fila con foto y valor (`panel-field`, ola G) abre
  `selection-screen`. `PickerList` es esa pantalla.
- **API móvil.** La de web: `field`, `list` (`options`, `multiple`, `value`, `onPick`, `search`,
  `summary`, `done`). `onPick` en una sola **cierra y vuelve** (la trampa de web desaparece) y,
  si se pasa `next`, abre el campo siguiente.
- **Estados.** Los de `selection-screen` más «sin elegir» con su llamada a la acción.
- **Accesibilidad.** La fila es un botón: «Barbero: Julián. Cambiar».
- **Tacto.** Háptico `selection`.
- **iOS vs Android.** Como `selection-screen`.
- **Web en pantalla chica.** La lista se abre en hoja grande, no debajo del campo.
- **Preguntas abiertas.** ¿Encadenamos cliente → servicio → barbero al crear la cita (cada elección
  abre la siguiente)? Ahorra toques, pero cambia el flujo de hoy.

### form-section

- **Uso real hoy.** 2 usos (identidad de marca).
- **Tarea en el teléfono.** Agrupar campos de un formulario largo.
- **HIG / Material 3.** Grupos de lista insertados, como en Ajustes (SwiftUI `Form` y `Section`;
  [Expo UI SwiftUI](https://docs.expo.dev/versions/latest/sdk/ui/swift-ui/)).
- **Referentes.** — (sin capturas verificadas).
- **Clase.** Se transforma (confirmada). Título pequeño encima, grupo con fondo de superficie y
  filas, nota debajo. Propio con NativeWind (no `Form` de SwiftUI: dentro van campos de Vaho).
- **API móvil.** `{ title, description, actions, children }` como web; `description` pasa a nota
  debajo del grupo (patrón de Ajustes).
- **Estados.** Con y sin título, con acciones, letra grande.
- **Accesibilidad.** El título es encabezado (`role="header"`).
- **Tacto.** —
- **iOS vs Android.** Iguales con los tokens de Vaho.
- **Web en pantalla chica.** Igual que la app.
- **Preguntas abiertas.** —

### form-drawer

- **Uso real hoy.** 28 usos en 25 archivos: nómina (3), reglas de nivel (2), reembolso… Es el
  formulario corto del producto.
- **Tarea en el teléfono.** Una tarea corta sin salir de la pantalla: nota, etiqueta, reembolso.
- **HIG / Material 3.** Hoja con **Cancelar a la izquierda** de la barra de arriba; si cerrar con el
  gesto perdería cambios, una hoja de acciones lo confirma; tirador si cambia de altura
  ([HIG, Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets)).
  [M3, Dialogs](https://m3.material.io/components/dialogs/overview) (a pantalla completa para
  formularios).
- **Referentes.** —
- **Clase.** Se transforma (confirmada). `as="modal"` (1–2 campos) → hoja a la altura del contenido.
  `as="drawer"` (3+) → hoja grande o pantalla modal. Botón principal con su verbo en el pie sobre el
  teclado (`keyboard-footer`).
- **API móvil.** La de web (`open`, `onClose`, `as`, `title`, `description`, `submitLabel`,
  `submitIcon`, `cancelLabel`, `onSubmit`, `formId`, `disabled`, `pending`, `tone`, `children`).
  Nuevas:

```ts
interface FormDrawerMobileExtras {
  dirty?: boolean;            // con cambios: cerrar con el gesto pide confirmar (hoja de acciones)
  autoFocusFirst?: boolean;   // true en "modal": el teclado sube al abrir
}
// Fuera: size (el ancho lo da el teléfono). formId deja de hacer falta: no hay <form> en RN;
// onSubmit se llama con la tecla del último campo, con «Listo» o con el botón.
```

- **Estados.** Abierta, escribiendo, guardando (no se cierra), falló (lo escrito se queda y el aviso
  dice qué pasó), con cambios al cerrar, `tone="danger"`.
- **Accesibilidad.** Al abrir, el foco va al título y luego al primer campo. Al cerrar, vuelve al
  botón que la abrió.
- **Tacto.** Háptico `success` al guardar; `error` si falla.
- **iOS vs Android.** iOS: Cancelar arriba a la izquierda y principal en el pie. Android: cerrar con
  la X arriba y principal en el pie; el gesto atrás del sistema cierra (con la misma confirmación).
- **Web en pantalla chica.** La hoja de la web con la misma regla y el pie pegado al teclado.
- **Preguntas abiertas.** ¿El principal en el pie (zona del pulgar, cabe el verbo) o arriba a la
  derecha como en iOS? Propuesta: el pie.

### stepper

- **Uso real hoy.** 7 usos en 6 archivos: **cobro** (`CheckoutDrawer`), panel de la cita, alta de
  equipo, campañas, casos de seguimiento. Corrige el alcance: plataforma y reserva.
- **Tarea en el teléfono.** Saber en qué paso va y cuántos faltan.
- **HIG / Material 3.** En una hoja de varios pasos, Atrás sustituye a Cancelar desde el segundo
  paso ([HIG, Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets)).
- **Referentes.** —
- **Clase.** Se transforma (confirmada). «Paso 2 de 4 · Servicios» con una barra fina. Los círculos
  y conectores no caben.
- **API móvil.** La de web (`steps`, `current`, `onStepClick`). Fuera: `orientation`, `size`.
  `onStepClick` abre una lista de pasos hechos (no se puede tocar un círculo de 12 px).
- **Estados.** Primer paso, intermedio, último, paso con error.
- **Accesibilidad.** Se lee «Paso 2 de 4, Servicios».
- **Tacto.** La barra avanza con una transición corta; sin ella con reducir movimiento.
- **iOS vs Android.** Igual.
- **Web en pantalla chica.** Igual que la app.
- **Preguntas abiertas.** —

### input-group

- **Uso real hoy.** 0 usos en el producto (1 dentro de otra pieza).
- **Tarea en el teléfono.** Campo con prefijo, sufijo o botón pegado.
- **HIG / Material 3.** El principio del campo dice su propósito y el final da acciones extra
  ([HIG, Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields)).
- **Clase.** Igual (confirmada), pero **se absorbe en `input`** (`prefix`, `suffix`, `clearable`,
  `secure`). No se construye aparte.
- **API móvil, Estados, Accesibilidad, Tacto, iOS vs Android, Web.** Los de `input`.
- **Preguntas abiertas.** ¿De acuerdo con no hacer `input-group` en móvil?

### selectable-row

- **Uso real hoy.** 7 usos: reembolso (2), saldo a devolver, cobro, agenda de la reserva, siguiente
  acción, destinatarios de campaña.
- **Tarea en el teléfono.** Elegir una fila con foto y texto (barbero, método de pago).
- **HIG / Material 3.** Fila entera seleccionable con su rol de radio
  ([Compose, Radio button](https://developer.android.com/develop/ui/compose/components/radio-button)).
- **Referentes.** —
- **Clase.** Igual (confirmada). Fila de 56 con la marca a la derecha. Será la base de
  `selection-screen` y de `list-item` (ola D).
- **API móvil.** La de web (`role`, `checked`, `label`, `leading`, `onClick`→`onPress`, `disabled`,
  `size`, `markPosition`, `action`, `below`).
- **Estados.** Elegida, sin elegir, apagada, con acción secundaria, letra grande (la foto no
  encoge; el texto baja de línea).
- **Accesibilidad.** La fila es `radio` o `checkbox` con `checked`. La acción secundaria es un
  elemento aparte con su nombre.
- **Tacto.** Fondo al pulsar y háptico `selection`.
- **iOS vs Android.** Igual (marca a la derecha en las dos, salvo lo que decidas en `radio-group`).
- **Web en pantalla chica.** Igual.
- **Preguntas abiertas.** —

### select-mark

- **Uso real hoy.** 6 usos, todos en la reserva (sede, servicios, barbero, paquetes, bienvenida).
- **Tarea en el teléfono.** Dibujar «elegido».
- **HIG / Material 3.** —
- **Clase.** Igual (confirmada). Pasa a ser **la** marca de casilla y radio de Vaho en móvil.
- **API móvil.** La de web (`kind`, `checked`, `size`). Solo dibuja.
- **Estados.** Vacía, llena, apagada, alto contraste.
- **Accesibilidad.** Oculta al lector; el estado lo dice su contenedor.
- **Tacto.** El check entra con un trazo corto.
- **iOS vs Android.** Igual.
- **Web en pantalla chica.** Igual.
- **Preguntas abiertas.** —

### option-tile

- **Uso real hoy.** 5 usos: cancelar y cambiar sede en la reserva, pago, métricas, responder caso.
- **Tarea en el teléfono.** Elegir entre pocas opciones con explicación.
- **Clase.** Igual (confirmada). Es una `selectable-row` sin foto. Se construye encima de ella.
- **API móvil.** La de web (`option`, `selected`, `disabled`, `onSelect`, `compact`). Fuera:
  `layout="stacked"` (en el teléfono es siempre fila).
- **Estados, Accesibilidad, Tacto, iOS vs Android, Web.** Los de `selectable-row`. El grupo con
  `radiogroup` lo pone el contenedor (trampa de la ficha web; el check lo vigila).
- **Preguntas abiertas.** —

### card-selection

- **Uso real hoy.** 5 usos: ciclo de nómina, precios, propinas, gastos, alta de miembro.
- **Tarea en el teléfono.** Elegir un formato o un plan con su contexto.
- **Clase.** Igual (confirmada). En el teléfono, **una columna**: `columns` se ignora por debajo de
  600 pt de ancho. En tableta, dos.
- **API móvil.** La de web (`options`, `value`, `onChange`, `columns`, `disabled`, `label`,
  `description`, `error`).
- **Estados.** Una elegida, error, opción apagada, letra grande.
- **Accesibilidad.** Se corrige la trampa de web: en móvil es un `radiogroup` de verdad (no hay
  Tab; VoiceOver recorre con deslizar).
- **Tacto.** Háptico `selection`.
- **iOS vs Android.** Igual.
- **Web en pantalla chica.** Una columna.
- **Preguntas abiertas.** —

### radio-card-group, checkbox-card-group, selectable-card

- **Uso real hoy.** 0 usos de las tres.
- **Clase.** Igual (confirmada). En móvil, `radio-card-group` y `card-selection` son la misma pieza
  (la diferencia de web es de teclado, que en el teléfono no existe). `checkbox-card-group` es
  `card-selection` con `mode="multiple"`. `selectable-card` es la tarjeta suelta.
- **API móvil.** La de `card-selection` más `mode?: "single" | "multiple"`.
- **Estados, Accesibilidad, Tacto, iOS vs Android, Web.** Los de `card-selection`.
- **Preguntas abiertas.** ¿Se documenta en la ficha móvil que `radio-card-group` es alias de
  `card-selection`, y no se construye aparte?

---

## Orden de construcción

Primero lo que usan los demás. Cada paso cierra con tipos, `export:check`, Testing Library y la web
revisada a 375 px.

| # | Qué | Por qué en este orden |
|---|---|---|
| 0 | **Comprobar** que react-native-keyboard-controller va en Expo Go de SDK 58 y que la ola A la eligió para `keyboard-footer` | Todo el teclado depende de esto |
| 1 | Arreglos web baratos: letra de 16 px en pantalla chica, `autoComplete` de `PhoneInput`, `enterKeyHint` en `Input` | No esperan a la app y quitan el zoom hoy |
| 2 | `label`, `field` (con `FormFocusScope`, anuncio y foco al primer error) | Todo campo va dentro |
| 3 | `input`, `textarea` | La base de texto; prueban teclado, barra y «Siguiente» |
| 4 | `select-mark`, `selectable-row` | La base de toda elección |
| 5 | `switch`, `checkbox`, `radio-group` | Controles sueltos; primer uso de Expo UI (`Switch`) |
| 6 | `segmented-control` (+ `toggle-group` por dentro) | Segundo uso de Expo UI; 31 usos |
| 7 | `selection-screen` (nueva) | La necesitan 6 piezas |
| 8 | `select`, `single-select`, `searchable-select`, `multi-select` | Encima de la anterior y del menú nativo |
| 9 | `number-field`, `phone-input`, `input-otp` | Campos especiales; `phone-input` usa la pantalla de selección |
| 10 | `form-section`, `form-drawer`, `stepper` | Los contenedores, con todo lo anterior dentro |
| 11 | `picker-field`, `option-tile`, `card-selection`, `rating` | Encima de filas y contenedores |
| 12 | `color-picker` | Poco uso; depende de tu respuesta |
| — | `slider`, `range-slider`, `toggle`, `input-group`, `radio-card-group`, `checkbox-card-group`, `selectable-card` | Ficha móvil sí; construcción cuando una pantalla las pida |

Prueba de ola: el formulario «Crear cliente» (`CustomerFormDrawer`) entero en la app y en la web a
375 px. Usa casi todo: nombre, correo, teléfono, sucursal, notas, validación con zod y RHF.

## Riesgos

1. **react-native-keyboard-controller y Expo Go.** La referencia de SDK 58 dice que está incluida; la
   guía de teclado de Expo dice que no. Si no está, el vistazo con Expo Go de la ola necesita una
   *development build*. Se comprueba en el paso 0.
2. **Un `Host` de Expo UI por control.** En listas largas (ajustes con muchos interruptores) puede
   costar memoria y fluidez. Se mide en la pantalla piloto; si falla, `Switch` de React Native como
   respaldo.
3. **El tema en los controles nativos.** No está comprobado que el interruptor y el segmentado del
   sistema acepten el primario de los 10 temas. Si no, quedan con el color del sistema y la app se
   ve menos «Vaho» en esos controles.
4. **Etiquetas largas en español en el segmentado.** «Efectivo / Tarjeta / Transferencia» puede no
   caber en un iPhone SE con letra grande. Hay que medir con los textos reales.
5. **Teclados numéricos de iPhone sin retorno.** Sin la barra del teclado, el formulario se queda
   sin «Siguiente» ni «Listo». La barra es obligatoria en todo formulario con números o teléfono.
6. **Contar opciones en tiempo de ejecución.** `select` elige la forma por el número de hijos; si
   las opciones llegan tarde (carga), la forma podría cambiar. Regla: mientras carga, es pantalla de
   selección.
7. **Referentes del sector sin verificar.** No hay capturas de Fresha, Booksy, Square o Vagaro en
   este trabajo: no se citan. Si las quieres, hacen falta las apps instaladas y capturas reales.
8. **Material 3 se leyó por fuentes secundarias.** m3.material.io no se deja leer sin navegador; lo
   de Android sale de la doc de Compose y de Material Components. Los enlaces a m3 se dejan para que
   los abras tú.
9. **Cambiar el autocompletar en 100 campos.** Si la regla «propio / de otro» se aplica mal, el
   teléfono ofrecerá datos equivocados. Se revisa campo por campo, no con un reemplazo en bloque.

## Preguntas para ti

1. Checkbox: ¿la misma marca de Vaho en iOS y Android, o la casilla Material en Android?
2. Radio: ¿marca a la derecha en iOS e izquierda en Android, o igual en los dos?
3. Interruptor y segmentado: ¿color del tema o del sistema?
4. Select en la web en pantalla chica: ¿hoja de Vaho o `<select>` nativo?
5. `FormDrawer`: ¿botón principal en el pie (propuesta) o arriba a la derecha?
6. Dinero en `NumberField`: ¿como cajero o como número normal?
7. País por defecto de `PhoneInput`: ¿de la sucursal o del teléfono?
8. SMS del código: ¿se puede cambiar su texto para WebOTP?
9. `ColorPicker`: ¿hace falta en el teléfono?
10. ¿Fusionamos `single-select` con `select`, `radio-card-group` con `card-selection` y quitamos
    `underline` del segmentado?
11. ¿Arreglamos ya en web el zoom de los campos, el `autoComplete` de `PhoneInput` y el anuncio de
    errores, antes de la app?
12. Crear cita: ¿encadenar cliente → servicio → barbero?

## Fuentes

- Apple HIG: [Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields) ·
  [Pickers](https://developer.apple.com/design/human-interface-guidelines/pickers) ·
  [Toggles](https://developer.apple.com/design/human-interface-guidelines/toggles) ·
  [Sliders](https://developer.apple.com/design/human-interface-guidelines/sliders) ·
  [Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls) ·
  [Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) ·
  [Color wells](https://developer.apple.com/design/human-interface-guidelines/color-wells)
- Material / Android: [Compose, Menus](https://developer.android.com/develop/ui/compose/components/menu) ·
  [Segmented button](https://developer.android.com/develop/ui/compose/components/segmented-button) ·
  [Slider](https://developer.android.com/develop/ui/compose/components/slider) ·
  [Checkbox](https://developer.android.com/develop/ui/compose/components/checkbox) ·
  [Radio button](https://developer.android.com/develop/ui/compose/components/radio-button) ·
  [Dialog](https://developer.android.com/develop/ui/compose/components/dialog) ·
  [MDC Android, TextField](https://github.com/material-components/material-components-android/blob/f394903fd3552f9331bbc772f26be879c9515696/docs/components/TextField.md) ·
  M3 (sin leer, para abrir): [Text fields](https://m3.material.io/components/text-fields/guidelines),
  [Switch](https://m3.material.io/components/switch/guidelines), [Dialogs](https://m3.material.io/components/dialogs/overview)
- React Native: [TextInput](https://reactnative.dev/docs/textinput) ·
  [Accessibility](https://reactnative.dev/docs/accessibility) ·
  [AccessibilityInfo](https://reactnative.dev/docs/accessibilityinfo)
- Expo: [Expo UI](https://docs.expo.dev/versions/latest/sdk/ui/) ·
  [Universal](https://docs.expo.dev/versions/latest/sdk/ui/universal/) ·
  [Picker universal](https://docs.expo.dev/versions/latest/sdk/ui/universal/picker/) ·
  [Switch universal](https://docs.expo.dev/versions/latest/sdk/ui/universal/switch/) ·
  [SwiftUI](https://docs.expo.dev/versions/latest/sdk/ui/swift-ui/) ·
  [SwiftUI Picker](https://docs.expo.dev/versions/latest/sdk/ui/swift-ui/picker/) ·
  [SwiftUI ColorPicker](https://docs.expo.dev/versions/latest/sdk/ui/swift-ui/colorpicker/) ·
  [Jetpack Compose](https://docs.expo.dev/versions/latest/sdk/ui/jetpack-compose/) ·
  [Compose Slider](https://docs.expo.dev/versions/latest/sdk/ui/jetpack-compose/slider/) ·
  [Teclado](https://docs.expo.dev/guides/keyboard-handling/) ·
  [keyboard-controller SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/keyboard-controller/)
- [react-native-keyboard-controller, KeyboardToolbar](https://kirillzyusko.github.io/react-native-keyboard-controller/docs/api/components/keyboard-toolbar)
- [react-hook-form, React Native](https://react-hook-form.com/get-started#ReactNative)
- Web: [MDN, enterkeyhint](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/enterkeyhint) ·
  [Chrome, WebOTP](https://developer.chrome.com/docs/identity/web-apis/web-otp) ·
  [Ionic, ion-select](https://ionicframework.com/docs/api/select) ·
  Zoom de Safari: [CSS-Tricks](https://css-tricks.com/?p=339455),
  [West Wind](https://weblog.west-wind.com/posts/2023/Apr/17/Preventing-iOS-Textbox-Auto-Zooming-and-ViewPort-Sizing)
