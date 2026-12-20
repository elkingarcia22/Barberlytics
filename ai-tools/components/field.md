# Field

El envoltorio de un control de formulario: etiqueta, descripción, error y estado deshabilitado, con los ids y aria-describedby inyectados en el hijo. Úsalo alrededor de cualquier Input, Textarea o Select para que todos los campos compartan la misma jerarquía y accesibilidad.

Familia: Formularios · Doc: `/docs#/components/field` · Fuente: `src/components/forms/Field.tsx`

```ts
import { Field } from "@/components/forms"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `label` | `string` |  | Texto de la etiqueta. Se enlaza al hijo mediante htmlFor/id. |
| `description` | `string` |  | Ayuda contextual bajo el control. Se oculta mientras haya error. |
| `error` | `string` |  | Mensaje de error; se anuncia vía aria-describedby y marca el control con aria-invalid, que Input, Textarea y PhoneInput pintan con borde y anillo destructivos. |
| `required` | `boolean` | `false` | Añade el asterisco rojo a la etiqueta. |
| `disabled` | `boolean` | `false` | Atenúa la etiqueta y propaga disabled al hijo. |
| `children` | `React.ReactNode` |  | El control. Si es un elemento válido recibe id, disabled y aria-describedby. |
| `...props` | `React.HTMLAttributes<HTMLDivElement>` |  | Atributos del contenedor. |

## Cuándo usarlo

- Cualquier control de un formulario: pone la etiqueta, la ayuda y el error, y los enlaza.

Es otra pieza si:

- Es una fila de configuración con el control a la derecha → `settings`
- Agrupas varios campos → `form-section`

Trampas:

- El `id` solo llega al primer control que lleva dentro: uno por Field.

## Guías

- Sí: Envuelve cada control de un formulario en un Field, incluso sin descripción.
- Sí: Escribe errores accionables: qué pasó y cómo corregirlo.
- Sí: Al intentar seguir con datos que faltan, marca el campo y repite el mensaje en un toast (en la reserva: toastMissing).
- Sí: Marca como requeridos solo los campos que bloquean el envío.
- No: No uses la descripción para repetir la etiqueta.

Relacionados: input, textarea, label, form-section, single-select

## Ejemplos

### Etiqueta y descripción

El hijo recibe el id de la etiqueta y el aria-describedby de la descripción sin configurar nada.

```tsx
<Field label="Nombre del equipo" description="Aparece en los reportes y en la sidebar.">
  <Input placeholder="Ej. Producto LATAM" />
</Field>
```

### Error en vivo

Cuando hay error, la descripción se oculta y el mensaje toma su lugar. Edita el correo para verlo.

```tsx
const [value, setValue] = React.useState("ana@thema");
const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

<Field
  label="Correo corporativo"
  required
  description="Usaremos este correo para enviarte las invitaciones."
  error={isValid ? undefined : "Escribe un correo válido, por ejemplo ana@empresa.com"}
>
  <Input type="email" value={value} onChange={(e) => setValue(e.target.value)} />
</Field>
```

### Con Textarea y deshabilitado

```tsx
<Field label="Objetivo del programa" disabled description="Solo un administrador puede editar este campo.">
  <Textarea defaultValue="Fortalecer las habilidades de liderazgo del equipo comercial." />
</Field>
```

### Piezas sueltas

FieldLabel, FieldDescription y FieldError sirven para layouts que Field no cubre, como un switch alineado a la derecha.

```tsx
<div className="flex items-start justify-between gap-6 rounded-xl border border-border/60 bg-surface p-4">
  <div className="space-y-1">
    <FieldLabel htmlFor="notify">Notificaciones semanales</FieldLabel>
    <FieldDescription>Resumen de avances cada lunes a las 8:00.</FieldDescription>
    {!enabled && <FieldError>Sin notificaciones no recibirás recordatorios.</FieldError>}
  </div>
  <Switch id="notify" checked={enabled} onCheckedChange={setEnabled} />
</div>
```

## Con datos reales

### Formulario con validación

Envíalo vacío: cada campo dice lo suyo. Con «Que falle», el servidor rechaza el correo y el error vuelve a ese campo.

- El esquema de Zod valida antes de enviar: lo que se puede saber aquí no se le pregunta al servidor.
- El error de un campo que manda la API (`fieldErrors`) se pinta en ese campo, no en un aviso suelto.
- Si falla, lo escrito se queda; solo se limpia cuando sale bien.

```tsx
const clientSchema = z.object({
  name: z.string().trim().min(2, "Escribe el nombre."),
  email: z.email("Escribe un correo válido."),
});

const form = useForm({ resolver: zodResolver(clientSchema), defaultValues: { name: "", email: "" } });
const { errors } = form.formState;

const save = useMutation({
  mutationFn: createClient,
  onSuccess: ({ name }) => {
    toast.success("Cliente creado", { description: name });
    form.reset();
  },
  onError: (error) => {
    const taken = isApiError(error) ? error.fieldErrors?.email?.[0] : undefined;
    if (taken) form.setError("email", { message: taken }, { shouldFocus: true });
    else toastError(error);
  },
});

<form noValidate onSubmit={form.handleSubmit((input) => save.mutate(input))}>
  <Field label="Nombre" required error={errors.name?.message}>
    <Input {...form.register("name")} />
  </Field>
  <Field label="Correo" required error={errors.email?.message}>
    <Input type="email" {...form.register("email")} />
  </Field>
  <Button type="submit" disabled={save.isPending}>
    {save.isPending ? "Creando…" : "Crear cliente"}
  </Button>
</form>
```
