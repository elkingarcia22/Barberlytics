# LogoGrowth

«Crece», la animación grande del logo: unas barras suben, la tendencia remonta sobre ellas, se vuelve la flecha y entra el nombre. Se reproduce una vez al entrar en pantalla (4,4 s) o se lleva a mano con `progress`.

Familia: Atmósfera y marca · Doc: `/docs#/components/logo-growth` · Fuente: `src/components/atmosphere/logo/LogoGrowth.tsx`

```ts
import { LogoGrowth } from "@/components/atmosphere"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `progress` | `number` |  | La lleva a mano, de 0 a 1. Sin ella se reproduce sola una vez. |
| `durationMs` | `number` | `4400` | Lo que dura entera. |
| `label` | `string` | `"Barberlytics"` | Nombre accesible del escenario. |
| `className` | `string` |  | El alto del escenario (`h-80` por defecto). El ancho es el del contenedor. |

## Cuándo usarlo

- La marca se presenta una vez, en grande, y cuenta su idea.

Es otra pieza si:

- Es un gesto corto o una espera → `logo-motion`
- El logo va quieto → `barberlytics-logo`

## Guías

- Sí: Para el arranque de la app, la portada de una presentación o el inicio de un video.
- Sí: Dale al menos 320px de ancho: las barras y el logo necesitan sitio.
- No: No la repitas en cada visita a una pantalla: son 4,4 segundos.
- No: No pongas texto encima mientras corre.

Relacionados: logo-motion, barberlytics-logo, enter

## Ejemplos

### Abriendo una presentación

Sin `progress` corre sola la primera vez que se ve y se queda en el logo.

```tsx
<LogoGrowth className="h-96" />
```
