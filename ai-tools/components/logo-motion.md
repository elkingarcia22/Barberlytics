# LogoMotion

El logo de Barberlytics con un gesto corto: latido y carga sobre la flecha, entrada y brillo sobre el logotipo. Se repite o hace el gesto una sola vez y se queda en el logo final.

Familia: Atmósfera y marca · Doc: `/docs#/components/logo-motion` · Fuente: `src/components/atmosphere/logo/LogoMotion.tsx`

```ts
import { LogoMotion } from "@/components/atmosphere"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `kind` | `"heartbeat" \| "loader" \| "entrance" \| "shine"` |  | El gesto. Latido y carga usan la flecha; entrada y brillo, el logotipo. |
| `height` | `number` | `56 (flecha) · 34 (logotipo)` | Alto del logo en px. |
| `loop` | `boolean` | `true` | Con `false` hace el gesto una vez y se queda en el logo final. |
| `label` | `string` |  | Nombre accesible. Sin él la pieza es decorativa (`aria-hidden`). |
| `className` | `string` |  | Posición y márgenes. |

## Cuándo usarlo

- El logo saluda o acompaña una espera de toda la aplicación.

Es otra pieza si:

- Es una presentación completa → `logo-growth`
- Carga una parte de la pantalla → `skeleton`
- El logo va quieto → `barberlytics-logo`

## Guías

- Sí: En una cabecera, `entrance` con `loop={false}`: entra una vez y se queda.
- Sí: Deja `loader` para el arranque de la app, con su `label`.
- No: No lo uses en cada carga: una tabla o una tarjeta llevan su esqueleto.
- No: No dejes el logo del menú en bucle: en pantallas de trabajo va quieto.

Relacionados: barberlytics-logo, logo-growth, rotating-seal, spinner

## Ejemplos

### Mientras arranca la app

Con `label` el lector de pantalla oye qué está pasando.

```tsx
<LogoMotion kind="loader" label="Cargando Barberlytics" />
```
