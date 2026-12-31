# SectionHeader

El encabezado de una sección interna de página: eyebrow, título en 18px, descripción y un slot de acciones abajo a la derecha. Lo cierra una línea. Úsalo para separar bloques dentro de una misma vista, entre el PageHeader y el contenido.

Familia: Utilidades · Doc: `/docs#/components/section-header` · Fuente: `src/components/utility/SectionHeader.tsx`

```ts
import { SectionHeader } from "@/components/utility"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title` | `string` |  | Título de la sección, renderizado como h3. |
| `description` | `string` |  | Texto secundario bajo el título. |
| `eyebrow` | `string` |  | Texto pequeño sobre el título: paso, categoría o contexto. |
| `actions` | `React.ReactNode` |  | Botones alineados a la derecha, con gap de 8px. |
| `...props` | `React.HTMLAttributes<HTMLDivElement>` |  | Atributos del contenedor. |

## Cuándo usarlo

- Una pantalla tiene varios bloques y cada uno lleva su título.

Es otra pieza si:

- Es el título de toda la pantalla → `page-header`
- Agrupa campos de un formulario → `form-section`

## Guías

- Sí: Uno por bloque de contenido; deja que la línea inferior separe las secciones.
- Sí: Limita las acciones a dos y hazlas secundarias (outline o ghost).
- Sí: Usa el eyebrow para el contexto que el título no necesita repetir.
- No: No lo uses como encabezado de página: para eso está PageHeader.
- No: No apiles dos SectionHeader sin contenido entre ellos.

Relacionados: page-header, form-section, button

## Ejemplos

### Título y descripción

```tsx
<SectionHeader title="Actividad reciente" description="Últimos 30 días." />
```

### Con acciones que cambian la sección

La descripción cuenta de nuevo al agregar a alguien.

```tsx
<SectionHeader
  title="Equipo"
  description={`${count} personas en esta sucursal.`}
  actions={<Button size="sm" onClick={add}><Plus /> Agregar</Button>}
/>
```

### Eyebrow y varias acciones

```tsx
<SectionHeader
  eyebrow="Hoy"
  title="Próximas citas"
  actions={
    <>
      <Button size="sm" variant="ghost"><Filter /> Filtrar</Button>
      <Button size="sm" variant="outline">Ver todo</Button>
    </>
  }
/>
```
