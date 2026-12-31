# RichTextEditor en móvil

## Pieza web actual

`src/components/forms/RichTextEditor.tsx`. Un campo de texto con formato: la barra arriba, dentro del borde,
y el texto debajo (96 px de alto mínimo, 384 de máximo). La barra va siempre a la vista o escondida tras
«Dar formato» (`toolbar="toggle"`). Guarda HTML de una lista cerrada de etiquetas y se lee con `RichText`.
El motor es Tiptap. Se usa en la política de Reservas online (Configuración).

No hay versión nativa.

## Cómo lo resuelven otros

### Tiptap
<https://github.com/ueberdosis/tiptap>
- Motor sin diseño propio: cada sistema pone su barra y decide qué formato admite.

### WAI-ARIA · Toolbar
<https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/>
- La barra es una sola parada de Tab y por dentro se recorre con las flechas.

### Apple HIG · Text views
<https://developer.apple.com/design/human-interface-guidelines/text-views>
- Cualquier alto; desplaza si no cabe y respeta el tamaño de letra del sistema.

## Decisión para Vaho

Solo web. Redactar una política con títulos y listas es trabajo de escritorio.

- **Web en pantalla chica.** El mismo editor. La barra es una fila que se desliza, con botones de 44 px.
- **App.** Donde haga falta escribir, `Textarea`, sin formato.

## Dudas abiertas

- La app no tiene pieza para leer este HTML. Si una pantalla llega a enseñar un texto escrito aquí, necesita la suya.
- Un texto con formato editado como texto corriente en la app perdería el formato: esos campos no se editan allí.
