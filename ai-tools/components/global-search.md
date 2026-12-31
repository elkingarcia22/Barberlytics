# GlobalSearch

La búsqueda general del producto: un solo campo para abrir un registro, ir a una pantalla o preguntar al agente. Quien la monta le pasa el índice: sus registros y su árbol de navegación. El componente se encarga del filtrado sin tildes, de las pestañas de alcance, del recuento y de los atajos. En el shell ya viene puesta en la cabecera y se abre con ⌘K. En la aplicación lleva su propio motor: encuentra pantallas, clientes, equipo, servicios, productos y ajustes según el rol, aunque se escriba con un error.

Familia: Navegación · Doc: `/docs#/components/global-search` · Fuente: `src/components/search/GlobalSearch.tsx`

```ts
import { GlobalSearch } from "@/components/search"
```

## Props

### Lo que encuentra

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `objects` | `SearchObjectItem[]` |  | Registros del producto. Cada uno con `title`, `meta` visible, `keywords` invisibles y su `onSelect`. |
| `navigate` | `SearchNavigateItem[]` |  | Destinos. `path` es la ruta legible completa: se pinta como migas y se busca por cualquier tramo. |
| `engine` | `SearchEngine` |  | Un buscador propio en lugar del filtro por palabras: `search(query)` devuelve la respuesta, los grupos y lo corregido. `load` prepara el índice al abrir y `examples` son las búsquedas de muestra. Con `isQuestion`, preguntar al agente va primero; `isPending` espera lo que falta y `notice` avisa de lo que no cargó. Un grupo dice con `maxInAll` cuántos enseña en «Todo». Lo usan la aplicación y la documentación. |
| `scope` | `string` |  | Sobre qué se busca; se muestra en la barra inferior como «Alcance». |

### Preguntar a Clipper

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `onAsk` | `(question: string) => void` |  | Habilita preguntar al agente con lo escrito. Sin esto no hay grupo de preguntas. |
| `askHint` | `string` |  | Una línea que explica dónde responde la pregunta. |
| `askSuggestions` | `string[]` |  | Preguntas que se ofrecen antes de escribir (hasta dos). Pásale las de la pantalla en la que se está. |

### Antes de escribir

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `actions` | `SearchActionItem[]` |  | Acciones que se ofrecen siempre. Las de la pantalla abierta no hace falta pasarlas: llegan solas desde su barra de acciones (`usePublishSearchActions`). |
| `contextLabel` | `string` |  | El nombre de la pantalla actual; rotula el grupo «Acciones rápidas · Calendario». |
| `recentsKey` | `string \| null` | `"thema.search.recents"` | Dónde se recuerdan en el navegador los últimos resultados abiertos. `null` para no recordarlos. |

### Cómo se abre

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `variant` | `"dialog" \| "inline"` | `"dialog"` | `inline` es un campo en la página con los resultados debajo, sin ventana. `className` va en su superficie. |
| `hasShortcut` | `boolean` | `false` | En `inline`, ⌘K, «/» y `openGlobalSearch()` llevan a este campo en vez de abrir la ventana de la cabecera. Uno por página. |
| `hideTrigger` | `boolean` | `false` | Quita su botón cuando la pantalla ya trae uno propio, que la abre con `openGlobalSearch()`. ⌘K sigue igual. |

### Textos

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `placeholder` | `string` | `"Buscar o preguntar"` | Texto del campo. |
| `triggerLabel` | `string` |  | Texto del disparador en la cabecera; por defecto, el del campo. |
| `idleHint` | `React.ReactNode` |  | En `inline`, lo que se lee en el campo mientras nadie lo usa: un ejemplo de búsqueda. |
| `mark` | `React.ReactNode` |  | Glifo del campo. Por defecto la chispa de IA si se puede preguntar, y la lupa si no. |

## Cuándo usarlo

- Se busca en todo el producto: un registro, una pantalla o una pregunta.

Es otra pieza si:

- Se filtra una lista que ya se ve → `search-field`
- Se elige un valor en un formulario → `searchable-select`

Trampas:

- Bajo 1024 px ocupa la pantalla, con el campo arriba y los resultados sobre el teclado.
- Filtra en el navegador: con más de unos cientos de registros, filtra en el servidor y pasa el resultado.
- Con `engine`, `objects` y `navigate` no se usan: todo lo que se encuentra lo da el motor.
- El motor no sabe de permisos: pásale solo lo que puede ver quien busca.

## Guías

- Sí: Con el campo vacío deja que hable el contexto: acciones de la pantalla, una pregunta sobre ella y lo último abierto. El índice entero llega al escribir.
- Sí: Deja que el shell la monte: así el atajo ⌘K y su sitio en la cabecera son los mismos en todo el producto.
- Sí: Pon en `meta` lo que distingue a dos registros con el mismo nombre: tipo, estado, cifras.
- Sí: Usa `keywords` para alias y jerga que la gente escribe pero que no quieres pintar en la fila.
- Sí: Usa `variant="inline"` en una portada o una pantalla que gira en torno a buscar. En las demás, la de la cabecera.
- Sí: Pasa `scope` cuando la búsqueda no abarque todo: la sucursal o el espacio activo.
- No: No pases `onAsk` si no hay un agente que responda; la fila de preguntas prometería algo que no ocurre.

Relacionados: thema-product-header, admin-shell, command

## Ejemplos

### El índice

Dos listas y sus acciones. Los objetos se buscan por título, por su contexto y por palabras clave que no se pintan; los destinos, por cualquier tramo de su ruta.

```tsx
const objects = [
  { id: "c1", title: "Santiago Pérez", meta: ["cliente", "14 visitas", "Sede Centro"], onSelect: abrirCliente },
  { id: "c2", title: "Mateo Rojas", meta: ["cliente", "12 visitas"], onSelect: abrirCliente },
];

const navigate = [
  { id: "clientes", path: ["Clientes"], onSelect: () => navigate("/clientes") },
];
```

### En la página

Con `variant="inline"` es un campo grande: se escribe en él y los resultados crecen debajo, sobre la página, sin abrir una ventana. Es la entrada del Inicio de esta documentación. `idleHint` es lo que se lee mientras nadie lo usa y, con `hasShortcut`, ⌘K y «/» llevan a él.

```tsx
<GlobalSearch
  variant="inline"
  hasShortcut
  engine={buscador}
  placeholder="Busca o pregunta algo"
  idleHint="Busca un botón primario"
/>
```

### Sin agente

Sin `onAsk` desaparecen la pestaña y el grupo de preguntas. La marca del campo pasa del gradiente de IA al de marca: la búsqueda no promete algo que no puede hacer. Es como la monta la documentación.

```tsx
<GlobalSearch
  objects={componentes}
  navigate={fundamentos}
  placeholder="Busca un componente o un fundamento"
  scope="Sistema de diseño · v0.1"
/>
```

### En el shell

`AdminShell` ya la pone en la cabecera con los registros de demostración y los destinos derivados de su árbol de navegación, y preguntar abre el panel del agente. Para cambiar el índice se pasa `search` en su configuración; `chrome.search: false` la quita.

```tsx
<AdminShell
  config={{
    search: {
      objects: misRegistros,
      scope: sucursalActiva.name,
    },
  }}
>
  …
</AdminShell>
```
