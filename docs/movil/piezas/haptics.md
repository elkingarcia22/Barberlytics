# Hápticos en móvil

## Pieza web actual

`src/lib/haptics/haptics.ts`: seis momentos (`success`, `warning`, `error`, `selection`, `tap`, `press`) con
su patrón de `navigator.vibrate`. No pinta nada. La app usa los mismos momentos en
`apps/mobile/src/vaho/haptics/haptics.ts`.

## Cómo lo resuelven otros

### Apple HIG · Playing haptics
<https://developer.apple.com/design/human-interface-guidelines/playing-haptics>
- Usarlos siempre con el mismo significado, sin abusar, y que la app funcione sin ellos.

### Android · Haptics design principles
<https://developer.android.com/develop/ui/views/haptics/haptics-principles>
- Mejor un toque claro que un zumbido. Lo que se repite mucho, como el scroll, muy sutil.

### Expo · Haptics
<https://docs.expo.dev/versions/v58.0.0/sdk/haptics/>
- `performAndroidHapticsAsync` usa los del sistema. En iOS no suenan con el modo de bajo consumo.

### MDN · Navigator.vibrate
<https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate>
- La web solo vibra después de que la persona toque la página.

## Decisión para Vaho

La pantalla pide un momento, no una vibración: `haptic("success")`. Acompaña algo que ya se ve y nunca es
el único aviso. Si el teléfono no puede vibrar, no pasa nada.

## Diferencias con la matriz

Ninguna: solo móvil, B, S.

## Dudas abiertas

- Probar en un teléfono si «aviso» y «error» se distinguen en Android: los dos usan `Reject`.
