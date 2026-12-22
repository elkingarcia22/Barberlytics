# HairBurst en móvil

## Pieza web actual

`src/components/atmosphere/HairBurst.tsx`. Un `canvas` con pelos de barba que caen una vez para
celebrar. `density` 10 pone unos 37 pelos en un celular y unos 120 en un monitor (14 a 300). Se sueltan
durante 1,4 s y todo dura unos 4,6 s. `scissors`, `sound` y `cutY` hacen que unas tijeras corten y suenen
con Web Audio. Con «reducir movimiento» no se monta y llama a `onDone`. Lo usa `booking/flow/ReservedHairBurst`.

## Cómo lo resuelven otros

### Apple HIG · Feedback
<https://developer.apple.com/design/human-interface-guidelines/feedback>
- Confirmar lo importante cuando termina, como un pago con Apple Pay. Dar el aviso con color, texto,
  sonido y háptico.

### Apple HIG · Playing haptics
<https://developer.apple.com/design/human-interface-guidelines/playing-haptics>
- Usar los patrones del sistema con su significado. El de éxito es para algo que salió bien. Que el
  háptico acompañe a la animación con la misma intensidad.

### Android · Haptics principles
<https://developer.android.com/develop/ui/views/haptics/haptics-principles>
- Menos es más. Lo importante, como enviar un formulario, vibra más fuerte que un interruptor. Nada de
  vibraciones largas de un solo golpe.

### Atlassian · Motion
<https://atlassian.design/foundations/motion>
- Lo expresivo se guarda para los hitos, como una celebración. Con movimiento reducido, nada.

## Decisión para Vaho

Solo se construye si la reserva del cliente pasa a ser nativa.

- **Medidas.** Capa a toda la pantalla, 32 hebras de 16 a 36 pt, 40 como tope. Unos 4,5 s.
- **Al tocar.** No se toca. Vibración `success` (`notificationAsync`) con el primer pelo.
- **Estados.** Cayendo y terminado. Con «Reducir movimiento» no se monta; quedan vibración y texto.
- **Disposición.** Sobre la pantalla de reserva hecha, desde la cabecera, una vez.
- **Lector.** Oculto. La pantalla anuncia «Reserva confirmada».
- **Solo en la app.** La vibración.
- **Solo en la web.** Tijeras, sonido y `cutY`.

## Diferencias con la matriz

Ninguna. El alcance «r» está bien: en la plataforma nada lo usa.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Se construye ya, aunque la reserva del cliente todavía es web: así el sistema queda completo.
- SVG y Reanimated, sin Skia. Cada pelo sigue una cuenta directa a partir de un solo reloj.
- Con «Reducir movimiento» también vibra: el háptico no mueve nada.
- Los colores y la forma del pelo son los de la web (`hairStrands.ts`).

## Dudas abiertas

- ¿SVG con Reanimated basta para 32 rutas en Android de gama baja, o hace falta Skia de la ola F?
- ¿Vibra aunque el usuario tenga «Reducir movimiento»? Propongo que sí: el háptico no mueve nada.
