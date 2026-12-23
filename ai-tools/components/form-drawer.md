# FormDrawer (beta)

Una tarea corta en un cajón o en un modal: unos campos, Cancelar y un botón que dice lo que hace. Envía con Enter, se bloquea mientras guarda y no se cierra a la mitad.

Familia: Bloques · Doc: `/docs#/components/form-drawer` · Fuente: `src/components/blocks/FormDrawer.tsx`

```ts
import { FormDrawer } from "@/components/blocks"
```

## Props

### Abrir

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `open` | `boolean` |  | Si la ventana está abierta. |
| `onClose` | `() => void` |  | Cancelar, la X, Escape o un toque fuera. Aquí se limpia lo escrito. |
| `as` | `"drawer" \| "modal"` | `"drawer"` | Cajón para varios campos; modal para una o dos preguntas. |
| `size` | `DrawerShellProps["size"]` | `"md"` | El ancho de la ventana. En un modal no hay `full`. |

### Textos

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title` | `string` |  | La acción, con su verbo. |
| `description` | `string` |  | Sobre quién o sobre qué. |
| `submitLabel` | `string` |  | Lo que hace el botón principal: «Guardar nota». |
| `submitIcon` | `ReactNode` |  | Su icono. Al guardar lo reemplaza el giro. |
| `cancelLabel` | `string` | `"Cancelar"` | El otro botón. |

### Enviar

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `onSubmit` | `() => void` |  | Enviar, con el botón o con Enter. Con `formId` lo hace el formulario de dentro. |
| `formId` | `string` |  | El `id` de un `<form>` que ya está dentro. Sin él, el bloque pone el suyo. |
| `disabled` | `boolean` | `false` | Falta algo: el principal se apaga. |
| `pending` | `boolean` | `false` | Se está guardando: el pie no responde y la ventana no se cierra. |
| `dirty` | `boolean` |  | Hay algo escrito. Bajo 1024 px, cerrar pregunta antes de perderlo. Sin esto lo nota solo: basta con escribir o elegir algo. |
| `tone` | `"danger"` |  | Lo que hace no se puede deshacer, o quita algo: el principal va en rojo y Enter no envía. |

### Contenido y pruebas

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `children` | `ReactNode` |  | Los campos, con `Field`. |
| `testId` | `string` |  | Identificador para pruebas (`data-testid`) del cuerpo. |
| `submitTestId` | `string` |  | El del botón principal. |

## Cuándo usarlo

- Crear o cambiar algo con pocos campos, sin dejar la pantalla.

Es otra pieza si:

- Ajustes que se guardan todos juntos → `settings-drawer`
- Armar algo mirando la agenda → `task-panel`
- Solo confirmar → `confirm-dialog`
- Pasos que dependen uno de otro → `stepper`

Trampas:

- En el teléfono, deslizar o cancelar con algo escrito pregunta «¿Descartar los cambios?». Lo nota solo; pasa `dirty` si tu campo no es un `input`.
- No cierra al enviar: ciérralo tú cuando el guardado salga bien.
- Un botón de dentro sin `type="button"` no envía el formulario: solo el del pie, o Enter.

## Guías

- Sí: Deja lo escrito si el guardado falla.
- No: No lo abras encima de otro cajón: dentro de un panel, es una página suya.

Relacionados: drawer-shell, modal-shell, field, settings-drawer, task-panel

## Ejemplos

### Una pregunta, en modal

Escribe y pulsa Enter. Mientras guarda no se puede cerrar.

```tsx
<FormDrawer
  as="modal"
  open={open}
  onClose={cerrar}
  title="Agregar etiqueta"
  description="Julián Torres"
  submitLabel="Guardar etiqueta"
  disabled={!texto.trim()}
  pending={guardar.isPending}
  onSubmit={guardarEtiqueta}
>
  <Field label="Etiqueta" required><Input value={texto} onChange={…} /></Field>
</FormDrawer>
```

### Con un formulario propio

Con React Hook Form el `<form>` es tuyo. El bloque solo necesita su `id`.

```tsx
<FormDrawer open={open} onClose={cerrar} title="Crear cliente" submitLabel="Crear cliente" formId="cliente" pending={crear.isPending}>
  <form id="cliente" onSubmit={form.handleSubmit(enviar)} className="flex flex-col gap-5">
    …
  </form>
</FormDrawer>
```

## Con datos reales

### Guardar y cerrar solo si salió bien

Escribe una nota y guárdala. Con «Que falle», el cajón sigue abierto y la nota sigue escrita.

- `pending` bloquea el pie y el cierre mientras se guarda: no hay doble envío.
- `close` solo se llama en `onSuccess`. Si falla, la persona no vuelve a escribir.
- Cerrar limpia lo escrito, también al cancelar.

```tsx
const [open, setOpen] = React.useState(false);
const [note, setNote] = React.useState("");
const close = () => {
  setOpen(false);
  setNote("");
};

const save = useMutation({
  mutationFn: saveNote,
  onSuccess: () => {
    toast.success("Nota guardada");
    close();
  },
  onError: toastError,
});

<FormDrawer
  open={open}
  onClose={close}
  title="Agregar nota"
  description="Julián Torres"
  submitLabel="Guardar nota"
  disabled={!note.trim()}
  pending={save.isPending}
  onSubmit={() => save.mutate(note)}
>
  <Field label="Nota" required>
    <Textarea value={note} onChange={(event) => setNote(event.target.value)} />
  </Field>
</FormDrawer>
```
