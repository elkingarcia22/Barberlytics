# Command

Paleta de comandos con búsqueda difusa, grupos y atajos, basada en cmdk; el ítem activo se resalta con una píldora que se desliza entre opciones. Úsala como buscador global (⌘K) o como lista filtrable dentro de un Popover o Combobox.

Familia: Primitivos · Doc: `/docs#/components/command` · Fuente: `src/components/ui/command.tsx`

```ts
import { Command, CommandDialog, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandSeparator, CommandShortcut } from "@/components/ui/command"
```

## Props

### `Command`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `loop` | `boolean` | `false` | Al llegar al final de la lista, las flechas vuelven al inicio. |
| `filter` | `(value, search, keywords) => number` |  | Función de puntuación personalizada para el filtrado. |
| `shouldFilter` | `boolean` | `true` | Desactívalo si filtras en el servidor. |

### `CommandDialog`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `open / onOpenChange` | `boolean / (open) => void` |  | Estado del diálogo; hereda todas las props de Dialog. |
| `title / description` | `string` |  | Texto accesible (visualmente oculto) del diálogo. |
| `showCloseButton` | `boolean` | `false` | Muestra la X de cierre del Dialog. |

### `CommandItem`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `value` | `string` |  | Valor usado para filtrar; por defecto es el texto del ítem. |
| `onSelect` | `(value: string) => void` |  | Se dispara con clic o Enter. |
| `data-checked` | `boolean` |  | Muestra el icono de check al final del ítem. |

### `CommandGroup`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `heading` | `string` |  | Título del grupo. |

## Cuándo usarlo

- Se arma una lista con búsqueda y grupos dentro de otra pieza.

Es otra pieza si:

- Es la búsqueda de todo el producto → `global-search`
- Es un campo para elegir un valor → `searchable-select`
- Es corta y no hace falta buscar → `dropdown-menu`

Trampas:

- Bajo 1024 px, `CommandDialog` ocupa la pantalla: con el teclado abierto, una ventana no deja ver los resultados.

## Guías

- Sí: Agrupa los resultados por tipo y ordena los grupos por frecuencia de uso.
- Sí: Muestra un `CommandEmpty` con una acción alternativa cuando no hay coincidencias.
- Sí: Registra el atajo ⌘K/Ctrl+K si la paleta es global.
- No: No metas más de 7-8 ítems por grupo sin filtrar; el usuario se pierde.
- No: No dupliques atajos entre ítems.

Relacionados: dialog, popover, dropdown-menu, fluid-highlight

## Ejemplos

### En línea

Escribe para filtrar; navega con las flechas y confirma con Enter.

```tsx
<Command className="rounded-xl border shadow-card">
  <CommandInput placeholder="Escribe un comando o busca…" />
  <CommandList>
    <CommandEmpty>Sin resultados.</CommandEmpty>
    <CommandGroup heading="Sugerencias">
      <CommandItem><Calendar /> Calendario</CommandItem>
      <CommandItem><Scissors /> Catálogo de servicios</CommandItem>
      <CommandItem><Users /> Clientes</CommandItem>
    </CommandGroup>
    <CommandSeparator />
    <CommandGroup heading="Cuenta">
      <CommandItem><User /> Perfil <CommandShortcut>⌘P</CommandShortcut></CommandItem>
      <CommandItem><Settings /> Ajustes <CommandShortcut>⌘,</CommandShortcut></CommandItem>
    </CommandGroup>
  </CommandList>
</Command>
```

### Como diálogo (⌘K)

`CommandDialog` envuelve la paleta en un Dialog; el atajo global se registra con un listener de teclado.

```tsx
const [open, setOpen] = React.useState(false);

React.useEffect(() => {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      setOpen((value) => !value);
    }
  };
  document.addEventListener("keydown", onKeyDown);
  return () => document.removeEventListener("keydown", onKeyDown);
}, []);

<Button variant="outline" onClick={() => setOpen(true)}>Abrir paleta <kbd>⌘K</kbd></Button>
<CommandDialog open={open} onOpenChange={setOpen} title="Paleta de comandos" description="Busca una acción o una página">
  <CommandInput placeholder="Escribe un comando o busca…" />
  <CommandList>
    <CommandEmpty>Sin resultados.</CommandEmpty>
    …
  </CommandList>
</CommandDialog>
```

### Selección múltiple

`data-checked` en el ítem muestra la marca de verificación; `onSelect` alterna el valor.

```tsx
const [selected, setSelected] = React.useState<string[]>(["Fade"]);

<Command>
  <CommandInput placeholder="Filtrar servicios…" />
  <CommandList>
    <CommandEmpty>Ningún servicio coincide.</CommandEmpty>
    <CommandGroup heading="Servicios">
      {SERVICES.map((service) => (
        <CommandItem key={service} value={service} data-checked={selected.includes(service)} onSelect={() => toggle(service)}>
          {service}
        </CommandItem>
      ))}
    </CommandGroup>
  </CommandList>
</Command>
```
