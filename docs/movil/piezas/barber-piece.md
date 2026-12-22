# BarberPiece en móvil

## Pieza web actual

`src/components/atmosphere/pieces/BarberPiece.tsx`. Once objetos del oficio animados (máquina, tijera, sillón…), en un cuadro de 176 px que `size` escala. `animated` o «Reducir movimiento» lo dejan quieto. Solo landing y doc.

## Cómo lo resuelven otros

### Apple HIG · Branding
<https://developer.apple.com/design/human-interface-guidelines/branding>
- La marca no quita atención al contenido; en apps de trabajo, discreta.

### Apple HIG · Motion
<https://developer.apple.com/design/human-interface-guidelines/motion>
- Evitar animaciones gratuitas y repetidas; respetar «Reducir movimiento».

### Material 3 · Motion
<https://m3.material.io/styles/motion/overview>
- El movimiento sirve para explicar un cambio, no para adornar.

## Decisión para Vaho

No se porta. En su lugar: El icono quieto de 48 pt de `EmptyState`.

- **Medidas.** Las del sustituto.
- **Al tocar.** No aplica: no hay nada que tocar.
- **Estados.** Sin estados animados en bucle.
- **Disposición.** No ocupa sitio en pantallas de trabajo de 375 pt.
- **Lector.** El lector lee el contenido real, no la decoración.
- **Solo en la app.** Nada propio.
- **Solo en la web.** La pieza entera, para la landing y la doc. La web bajo 1024 px la pinta igual.

## Diferencias con la matriz

Ninguna: solo web.

## Dudas abiertas

Ninguna.
