# SearchableSelect

Un select de una sola opción con búsqueda integrada en el popover, filtrada por cmdk. Úsalo cuando la lista supera las diez opciones o quien la usa sabe lo que busca y prefiere escribir a desplazarse.

Familia: Formularios · Doc: `/docs#/components/searchable-select` · Fuente: `src/components/forms/SearchableSelect.tsx`

```ts
import { SearchableSelect } from "@/components/forms"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `options` | `SearchableSelectOption[]` |  | Opciones con value, label, description, keywords, leading (avatar o miniatura) y disabled. Todas son opcionales salvo las dos primeras. Se filtra por label, description y keywords con la regla de todos los buscadores (`matchesSearchText`). Mira todas las palabras, sin tildes, y un celular escrito como sea. |
| `value` | `string` |  | Valor seleccionado (controlado). |
| `onValueChange` | `(value: string) => void` |  | Se llama al elegir; el popover se cierra solo. |
| `placeholder` | `string` | `"Selecciona una opción"` | Texto del trigger sin selección. |
| `searchPlaceholder` | `string` | `"Buscar…"` | Placeholder del CommandInput. |
| `emptyMessage` | `string` | `"No se encontraron resultados."` | Mensaje cuando el filtro no coincide con nada. |
| `disabled` | `boolean` | `false` | Deshabilita el trigger. |
| `className` | `string` |  | Clases extra para el trigger. |
| `defaultOpen` | `boolean` | `false` | Abre la lista al aparecer, cuando lo siguiente es elegir. |
| `onOpenChange` | `(open: boolean) => void` |  | Avisa al abrirse y al cerrarse, también al elegir. |
| `onCreate` | `(text: string) => string \| null` |  | Deja crear lo que no está en la lista: al escribir algo nuevo aparece la fila para crearlo. Devuelve el valor que queda elegido; súmalo tú a `options`. |
| `createLabel` | `(text: string) => string` | `«Crear «texto»»` | El texto de la fila para crear. |
| `id` | `string` |  | Para enlazarlo con su `<label htmlFor>`. |
| `aria-label` | `string` |  | El nombre del campo cuando no hay etiqueta visible; sin él ni `id`, el `placeholder`. |

## Cuándo usarlo

- Se elige una entre más de 10 opciones, o entre nombres propios: clientes, ciudades.
- Hay que encontrar por algo que no se ve, como el celular (`keywords`).
- Se repiten nombres que alguien escribe, como una marca: sugiere los que ya hay y crea el nuevo (`onCreate`).

Es otra pieza si:

- La lista es corta → `single-select`
- Se eligen varias → `multi-select`
- Son 2 o 3 opciones → `segmented-control`
- Son acciones, no valores → `command`

Trampas:

- Filtra lo que ya está cargado: con miles de opciones, busca en el servidor.

## Guías

- Sí: Úsalo a partir de ~10 opciones o con nombres propios (personas, ciudades).
- Sí: Aprovecha `description` para desambiguar homónimos.
- Sí: Si las opciones son personas, pon `keywords: personSearchText(persona)` para que se encuentren por celular y correo aunque no se muestren.
- Sí: Personaliza `emptyMessage` con una acción posible cuando exista.

Relacionados: single-select, multi-select, select, field, popover

## Ejemplos

### Controlado con filtro

Abre el popover y escribe: la lista se filtra por el label y la descripción de cada opción.

```tsx
const [value, setValue] = React.useState<string>("fade");

<SearchableSelect
  options={[
    { value: "cut", label: "Corte clásico", description: "30 min · $35.000" },
    { value: "fade", label: "Degradado", description: "45 min · $42.000" },
    { value: "kid", label: "Corte de niño", description: "25 min · $25.000" },
  ]}
  value={value}
  onValueChange={setValue}
  placeholder="Elige un servicio"
  searchPlaceholder="Buscar servicio"
/>
```

### Con descripciones, requerido y opción deshabilitada

El error desaparece al elegir un barbero.

```tsx
<Field label="Barbero" required error={value ? undefined : "Elige un barbero para continuar."}>
  <SearchableSelect
    options={[
      { value: "daniela", label: "Daniela Osorio", description: "Libre a las 3:30 p. m." },
      { value: "santiago", label: "Santiago Ríos", description: "Sin huecos hoy", disabled: true },
    ]}
    value={value}
    onValueChange={setValue}
    placeholder="Elige un barbero"
    emptyMessage="Ningún barbero coincide"
  />
</Field>
```

### Con avatar o miniatura

`leading` pinta la cara del cliente (o la miniatura de un servicio, con `IconTile src`). Sale en cada opción y en el botón con la opción elegida. La búsqueda mira el label y la descripción, no el id.

```tsx
<SearchableSelect
  options={clients.map((client) => ({
    value: client.id,
    label: client.name,
    description: client.phone,
    leading: (
      <Avatar size="sm">
        {client.avatarUrl && <AvatarImage src={client.avatarUrl} alt="" />}
        <AvatarFallback>{initials(client.name)}</AvatarFallback>
      </Avatar>
    ),
  }))}
  value={clientId}
  onValueChange={setClientId}
/>
```

### Crear lo que no está

Con `onCreate` se sugieren los que ya existen y se crea el nuevo al escribirlo. Escribe «Suavecito» y pulsa Enter. No ofrece crear uno que ya está, aunque cambien las mayúsculas.

```tsx
const [brand, setBrand] = React.useState("");
const [brands, setBrands] = React.useState(["Johnny B", "Tec Italy"]);

<SearchableSelect
  options={brands.map((name) => ({ value: name, label: name }))}
  value={brand}
  onValueChange={setBrand}
  onCreate={(text) => {
    setBrands((current) => [...current, text]);
    return text;
  }}
  placeholder="Elige o escribe una marca"
/>
```

### Deshabilitado

```tsx
<SearchableSelect options={clients} value="andres" disabled />
```
