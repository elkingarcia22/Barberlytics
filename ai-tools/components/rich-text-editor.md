# RichTextEditor (beta)

Campo de texto con formato: títulos, negrita, listas y enlaces. La barra va siempre a la vista o escondida tras «Dar formato», y entonces se ve como un `Textarea`. Guarda HTML limpio, que se lee con `RichText`.

Familia: Formularios · Doc: `/docs#/components/rich-text-editor` · Fuente: `src/components/forms/RichTextEditor.tsx`

```ts
import { RichTextEditor, RichText } from "@/components/forms"
```

## Props

### `RichTextEditor`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `value` | `string` |  | El HTML guardado. También texto plano: cada línea se abre como un párrafo. |
| `onValueChange` | `(html: string) => void` |  | El HTML en cada cambio; `""` si no queda nada escrito. Al abrir no se llama. |
| `toolbar` | `"always" \| "toggle"` | `"always"` | La barra siempre a la vista, o escondida tras «Dar formato». |
| `tools` | `"basic" \| "full"` | `"full"` | `basic`: negrita, cursiva, listas y enlace. `full` suma títulos, subrayado, cita, quitar formato, deshacer y rehacer. |
| `placeholder` | `string` |  | Texto de ayuda mientras está vacío. |
| `maxLength` | `number` |  | Tope de caracteres sin contar el formato. Enseña el contador. |
| `disabled / readOnly` | `boolean` | `false` | Los dos esconden la barra. `readOnly` deja leer y copiar; `disabled` apaga el campo. |
| `onBlur` | `() => void` |  | Al salir del texto: para validar entonces. |
| `className` | `string` |  | Ancho y márgenes del campo. |
| `id / aria-label / aria-invalid / aria-describedby` | `string` |  | Los pone `Field`. Sin él, `aria-label` es obligatorio. |
| `data-testid` | `string` |  | Queda en el área de texto, para las pruebas. |

### `RichText`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `html` | `string` |  | Lo guardado por el editor, o texto plano. Se limpia antes de pintarse. |
| `className` | `string` |  | Ancho y márgenes. También acepta los demás atributos de un `div`. |

## Cuándo usarlo

- Un texto largo que alguien va a leer con estructura: política, términos, avisos.
- Un campo que casi siempre es corriente pero a veces pide una lista o un enlace: `toolbar="toggle"`.

Es otra pieza si:

- Es una nota o un comentario sin formato → `textarea`
- Es una sola línea → `input`
- Es un mensaje a la IA → `chat-composer`

Trampas:

- Sale HTML: en un SMS, un WhatsApp o un CSV se verían las etiquetas. Ahí va `Textarea`.
- Lo que el editor no conoce —tablas, imágenes, colores, alineación— se pierde al abrir y guardar un HTML hecho en otra parte.
- Un texto guardado más largo que `maxLength` se recorta al abrirlo.

## Guías

- Sí: Lee lo guardado con `RichText`, que limpia el HTML antes de pintarlo.
- Sí: Limpia también en el servidor: el navegador se puede saltar.
- Sí: Elige `basic` si el texto cabe en dos párrafos.
- No: No lo pongas en todos los campos largos: la barra pesa y promete un formato que quizá nadie enseña.

Relacionados: textarea, field, toggle, form-section

## Ejemplos

### Con la barra escondida

Se ve como un campo corriente. Quien necesita formato lo abre; los atajos de teclado funcionan igual.

```tsx
<Field label="Descripción del servicio">
  <RichTextEditor toolbar="toggle" tools="basic" value={html} onValueChange={setHtml} />
</Field>
```

### Leer lo guardado

`RichText` pinta el HTML ya limpio. Con texto plano de antes respeta los saltos de línea: no hay que migrar nada.

```tsx
<RichText html={shop.policy} />
```

### Con tope de caracteres

Cuenta solo el texto, no las etiquetas. Al llegar al tope deja de escribir.

```tsx
<RichTextEditor maxLength={200} tools="basic" value={html} onValueChange={setHtml} />
```
