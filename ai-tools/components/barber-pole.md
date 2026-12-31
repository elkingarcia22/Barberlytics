# BarberPole

El poste de barbería: un tubo de vidrio con las franjas subiendo, entre dos remates de metal. Lleva el gradiente de marca y un resplandor en el pie. Todo sale del tema, en claro y en oscuro. Decorativo: el alto lo pone el contenedor.

Familia: Atmósfera y marca · Doc: `/docs#/components/barber-pole` · Fuente: `src/components/atmosphere/BarberPole.tsx`

```ts
import { BarberPole } from "@/components/atmosphere"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `className` | `string` |  | Alto y posición. El ancho es fijo (44px); el alto lo pone el contenedor, desde unos 96px. |

## Cuándo usarlo

- Una portada necesita el símbolo del oficio en grande.

Es otra pieza si:

- Va detrás de un titular, como fondo → `pole-ring`
- Es otro objeto de la barbería → `barber-piece`
- Indica que algo carga → `spinner`

## Guías

- Sí: Uno por pantalla, de pie junto a un titular o a un panel.
- Sí: Escóndelo en pantallas angostas (`hidden xl:flex`): ahí no hay margen para él.
- No: No lo uses como icono ni como indicador de carga.
- No: No le cambies los colores a mano: las franjas y el metal siguen al tema.
- No: No lo pongas por debajo de 96px de alto: los remates se comen el tubo.

Relacionados: barber-piece, barber-scene, pole-ring, rotating-seal

## Ejemplos

### De pie junto al titular

En la landing acompaña al titular en pantallas `xl`; el poste estira al alto del bloque con `self-stretch`.

```tsx
<div className="flex items-stretch gap-10">
  <BarberPole className="hidden self-stretch xl:flex" />
  <div>
    <Heading level={2}>Beta privada · Solo por invitación</Heading>
    <Text variant="lead">…</Text>
  </div>
</div>
```
