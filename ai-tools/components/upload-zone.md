# UploadZone

Zona de arrastrar y soltar con la Drag & Drop API nativa y clic como alternativa. Valida tipo, tamaño y cantidad, acepta una comprobación extra síncrona y tiene una variante con la identidad de IA.

Familia: Archivos · Doc: `/docs#/components/upload-zone` · Fuente: `src/components/upload/UploadZone.tsx`

```ts
import { UploadZone } from "@/components/upload"
```

## Props

### Archivos

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `value` | `File[]` | `[]` | Archivos seleccionados. El componente es controlado. |
| `onChange` | `(files: File[]) => void` |  | Nueva lista tras soltar, elegir o quitar un archivo. |
| `multiple` | `boolean` | `false` | Permite varios archivos y acumula selecciones. |

### Qué se admite

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `accept` | `string` |  | Extensiones o MIME admitidos (`.pdf,image/*`). |
| `maxFiles` | `number` |  | Cantidad máxima total, contando los ya seleccionados. |
| `maxSizeMB` | `number` |  | Tamaño máximo por archivo en megabytes. |
| `validate` | `(files: File[]) => string \| null \| undefined` |  | Comprobación síncrona extra. Devuelve un mensaje para rechazar la selección. |

### Textos

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `label` | `string` |  | Etiqueta sobre la zona. |
| `description` | `string` |  | Texto de ayuda; se oculta cuando hay error. |
| `idleText` | `string` | `"Arrastra un archivo o haz clic para elegirlo"` | Texto en reposo donde se puede arrastrar. Bajo 1024 px no sale. |
| `tapText` | `string` | `"Toca para elegir un archivo"` | Lo que dice bajo 1024 px, donde no se arrastra. Pásalo si `idleText` nombra algo concreto: «Toca para elegir la factura». |
| `activeText` | `string` | `"Drop files here..."` | Texto mientras se arrastra encima. |
| `error` | `string` |  | Error externo con prioridad sobre el local. |

### Aspecto

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `isAI` | `boolean` | `false` | Aplica el borde y barrido con el gradiente de IA. |
| `disabled` | `boolean` | `false` | Bloquea arrastre, clic y eliminación. |
| `className` | `string` |  | Clases extra para el contenedor. |

## Cuándo usarlo

- Subir archivos es lo principal y conviene poder arrastrarlos.

Es otra pieza si:

- Es un campo más del formulario → `file-upload`
- Son registros en CSV → `import-csv-panel`

## Guías

- Sí: Úsala como carga principal de una pantalla, con espacio suficiente para arrastrar.
- Sí: Si pasas `idleText`, pasa también `tapText`: es lo que se lee en el teléfono.
- Sí: Combina `validate` con reglas de negocio (duplicados, nombres, cuotas).
- No: No la pongas dentro de una fila de formulario estrecha; ahí va FileUpload.
- No: No uses `isAI` solo por estética: reserva el gradiente para funciones asistidas.

Relacionados: file-upload, attachment-list, import-csv-panel, ai-button

## Ejemplos

### Solo imágenes

Con `accept="image/*"` el mensaje de rechazo se genera solo: «Acepta imágenes».

```tsx
const [files, setFiles] = React.useState<File[]>([]);

<UploadZone
  value={files}
  onChange={setFiles}
  label="Portada"
  accept="image/*"
  maxSizeMB={2}
  idleText="Arrastra la portada o haz clic"
  activeText="Suelta la imagen"
  description="PNG, JPG o WebP de hasta 2 MB."
/>
```

### Validación extra con `validate`

Después de tipo y tamaño, puedes devolver un mensaje propio para rechazar la selección. Aquí, nombres duplicados.

```tsx
const [files, setFiles] = React.useState<File[]>([]);

const rejectDuplicates = (incoming: File[]) => {
  const names = new Set(files.map((file) => file.name));
  const dup = incoming.find((file) => names.has(file.name));
  return dup ? `"${dup.name}" ya está en la lista.` : null;
};

<UploadZone
  value={files}
  onChange={setFiles}
  multiple
  label="Soportes"
  idleText="Arrastra las facturas o haz clic"
  description="Cada archivo solo puede cargarse una vez."
  validate={rejectDuplicates}
/>
```

### Variante IA

Con `isAI` el borde y el barrido de hover usan el gradiente de IA; úsala cuando la carga alimenta una función asistida.

```tsx
<UploadZone
  value={files}
  onChange={setFiles}
  isAI
  multiple
  accept=".pdf,.docx"
  idleText="Sube las facturas y Clipper llena los gastos"
  description="Clipper leerá PDF y Word."
/>
```

### Error externo y deshabilitada

```tsx
<UploadZone value={[]} idleText="Arrastra archivos aquí" error="No se pudo conectar con el almacenamiento." />
<UploadZone value={[]} idleText="Arrastra archivos aquí" description="La caja de este mes ya se cerró." disabled />
```

## Con datos reales

### Subir con avance y reintento

Elige una imagen y súbela. Con «Que falle», los archivos siguen elegidos y el botón pasa a «Intentar de nuevo».

- `UploadZone` solo elige los archivos; subirlos y enseñar el avance es de la pantalla.
- La lista se vacía en `onSuccess`: si falla, nadie vuelve a buscar las fotos.
- Cambiar los archivos borra el error anterior (`upload.reset()`).

```tsx
const [files, setFiles] = React.useState<File[]>([]);
const [percent, setPercent] = React.useState(0);

const upload = useMutation({
  mutationFn: (selected: File[]) => uploadPhotos(selected, { onProgress: setPercent }),
  onMutate: () => setPercent(0),
  onSuccess: (count) => {
    toast.success(count === 1 ? "1 foto subida" : `${count} fotos subidas`);
    setFiles([]);
  },
});

<UploadZone
  value={files}
  onChange={(next) => {
    setFiles(next);
    upload.reset();
  }}
  accept="image/*"
  multiple
  maxFiles={6}
  maxSizeMB={5}
  idleText="Arrastra las fotos o elígelas"
  activeText="Suéltalas aquí"
  disabled={upload.isPending}
/>
{(upload.isPending || upload.isError) && (
  <UploadProgress
    value={percent}
    status={upload.isError ? "error" : "uploading"}
    label="Subiendo las fotos"
    error="No se subieron. Siguen aquí para intentarlo de nuevo."
  />
)}
<Button disabled={files.length === 0 || upload.isPending} onClick={() => upload.mutate(files)}>
  {upload.isError ? "Intentar de nuevo" : "Subir fotos"}
</Button>
```
