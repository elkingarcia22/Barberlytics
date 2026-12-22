# Deslizar para actualizar (pull-to-refresh) en móvil

## Pieza web actual

No hay pieza web. `WEB_COMPACTA` dice «El del navegador», pero el marco (`AdminShell`) es `h-dvh
overflow-hidden` y hace scroll dentro de `[data-shell-scroll]`, no en el documento. El gesto del
navegador solo actúa sobre el scroll del documento, así que no se dispara. Además `queryClient` tiene
`refetchOnWindowFocus: false`: volver a la pestaña no trae datos nuevos.

En la app ya existe como prop: `onRefresh` de `DataList` (`apps/mobile/src/vaho/lists/DataList.tsx`),
que pinta el `RefreshControl` del sistema con el color del tema.

## Cómo lo resuelven otros

### Apple HIG · Progress indicators (refresh content controls)
<https://developer.apple.com/design/human-interface-guidelines/progress-indicators>
- Indicador oculto que aparece al bajar la lista, como en Mail. Actualizar también solo, cada tanto. Un
  título solo si aporta, nunca para explicar el gesto.

### Material 3 · Pull to refresh (Compose)
<https://developer.android.com/develop/ui/compose/components/pull-to-refresh>
- `PullToRefreshBox` envuelve la lista y pide `isRefreshing` y `onRefresh`; el indicador se puede
  colorear.

### Windows · Pull-to-refresh
<https://learn.microsoft.com/windows/apps/design/controls/pull-to-refresh>
- Solo funciona con el dedo: recomienda también un botón de actualizar. Cinco estados: quieto, tirando,
  listo para soltar, actualizando y asomando.

### Ant Design Mobile · PullToRefresh
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/pull-to-refresh/index.en.md>
- Umbral de 60 px, cabecera de 40, textos por estado y `onRefresh` que devuelve una promesa.

## Decisión para Vaho

La matriz acierta en la forma: es una prop (`onRefresh`), no una pieza.

- **Medidas.** App: el indicador del sistema arriba de la lista, con el primario del tema. Web chica: no
  hay indicador ni umbral.
- **Al tocar.** App: bajar la lista desde arriba y soltar. Web: no hay gesto; los datos se renuevan
  solos.
- **Estados.** App: quieto, tirando, actualizando, terminado y falló. La web no tiene ninguno.
- **Disposición.** App: encima del primer elemento de la lista o de la pantalla con scroll. Web: no ocupa
  sitio.
- **Lector.** App: el lector no hace el gesto; los datos se renuevan al volver a la pantalla. Web: nada
  que anunciar.
- **Solo en la app.** El gesto, el giro del sistema y la renovación al volver a la app.
- **Solo en la web.** Recargar la página, que es lo único que trae datos nuevos hoy.

## Diferencias con la matriz

Sí, en `WEB_COMPACTA`. «El del navegador» no ocurre por el scroll interno del marco. Propongo: «No hay
gesto; la web chica renueva al volver a la pestaña (`refetchOnWindowFocus` por debajo de 1024 px)». No
hace falta un gesto propio en la web instalada.

## Fallos vistos

- App: si `onRefresh` falla, `DataList` solo apaga el giro (`finally`); no hay `toastError` como pide la
  ola D, y la promesa rechazada queda sin atender.
- App: no vi que la app renueve las consultas al volver al primer plano (`AppState`). Sin eso, quien usa
  lector no tiene otra forma de actualizar.
- Web: no hay forma de traer datos nuevos sin recargar.

## Dudas abiertas

- ¿Un botón «Actualizar» visible para quien no puede hacer el gesto? Windows lo recomienda; Apple
  prefiere actualizar solo. Recomiendo actualizar solo y no sumar botón.
- No probé el gesto del navegador en un teléfono; lo deduzco del CSS del marco.
