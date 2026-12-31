# ChatComposer (beta)

La caja de escribir del chat: el borde que recorre y la malla al enfocar, Enter envía y Shift+Enter baja de línea, el «+» con conectores y archivos (⌘U), Voz y el botón de enviar con halo. Encima, chips para arrancar; dentro, el aviso de novedad y la pastilla de contexto.

Familia: IA · Doc: `/docs#/components/chat-composer` · Fuente: `src/components/chat/ChatComposer.tsx`

```ts
import { ChatComposer } from "@/components/chat"
```

## Props

### Escribir

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `value / onChange` | `string / (value) => void` |  | El texto, controlado. |
| `onSend` | `(text, files) => void` |  | Con el texto recortado y los archivos; la caja se vacía sola. |
| `placeholder` | `string` |  | Texto de ayuda del campo vacío. |
| `disabled` | `boolean` | `false` | Bloquea el envío, por ejemplo mientras se espera una respuesta. |
| `autoFocus` | `boolean` | `false` | Pone el foco en el campo al aparecer. |
| `inputRef` | `React.Ref<HTMLTextAreaElement>` |  | Acceso al campo, para devolverle el foco desde fuera. |

### Contexto

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `news` | `ChatNews` |  | El aviso «Nuevo» encima del texto, con «Ver qué cambió» y cerrar. |
| `contextChip` | `string` |  | El objeto sobre el que responde el agente. |
| `onRemoveContext` | `() => void` |  | Quita el contexto adjunto. Sin él, la ficha del contexto no ofrece quitarlo. |
| `connectors / onToggleConnector / onAddConnectors` | `ChatConnector[] / …` |  | El submenú Conectores del «+», con interruptores. |
| `chips / onChip` | `string[] / (text) => void` |  | Preguntas para arrancar, encima de la caja. |

### Voz y archivos

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `onVoice` | `() => void` |  | Sin esto no hay botón Voz. |
| `attach` | `boolean` | `true` | Si se puede adjuntar; apagado no hay botón. |
| `attachKind` | `"files" \| "photos"` | `"files"` | Qué se adjunta: el menú «+» con conectores y documentos, o un botón de imagen. Ese botón abre la galería o la cámara y deja las fotos en miniatura (la nota para el barbero en la reserva). |
| `maxFiles / maxSizeMb` | `number` | `10 / 25` | Los límites del adjunto; se muestran en el menú. |

### Aspecto

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `compact` | `boolean` | `false` | Una fila, para el pie de un hilo. |
| `disclaimer` | `boolean` | `true` | Muestra bajo el campo el aviso de que el agente puede cometer errores. |

## Cuándo usarlo

- La persona escribe al agente, adjunta archivos o dicta.

Es otra pieza si:

- Es un campo de texto normal → `textarea`
- Hace falta el chat entero → `chat-panel`

## Guías

- Sí: Una sola caja por pantalla: es la misma en el panel, en pantalla completa y al volver de la voz.
- Sí: Deja el aviso «puede cometer errores» salvo en un pie muy apretado.
- No: No metas el aviso de novedad en el panel: ahí no cabe; va en la pantalla completa.
- No: No la uses como buscador: para buscar está GlobalSearch.

Relacionados: chat-thread, chat-panel, chat-screen, chat-voice-mode
