# Vapor en móvil

## Pieza web actual

`src/components/atmosphere/vapor/Vapor.tsx`. Un `canvas` WebGL a todo el contenedor (`absolute
inset-0`, `aria-hidden`) que pinta humo con los colores del tema. Diez formas (`shape`), velo central
(`veil`) y caída inferior (`fade`). Por defecto, densidad de 1,25 y 30 cuadros; `AdminShell` lo pinta
más barato detrás de toda la app. El cursor lo remueve; fuera de pantalla no pinta; con «reducir
movimiento» deja un cuadro quieto; sin WebGL, el degradado del tema.

No hay versión nativa todavía. Está decidida en la ola J.

## Cómo lo resuelven otros

### Apple HIG · Motion
<https://developer.apple.com/design/human-interface-guidelines/motion>
- «Añade movimiento con propósito». Deja que la gente elija ahorrar batería y rendimiento.

### Apple · Reduced Motion evaluation criteria
<https://developer.apple.com/help/app-store-connect/manage-app-accessibility/reduced-motion-evaluation-criteria>
- El movimiento continuo y decorativo se para del todo con «Reducir movimiento».

### Apple HIG · Branding
<https://developer.apple.com/design/human-interface-guidelines/branding>
- La bienvenida puede llevar la marca; en el resto, la marca cede ante el contenido.

### Skia · SkSL y Runtime Effects
<https://skia.org/docs/user/sksl/>
- SkSL es casi GLSL, pero `main()` recibe coordenadas locales y devuelve colores premultiplicados: el
  shader de la web hay que portarlo, no copiarlo.

### web.dev · Animation and motion
<https://web.dev/learn/accessibility/motion>
- Lo que se mueve solo y no aporta, quitarlo o darle pausa; evitar bucles infinitos.

## Decisión para Vaho

Se transforma con alcance corto: solo el inicio de sesión, con la forma `full`.

- **Medidas.** Web: el contenedor entero, a 1,25 de densidad y 30 cuadros. App: la pantalla de
  entrada entera; quieto es un degradado, animado un shader de 30 cuadros como tope.
- **Al tocar.** Web: el cursor remueve el humo. App: el dedo no lo toca y no vibra.
- **Estados.** Web: animado, quieto con «reducir movimiento», parado fuera de pantalla y sin WebGL.
  App: quieto por defecto; animado solo con Skia; parado en segundo plano y en bajo consumo.
- **Disposición.** Web: detrás de `AdminShell` y de portadas, con diez formas. App: detrás del
  formulario de entrada y en ninguna pantalla de producto.
- **Lector.** Web: `aria-hidden`. App: fuera del árbol de accesibilidad.
- **Solo en la app.** Se para con el modo de bajo consumo y al pasar a segundo plano.
- **Solo en la web.** Las nueve formas restantes, `maxDpr`, `fps` y el humo que sigue al cursor.

## Diferencias con la matriz

Cambio el esfuerzo: de L a S. Lo que se entrega primero es el degradado quieto con los colores del
vapor. El shader en Skia solo entra si la ola F ya trae Skia; 6 MB para una pantalla no valen la pena.
La clase («transforma») y la ola (J) no cambian.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Quieto y sin Skia: cuatro nubes de degradado con el tono claro de la marca y el primario. El tono oscuro de la marca, a media opacidad, se veía gris.
- `shape` no existe: solo hay una forma. Quedan `veil` y `fade`.
- Como no se mueve, no hace falta pararlo en segundo plano ni en bajo consumo.

## Dudas abiertas

- Si la ola F trae Skia, ¿el humo animado mejora el inicio de sesión lo bastante para el coste de
  batería? Hay que medirlo en un Android de gama baja.
