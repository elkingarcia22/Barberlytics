import type { PieceSpecs } from "../spec";

/** filter-bar, filter-panel, form-section, input-otp, multi-select, number-field, phone-input, rating, rich-text-editor, searchable-select, settings, single-select. */
export const SPECS_LOTE13: PieceSpecs = {
  "filter-bar": {
    aspects: {
      medidas: {
        web: "Tarjeta con `p-5`, buscador de 40 px y chips de 28 con letra de 14. La ✕ de cada chip mide 16 px, también con dedo.",
        app: "Chips de 32 pt con letra de 15 y `rounded-full`, separados 8. Cada chip se toca en 44 con `hitSlop`.",
      },
      tocar: {
        web: "Escribir en el buscador, abrir cada select con clic y quitar un chip con su ✕. «Limpiar filtros» los quita todos.",
        app: "Tocar el chip entero lo quita y vibra «selección». La fila se desliza de lado si no caben.",
      },
      estados: {
        web: "Sin filtros, con chips, con resumen («28 de 140») y como alcance con `title`. El buscador tiene su foco.",
        app: "Sin filtros no ocupa alto. Con uno, solo chips; con dos o más, suma «Quitar todos». No hay resumen ni título.",
      },
      disposicion: {
        web: "Buscador, selects y acciones en una fila desde `md`. Debajo, apilados: el buscador a lo ancho y los selects partidos en líneas.",
        app: "Una fila con scroll lateral bajo la cabecera. La búsqueda va a la cabecera del sistema y los selects, a la hoja de filtros.",
      },
      lector: {
        web: "`group` con `aria-label` si se pasa. La ✕ dice «Quitar filtro Sucursal» y el chip lee «Sucursal: Norte».",
        app: "«Filtros puestos» agrupa la fila. Cada chip es un botón que dice «Quitar Sucursal Norte».",
      },
      soloApp: {
        web: "No existe en la web: la ✕ es lo único que quita un chip, y no vibra.",
        app: "El chip entero quita el filtro, con vibración. «Quitar todos» aparece solo desde dos chips.",
      },
      soloWeb: {
        web: "`summary`, `title`, `actions`, `variant` y el buscador dentro de la barra.",
        app: "No existen en la app: la cuenta va en el pie de la hoja y la búsqueda en la cabecera.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Los tokens encapsulan un término de búsqueda que se toca y se edita como una sola pieza.", url: "https://developer.apple.com/design/human-interface-guidelines/search-fields" },
      { system: "Material 3", how: "Filter chip de 32 dp con blanco de 48 y `singleLine` dentro de un scroll horizontal.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Chip.md" },
      { system: "Polaris", how: "El chip lleva el valor solo («Fulfilled»), no «Categoría: valor», salvo que sea ambiguo.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/filters.mdx" },
      { system: "Polaris", how: "Dos o tres filtros a la vista como mucho, y pensar en la pantalla chica.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/index-filters.mdx" },
    ],
  },

  "filter-panel": {
    aspects: {
      medidas: {
        web: "Botón de 32 px con su cuenta en una píldora. Popover de 320 de ancho; bajo 1024, hoja de hasta 85 % del alto con «Listo» de 48.",
        app: "Botón píldora de 32 pt, tocable en 44, con letra de 15. Hoja con alturas media y completa, y pie de 44 pt a lo ancho.",
      },
      tocar: {
        web: "Clic abre el popover y Esc lo cierra. Cada criterio se aplica al cambiarlo; «Limpiar» va al final.",
        app: "Tocar abre la hoja; arrastrar el asa cambia su alto y bajarla la cierra. Cada criterio se aplica al momento.",
      },
      estados: {
        web: "Sin filtros y con cuenta. En la hoja de pantalla chica el pie dice siempre «Listo».",
        app: "Sin filtros, con cuenta y con resultados vivos: «Ver 12 clientes» o «Sin clientes», que no se apaga.",
      },
      disposicion: {
        web: "Popover alineado al final del botón. Bajo 1024 px, `Sheet` desde abajo con título, «Limpiar» arriba y «Listo» al pie.",
        app: "Hoja de la pila (`/filtros/[id]`) con título «Filtros», «Borrar» en la cabecera y el botón de resultados al pie.",
      },
      lector: {
        web: "El botón dice «Filtros» y el número suelto. La hoja anuncia que se aplica al cambiar con un `sr-only`.",
        app: "El botón dice «Filtros, 2 puestos». La hoja es una pantalla con su título, y cada fila se lee con su valor.",
      },
      soloApp: {
        web: "No existe en la web: el pie de la hoja no sabe cuántos resultados quedan.",
        app: "`resultCount` con el sustantivo («Ver 12 clientes») y las alturas de la hoja.",
      },
      soloWeb: {
        web: "`align` del popover, `FilterPanelAction` que lo cierra y `AppliedFilter` dentro del panel.",
        app: "No existen en la app: no hay popover y lo puesto desde fuera se ve como chip en `FilterChips`.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Hoja con detent medio para mostrar lo esencial y asa para cambiar de alto, también con VoiceOver.", url: "https://developer.apple.com/design/human-interface-guidelines/sheets" },
      { system: "Material 3", how: "Hoja modal sobre un velo, con asa opcional y media altura al 50 % por defecto.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md" },
      { system: "Polaris", how: "Cada filtro con su etiqueta clara y los cambios de estado anunciados.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/filters.mdx" },
      { system: "Ant Design Mobile", how: "El panel de filtros cae desde la barra (`Dropdown`) o sube en un `Popup` desde abajo.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/dropdown/index.en.md" },
    ],
  },

  "form-section": {
    aspects: {
      medidas: {
        web: "Tarjeta `rounded-2xl` con `shadow-card`, título de 18 en negrita y descripción de 14. Los campos van separados 24 px.",
        app: "Título de 13 en mayúsculas sobre una superficie `rounded-2xl` con 16 pt de relleno. Campos separados 20 y nota de 15.",
      },
      tocar: {
        web: "No se toca: solo agrupa. Las acciones de la cabecera son botones con su clic.",
        app: "No se toca: agrupa campos que se tocan solos. Las acciones van a la derecha del título.",
      },
      estados: {
        web: "Con título, sin cabecera y con acciones. No cambia con la letra del navegador.",
        app: "Con título, sin título y con acciones. Con letra grande el título se parte en dos líneas.",
      },
      disposicion: {
        web: "Una tarjeta por sección, una debajo de otra, con la descripción bajo el título.",
        app: "Grupo insertado como en Ajustes: título arriba, campos en la superficie y la nota debajo del grupo.",
      },
      lector: {
        web: "El título es un `div` de `CardTitle`: el lector no lo trata como encabezado.",
        app: "El título tiene `accessibilityRole=\"header\"`, así se salta de sección en sección.",
      },
      soloApp: {
        web: "No existe en la web: la descripción va arriba, junto al título.",
        app: "La nota debajo del grupo, como el pie de una sección de Ajustes.",
      },
      soloWeb: {
        web: "La sombra de tarjeta y el resto de atributos de un `div`.",
        app: "No existen en la app: sin sombra, porque la pantalla ya es la superficie, y sin atributos HTML.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El estilo agrupado separa con cabecera, pie y espacio.", url: "https://developer.apple.com/design/human-interface-guidelines/lists-and-tables" },
      { system: "Material 3", how: "Listas con texto de apoyo y controles al final de la fila.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/List.md" },
      { system: "Ant Design Mobile", how: "`Form.Header` agrupa campos y `mode=\"card\"` los mete en una superficie redondeada.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/form/index.en.md" },
      { system: "Polaris", how: "Los campos se apilan en vertical; en fila solo los que se leen juntos.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/form-layout.mdx" },
    ],
  },

  "input-otp": {
    aspects: {
      medidas: {
        web: "Seis `input` de 40 × 44 px, letra de 16 y `rounded-md`, separados 8. El separador de grupo mide 8 de ancho.",
        app: "Celdas de 44 × 56 pt, letra de 22 en negrita y `rounded-xl`, separadas 6. En una pantalla de 320 se encogen a 38 y caben las seis.",
      },
      tocar: {
        web: "Cada celda tiene su foco: flechas, borrar y pegar el código entero, que se reparte desde la primera.",
        app: "Tocar cualquier celda enfoca un solo campo invisible. El código del SMS aparece sobre el teclado y entra de un toque.",
      },
      estados: {
        web: "Vacío, escribiendo, completo y desactivado. No hay estado de error.",
        app: "Vacío, escribiendo, completo, desactivado y código incorrecto, que tiembla, vibra y se vacía.",
      },
      disposicion: {
        web: "Las celdas en fila, alineadas al inicio del contenedor.",
        app: "Las celdas centradas en la pantalla, con el teclado numérico abierto desde el principio.",
      },
      lector: {
        web: "`group` con «Código de verificación» y seis campos que dicen «Carácter 1 de 6».",
        app: "Un solo campo: «Código de verificación, 6 dígitos, 4 escritos». Al fallar anuncia «Código incorrecto».",
      },
      soloApp: {
        web: "No existe en la web: un error se pinta fuera de la pieza.",
        app: "`errorKey` para temblar, vibrar y anunciar; `sms-otp` en Android y `autoFocus` encendido por defecto.",
      },
      soloWeb: {
        web: "Navegar celda a celda con las flechas y `Delete` borra hacia delante.",
        app: "No existe en la app: con un solo campo no hay celdas que recorrer.",
      },
    },
    references: [
      { system: "Apple", how: "Con un campo propio para el código, iOS no puede mostrar el autorrelleno; va en un campo de texto real.", url: "https://developer.apple.com/documentation/security/enabling-password-autofill-on-a-text-input-view" },
      { system: "Android", how: "SMS Retriever lee el código del mensaje para la app y evita teclearlo.", url: "https://developer.android.com/identity/sms-retriever" },
      { system: "web.dev", how: "Un solo `input` con `inputmode=\"numeric\"` y `autocomplete=\"one-time-code\"`, más WebOTP.", url: "https://web.dev/articles/sms-otp-form" },
      { system: "Ant Design Mobile", how: "`PasscodeInput` de celdas de 40 px con error; avisa que el autorrelleno de iOS puede no llegar al estado.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/passcode-input/index.en.md" },
    ],
  },

  "multi-select": {
    aspects: {
      medidas: {
        web: "Campo de 40 px como mínimo con chips de 28 y letra de 11. Filas de unos 36 en un popover de hasta 384 de ancho.",
        app: "Campo de 44 pt (48 dp en Android) con letra de 17. Filas de 48 como mínimo en la pantalla de selección.",
      },
      tocar: {
        web: "Clic abre el popover; cada fila marca o desmarca. La ✕ de un chip lo quita sin abrir.",
        app: "Tocar el campo empuja la pantalla de selección. Cada toque marca, guarda y vibra; «Listo (3)» o el gesto vuelven.",
      },
      estados: {
        web: "Nada elegido, con chips, abierto, buscando, sin resultados, crear una nueva y desactivado.",
        app: "Nada elegido, resumen («Centro, Norte +1»), todas, buscando y desactivado. No hay chips en el campo.",
      },
      disposicion: {
        web: "Popover pegado al campo con buscador arriba, también en el teléfono.",
        app: "Pantalla propia de la pila, o hoja grande si ya está en una hoja. Buscador solo con más de 10 opciones.",
      },
      lector: {
        web: "`combobox` con `aria-expanded`. La ✕ es un `div` con `role=\"button\"` sin nombre, dentro del botón.",
        app: "El campo dice su nombre y el resumen. Cada fila es `checkbox` con su estado marcado.",
      },
      soloApp: {
        web: "No existen en la web: el campo enseña todos los chips y no hay frase de resumen.",
        app: "`summary`, `allLabel` («Todas las sucursales») e `inSheet`.",
      },
      soloWeb: {
        web: "`onCreate` para crear con lo escrito, chips quitables en el campo y `meta` a la derecha.",
        app: "Aún no están en la app: crear desde el buscador sigue pendiente y quitar se hace desmarcando.",
      },
    },
    references: [
      { system: "Apple HIG", how: "La marca muestra lo que está en efecto; una lista muy larga va en lista, no en menú.", url: "https://developer.apple.com/design/human-interface-guidelines/menus" },
      { system: "Material 3", how: "Fila de lista con casilla `Checkbox.ListItem` al final.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/List.md" },
      { system: "Polaris", how: "En la elección múltiple, lo elegido sube arriba de la lista.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/combobox.mdx" },
      { system: "Ant Design Mobile", how: "`CheckList` con `multiple` para elegir filas de una lista.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/check-list/index.en.md" },
    ],
  },

  "number-field": {
    aspects: {
      medidas: {
        web: "Campo de 40 px (32 en `sm`) con letra de 14. Los − y + miden 32 dentro (24 en `sm`) o 40 a los lados.",
        app: "Campo de 44 pt con letra de 17. − y + de 44 pt (48 dp en Android) a los lados, con `rounded-xl`.",
      },
      tocar: {
        web: "Escribir, flechas arriba y abajo, RePág y AvPág. Los botones son de clic y salen del orden del tabulador.",
        app: "Teclado numérico o decimal según `precision`. Mantener − o + repite desde los 400 ms y acelera hasta un paso cada 40. Cada paso vibra.",
      },
      estados: {
        web: "Vacío, con valor, en el mínimo o el máximo con el botón apagado, desactivado y con error.",
        app: "Los mismos, y el límite vibra «aviso» al tocarlo. No hay tamaño chico: el alto es uno.",
      },
      disposicion: {
        web: "`inline` con los botones dentro a la derecha, `sides` a los lados o `none` sin botones.",
        app: "Siempre − a la izquierda y + a la derecha del campo, con el sufijo dentro.",
      },
      lector: {
        web: "`spinbutton` con `aria-valuenow`, mínimo y máximo. Los botones dicen «Restar» y «Sumar».",
        app: "`adjustable`: deslizar arriba o abajo cambia el valor. Los botones dicen «Sumar 5 minutos».",
      },
      soloApp: {
        web: "No existen en la web: los botones no repiten al mantener y no hay vibración.",
        app: "Mantener pulsado para repetir y la vibración en cada paso y en el límite.",
      },
      soloWeb: {
        web: "`size=\"sm\"`, `stepper=\"inline\"` y el salto grande con RePág y AvPág.",
        app: "No existen en la app: el botón pequeño no llega a 44 y no hay teclas de página.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El stepper va junto al campo que enseña el valor; con saltos grandes, mejor poder escribirlo.", url: "https://developer.apple.com/design/human-interface-guidelines/steppers" },
      { system: "Android", how: "`inputType` decimal o numérico abre el teclado de números.", url: "https://developer.android.com/develop/ui/views/touch-and-input/keyboard-input/style" },
      { system: "Material 3", how: "Prefijo y sufijo dentro del campo, con su propio estilo.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/TextField.md" },
      { system: "Ant Design Mobile", how: "`Stepper` de 28 px de alto con botones cuadrados y entrada de 44 de ancho.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/stepper/index.en.md" },
    ],
  },

  "phone-input": {
    aspects: {
      medidas: {
        web: "País en un select de 112 × 40 px y número en un campo de 40. La letra es de 16 y baja a 14 desde `lg`.",
        app: "País en un botón de 44 pt con bandera y prefijo. Número en un campo de 44 con letra de 17.",
      },
      tocar: {
        web: "Clic en el país abre la lista del `Select` y escribir salta por nombre. El número se agrupa al teclear.",
        app: "Tocar el país empuja la pantalla de selección con buscador. Pegar un número con prefijo cambia el país solo.",
      },
      estados: {
        web: "Vacío, escribiendo agrupado, con error por `aria-invalid` y desactivado.",
        app: "Vacío, escribiendo agrupado, país cambiado, pegado con prefijo, error y desactivado.",
      },
      disposicion: {
        web: "País y número en una fila; la lista de países es un popover de hasta 288 px de alto.",
        app: "País y número en una fila; los países, en una pantalla propia con buscador enfocado.",
      },
      lector: {
        web: "El select dice «Prefijo de país» y su valor; el número es un campo `tel`.",
        app: "El país dice «País: Colombia, +57. Cambiar». El número se lee por grupos.",
      },
      soloApp: {
        web: "No existe en la web: pegar un «+57…» no cambia el país.",
        app: "Reconocer el país al pegar y la vibración al elegir país.",
      },
      soloWeb: {
        web: "Autorrelleno encendido por defecto (`tel-national`) y saltar por nombre de país con el teclado.",
        app: "No existe en la app: el autorrelleno va apagado por defecto, porque recepción escribe números ajenos.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Valores ordenados y previsibles, como una lista alfabética de países.", url: "https://developer.apple.com/design/human-interface-guidelines/pickers" },
      { system: "Apple HIG", how: "Mostrar el teclado que corresponde al contenido del campo.", url: "https://developer.apple.com/design/human-interface-guidelines/text-fields" },
      { system: "Android", how: "`inputType=\"phone\"` abre el teclado de teléfono.", url: "https://developer.android.com/develop/ui/views/touch-and-input/keyboard-input/style" },
      { system: "Polaris", how: "Todo campo `tel` lleva un `autocomplete` explícito.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/text-field.mdx" },
    ],
  },

  rating: {
    aspects: {
      medidas: {
        web: "Estrellas de 20 px (14 en `sm`, 28 en `lg`) separadas 4. Con medias, cada mitad se toca en 10 de ancho.",
        app: "Para calificar, cajas de 44 pt con estrella de 32. Para leer, estrellas de 16 con la cifra al lado.",
      },
      tocar: {
        web: "Clic en una estrella o en su mitad. Las flechas suben y bajan; no hay vista previa al pasar el puntero.",
        app: "Tocar o deslizar el dedo por la fila; cada estrella nueva vibra «selección».",
      },
      estados: {
        web: "Vacía, elegida, media estrella, solo lectura y desactivada.",
        app: "Vacía, elegida, solo lectura y apagada. No hay media estrella para calificar: se redondea al dibujar.",
      },
      disposicion: {
        web: "En línea con su puntuación escrita a la derecha.",
        app: "En línea; al calificar ocupa su propia fila, sin nada pegado a los lados.",
      },
      lector: {
        web: "Editable: `radiogroup` con una opción por estrella. Solo lectura: `img` con «4 de 5».",
        app: "Editable: `adjustable` con «3 de 5 estrellas»; se sube o baja deslizando. Solo lectura: texto.",
      },
      soloApp: {
        web: "No existe en la web: no se arrastra por las estrellas y no vibra.",
        app: "Deslizar el dedo para elegir y la vibración en cada estrella.",
      },
      soloWeb: {
        web: "`allowHalf`, `icon` propio y tres tamaños.",
        app: "No existen en la app: la media estrella no cabe en 22 pt de dedo y el icono es siempre la estrella.",
      },
    },
    references: [
      { system: "Apple HIG", how: "El indicador de puntuación no pinta símbolos parciales y es solo de macOS; iOS no lo trae.", url: "https://developer.apple.com/design/human-interface-guidelines/rating-indicators" },
      { system: "Android", how: "`RatingBar` se toca o se arrastra; el estilo chico es solo indicador.", url: "https://developer.android.com/reference/android/widget/RatingBar" },
      { system: "Ant Design Mobile", how: "`Rate` con estrellas de 24 px, `allowHalf` y `readOnly`.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/rate/index.en.md" },
    ],
  },

  "rich-text-editor": {
    aspects: {
      medidas: {
        web: "Texto de 96 px de alto mínimo y 384 de máximo; luego desplaza. Barra con botones de 32, de 44 con el dedo.",
        app: "En su lugar, un `Textarea` de 3 a 8 líneas, sin barra.",
      },
      tocar: {
        web: "Se marca el texto y se toca un botón, o se usa el atajo de teclado.",
        app: "Tocar abre el teclado y se escribe texto corriente.",
      },
      estados: {
        web: "Vacío, con texto, foco, error, solo lectura y desactivado. Cada botón dice si está puesto.",
        app: "Los de `Textarea`: reposo, foco, error, desactivado y solo lectura.",
      },
      disposicion: {
        web: "La barra arriba, dentro del borde. Bajo 1024 px es una fila que se desliza.",
        app: "Solo el campo, a lo ancho y dentro de su `Field`.",
      },
      lector: {
        web: "Un `textbox` de varias líneas con el nombre de su `Field`, y una `toolbar` que se recorre con flechas.",
        app: "Un campo de texto con el nombre y la pista de su `Field`.",
      },
      soloApp: {
        web: "No existe en la web: allí el campo tiene alto máximo y desplaza.",
        app: "Nada propio: usa el `Textarea` de la app.",
      },
      soloWeb: {
        web: "Títulos, negrita, listas, citas y enlaces, y `RichText` para leerlos.",
        app: "No existen en la app: dar formato a un documento es trabajo de escritorio.",
      },
    },
    references: [
      { system: "Tiptap", how: "Motor sin diseño propio: cada sistema pone su barra y decide qué formato admite.", url: "https://github.com/ueberdosis/tiptap" },
      { system: "WAI-ARIA", how: "La barra es una sola parada de Tab y por dentro se recorre con las flechas.", url: "https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/" },
      { system: "Apple HIG", how: "Cualquier alto, desplaza si no cabe y respeta el tamaño de letra del sistema.", url: "https://developer.apple.com/design/human-interface-guidelines/text-views" },
    ],
  },

  "searchable-select": {
    aspects: {
      medidas: {
        web: "Campo de 40 px con letra de 14 y foto a la izquierda. Popover de hasta 384 de ancho y 300 de lista.",
        app: "Campo de 44 pt (48 dp en Android) con letra de 17. Filas de 48 como mínimo y buscador de 44 arriba.",
      },
      tocar: {
        web: "Clic abre el popover con el buscador enfocado; flechas para moverse e Intro para elegir.",
        app: "Tocar empuja la pantalla de selección con el teclado abierto. Tocar una fila elige, vibra y vuelve.",
      },
      estados: {
        web: "Sin elegir, elegido, abierto, sin resultados y desactivado. `defaultOpen` lo abre al aparecer.",
        app: "Sin elegir, elegido, buscando, sin resultados con lo escrito y desactivado.",
      },
      disposicion: {
        web: "Popover pegado al campo, también en el teléfono, donde el teclado lo tapa.",
        app: "Pantalla propia de la pila, o hoja grande si ya está en una hoja.",
      },
      lector: {
        web: "`combobox` con `aria-expanded`; las opciones son las de `cmdk`.",
        app: "El campo dice su nombre y el valor, o «Sin elegir». Al abrir, el foco cae en el buscador.",
      },
      soloApp: {
        web: "No existe en la web: los grupos por `section` no se pintan en la lista.",
        app: "Títulos de grupo en la lista y la búsqueda sin tildes en la pantalla de selección.",
      },
      soloWeb: {
        web: "`defaultOpen`, `onOpenChange` y `keywords` para buscar por correo o celular sin mostrarlos.",
        app: "Aún no están en la app: `keywords` hace falta para buscar clientes y queda pendiente.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Una lista muy grande va en lista o tabla, no en un picker.", url: "https://developer.apple.com/design/human-interface-guidelines/pickers" },
      { system: "Apple HIG", how: "Buscar mientras se escribe y con un texto de ayuda que dice qué se busca.", url: "https://developer.apple.com/design/human-interface-guidelines/search-fields" },
      { system: "Polaris", how: "`Autocomplete` filtra mientras se escribe sobre una lista de opciones.", url: "https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/autocomplete.mdx" },
      { system: "Ant Design Mobile", how: "`SearchBar` con «Cancelar» a la derecha mientras tiene el foco.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/search-bar/index.en.md" },
    ],
  },

  settings: {
    aspects: {
      medidas: {
        web: "Filas de 40 px en `card` y con `py-3` en `plain`. Nombre de 14, ayuda de 12 e interruptor de 32 × 18.",
        app: "Filas de 44 pt como mínimo, nombre de 17 y ayuda de 15. Grupo `rounded-2xl` e interruptor del sistema.",
      },
      tocar: {
        web: "Clic en el nombre enfoca el control o cambia el interruptor. Con teclado, el foco va al control.",
        app: "Tocar la fila entera cambia el interruptor. Una fila con valor empuja su pantalla de selección.",
      },
      estados: {
        web: "Encendido, apagado, desactivado y las tres disposiciones: `columns`, `inline` y `stacked`.",
        app: "Encendido, apagado, desactivado con su motivo y guardando. Con letra grande la fila se apila sola.",
      },
      disposicion: {
        web: "`plain` en dos columnas desde `md`; debajo, el control cae bajo el nombre. `card` va en una caja con divisores.",
        app: "Grupos insertados como Ajustes: título arriba, filas con el control a la derecha y nota debajo.",
      },
      lector: {
        web: "`section` con `aria-label` en `card`. El interruptor toma el nombre de su `label` por `htmlFor`.",
        app: "La fila se lee de una vez: «Avisar al barbero, activado». La ayuda va como pista.",
      },
      soloApp: {
        web: "No existe en la web: el interruptor no dice que está guardando.",
        app: "La fila entera como control, `pending` mientras guarda y la flecha hacia otra pantalla.",
      },
      soloWeb: {
        web: "`htmlFor`, `labelId` y la disposición `columns` con el nombre en 240 px fijos.",
        app: "No existen en la app: la fila es el control y no hay columnas en el teléfono.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Los ajustes de una tarea van en esa pantalla; pocos ajustes y buenos valores por defecto.", url: "https://developer.apple.com/design/human-interface-guidelines/settings" },
      { system: "Apple HIG", how: "El interruptor va solo en una fila de lista, que ya le da el contexto.", url: "https://developer.apple.com/design/human-interface-guidelines/toggles" },
      { system: "Material 3", how: "`Switch.ListItem` y `Checkbox.ListItem` al final de una fila de lista.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/List.md" },
      { system: "Ant Design Mobile", how: "`List` con `header`, `mode=\"card\"` y el control en `extra`, a la derecha.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/list/index.en.md" },
    ],
  },

  "single-select": {
    aspects: {
      medidas: {
        web: "Campo de 40 px con `px-5` y letra de 14. Filas de unos 36 con nombre de 13 y detalle de 11.",
        app: "Campo de 44 pt (48 dp en Android) con letra de 17. Menú del sistema o filas de 48 como mínimo.",
      },
      tocar: {
        web: "Clic abre el popover con buscador; se elige con clic o con flechas e Intro, y cierra.",
        app: "Tocar abre el menú del sistema o empuja la pantalla de selección. Elegir vibra «selección» y cierra.",
      },
      estados: {
        web: "Sin elegir, elegido con `meta`, abierto, sin resultados y desactivado. El buscador sale siempre.",
        app: "Sin elegir, elegido, desactivado y con error. El buscador sale solo con más de 10 opciones.",
      },
      disposicion: {
        web: "Popover pegado al campo, de hasta 384 de ancho, también en el teléfono.",
        app: "Hasta 7 opciones de texto, el menú de iOS o la hoja de acciones de Android. Desde 8, pantalla de selección.",
      },
      lector: {
        web: "`combobox` con `aria-expanded`; el buscador se llama como su `placeholder`.",
        app: "`combobox` con el valor en `accessibilityValue`, o «Sin elegir». El menú lo lee el sistema.",
      },
      soloApp: {
        web: "No existe en la web: la forma de la lista no cambia con el número de opciones.",
        app: "`presentation` para forzar menú o pantalla, `inSheet` y los grupos con `section`.",
      },
      soloWeb: {
        web: "`meta` al lado del nombre, en el campo y en la lista.",
        app: "Aún no existe en la app: la cifra va en `detail`, que manda la opción a la pantalla de selección.",
      },
    },
    references: [
      { system: "Apple HIG", how: "Lista corta en un botón con menú; media en un picker; muy larga en una lista.", url: "https://developer.apple.com/design/human-interface-guidelines/pickers" },
      { system: "Apple HIG", how: "Un submenú de más de unas cinco opciones pide otro menú.", url: "https://developer.apple.com/design/human-interface-guidelines/menus" },
      { system: "Material 3", how: "Exposed dropdown: el campo abre un menú que cuelga de él.", url: "https://github.com/material-components/material-components-android/blob/master/docs/components/Menu.md" },
      { system: "Ant Design Mobile", how: "`CheckList` sin `multiple` para una opción en una lista de filas.", url: "https://github.com/ant-design/ant-design-mobile/blob/master/src/components/check-list/index.en.md" },
    ],
  },
};
