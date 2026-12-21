# MultiSelect

Un combobox controlado para elegir varias opciones, que muestra lo elegido como chips removibles dentro del trigger. Úsalo cuando haga falta combinar etiquetas, áreas o habilidades sin abandonar el formulario.

Familia: Formularios · Doc: `/docs#/components/multi-select` · Fuente: `src/components/forms/MultiSelect.tsx`

```ts
import { MultiSelect } from "@/components/forms"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `options` | `MultiSelectOption[]` |  | Lista de opciones: value, label y, opcionales, description, leading (avatar o miniatura), meta (un dato corto a la derecha, como cuántas hay) y disabled. Se filtra por label y description. |
| `value` | `string[]` | `[]` | Valores seleccionados (controlado). |
| `onValueChange` | `(value: string[]) => void` |  | Se llama con el arreglo completo al añadir o quitar una opción. |
| `placeholder` | `string` | `"Seleccionar opciones"` | Texto del trigger cuando no hay selección. |
| `searchPlaceholder` | `string` | `"Buscar..."` | Placeholder del campo de búsqueda del popover. |
| `emptyMessage` | `string` | `"No se encontraron resultados."` | Mensaje cuando la lista queda vacía. |
| `disabled` | `boolean` | `false` | Deshabilita el trigger completo. |
| `className` | `string` |  | Clases extra para el trigger. |
| `ariaLabel` | `string` |  | Nombre accesible del trigger cuando no va dentro de un Field con etiqueta. |
| `id` | `string` |  | Id del trigger, para enlazarlo con su etiqueta. |
| `onCreate` | `(text: string) => string \| null` |  | Deja crear una opción con lo escrito en el buscador (fila «Crear «texto»» o Enter). Devuelve el valor que se agrega, ya normalizado, o null si no vale. Sin ella no se puede crear. |
| `createLabel` | `(text: string) => string` | `(text) => `Crear «${text}»`` | El texto de la fila para crear. |
| `data-testid` | `string` |  | Identificador para pruebas (`data-testid`) del botón que abre la lista. |

## Cuándo usarlo

- Se eligen varias opciones de una lista de 5 o más, dentro de un formulario.

Es otra pieza si:

- Solo se elige una → `single-select`
- Son pocas y merecen descripción → `checkbox-card-group`
- Son pocas y solo nombres → `checkbox`

Trampas:

- Los chips hacen crecer el campo: con muchos elegidos, resume con `+N`.

## Guías

- Sí: Úsalo a partir de 5 opciones; con menos, un CheckboxCardGroup se lee mejor.
- Sí: Envuélvelo en un Field para etiqueta, ayuda y error.
- Sí: Ordena las opciones por frecuencia de uso o alfabéticamente.
- Sí: Para etiquetas libres (las del cliente), pasa `onCreate` y normaliza ahí (minúsculas, sin espacios dobles): así no se usa un `<datalist>` del navegador.

Relacionados: single-select, searchable-select, checkbox-card-group, field, badge

## Ejemplos

### Controlado

El valor es un arreglo de strings; cada chip tiene su propia X para quitarlo.

```tsx
const [value, setValue] = React.useState<string[]>([]);

<MultiSelect
  options={[
    { value: "leadership", label: "Liderazgo" },
    { value: "communication", label: "Comunicación" },
    { value: "data", label: "Análisis de datos" },
  ]}
  value={value}
  onValueChange={setValue}
/>
```

### Con descripciones y opción deshabilitada

```tsx
<Field label="Áreas participantes" description="Finanzas no puede añadirse desde aquí.">
  <MultiSelect
    options={[
      { value: "sales", label: "Comercial", description: "Equipos de venta y preventa" },
      { value: "finance", label: "Finanzas", description: "Solo lectura", disabled: true },
    ]}
    value={value}
    onValueChange={setValue}
    placeholder="Elige una o varias áreas"
  />
</Field>
```

### Con límite de selección

El límite vive en el onValueChange del consumidor; el componente no lo impone.

```tsx
const MAX = 2;
const handleChange = (next: string[]) => setValue(next.slice(0, MAX));

<Field label="Habilidades prioritarias" error={value.length >= MAX ? `Máximo ${MAX} habilidades.` : undefined}>
  <MultiSelect options={options} value={value} onValueChange={handleChange} placeholder="Hasta dos habilidades" />
</Field>
```

## Con datos reales

### Elegir, guardar o descartar

Cambia los servicios: aparecen «Guardar» y «Descartar». Si falla, tu elección se queda para intentarlo de nuevo.

- Lo guardado y lo que se está editando son dos estados: descartar es volver al primero.
- `saved` solo cambia en `onSuccess`, así que el botón no se apaga si el guardado falló.
- Guardar cada clic por separado mandaría una petición por opción.

```tsx
const [saved, setSaved] = React.useState(barber.services);
const [draft, setDraft] = React.useState(saved);
const isDirty = draft.join() !== saved.join();

const save = useMutation({
  mutationFn: saveServices,
  onSuccess: (services) => {
    setSaved(services);
    toast.success("Servicios guardados");
  },
  onError: toastError,
});

<Field label="Servicios de Mateo" error={draft.length === 0 ? "Elige al menos un servicio." : undefined}>
  <MultiSelect options={services} value={draft} onValueChange={setDraft} disabled={save.isPending} />
</Field>
<Button disabled={!isDirty || draft.length === 0 || save.isPending} onClick={() => save.mutate(draft)}>
  Guardar servicios
</Button>
<Button variant="ghost" disabled={!isDirty || save.isPending} onClick={() => setDraft(saved)}>
  Descartar
</Button>
```
