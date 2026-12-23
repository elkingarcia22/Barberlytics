# Alert

Aviso en línea que llama la atención sobre un mensaje sin interrumpir el flujo. Úsalo para contextualizar una pantalla o sección con información, éxito, advertencia o error; para mensajes efímeros usa un toast.

Familia: Primitivos · Doc: `/docs#/components/alert` · Fuente: `src/components/ui/alert.tsx`

```ts
import { Alert, AlertTitle, AlertDescription, AlertAction } from "@/components/ui/alert"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `variant` | `"default" \| "info" \| "success" \| "warning" \| "destructive"` | `"default"` | Intención semántica; tiñe borde, fondo, texto e icono. |
| `children` | `React.ReactNode` |  | Un SVG opcional como primer hijo, seguido de AlertTitle, AlertDescription y AlertAction. |
| `AlertAction` | `React.ComponentProps<"div">` |  | Contenedor posicionado en la esquina superior derecha para un botón o enlace. |
| `...props` | `React.ComponentProps<"div">` |  | Atributos nativos del contenedor (role="alert" ya viene puesto). |

## Cuándo usarlo

- Un mensaje que debe quedarse junto a lo que explica: una advertencia, un fallo de carga.

Es otra pieza si:

- Confirma algo puntual → `thema-toaster`
- Pide una decisión sobre una propuesta → `attention-strip`
- Es el error de un campo → `field`
- Son casos por atender → `attention-center`

## Guías

- Sí: Coloca el aviso cerca del contenido al que se refiere.
- Sí: Acompaña las variantes de color con un icono para no depender solo del color.
- Sí: Escribe un título corto y deja el detalle en la descripción.
- No: No apiles más de dos alertas en la misma vista.
- No: No pongas más de una acción dentro de `AlertAction`.

Relacionados: alert-dialog, badge, sonner

## Ejemplos

### Variantes semánticas

El color comunica la intención: informa, confirma, advierte o bloquea.

```tsx
<Alert variant="info">
  <Info />
  <AlertTitle>Nuevo horario de festivos</AlertTitle>
  <AlertDescription>El 25 de diciembre la sucursal abre de 9 a 13.</AlertDescription>
</Alert>
<Alert variant="success">
  <CheckCircle2 />
  <AlertTitle>Nómina enviada</AlertTitle>
  <AlertDescription>Los 8 barberos ya tienen su comprobante.</AlertDescription>
</Alert>
<Alert variant="warning">
  <AlertTriangle />
  <AlertTitle>Quedan 3 citas sin confirmar</AlertTitle>
  <AlertDescription>Son de mañana antes de las 11.</AlertDescription>
</Alert>
<Alert variant="destructive">
  <ShieldAlert />
  <AlertTitle>No se pudo enviar el SMS</AlertTitle>
  <AlertDescription>El número de Andrés no es válido.</AlertDescription>
</Alert>
```

### Sin icono

Sin SVG el contenido ocupa todo el ancho; funciona bien para notas neutras.

```tsx
<Alert>
  <AlertTitle>Modo de solo lectura</AlertTitle>
  <AlertDescription>Estás viendo una versión archivada de este informe.</AlertDescription>
</Alert>
```

### Con acción y cierre

`AlertAction` se ancla a la esquina superior derecha; el estado de visibilidad lo controla el padre.

```tsx
const [visible, setVisible] = React.useState(true);

{visible && (
  <Alert variant="info">
    <Info />
    <AlertTitle>Hay una versión nueva</AlertTitle>
    <AlertDescription>Actualiza la app para ver los últimos informes.</AlertDescription>
    <AlertAction>
      <Button variant="ghost" size="icon-xs" aria-label="Cerrar" onClick={() => setVisible(false)}>
        <X />
      </Button>
    </AlertAction>
  </Alert>
)}
```
