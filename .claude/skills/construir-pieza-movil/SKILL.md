---
name: construir-pieza-movil
description: Construir o rediseñar la versión móvil (iOS y Android, apps/mobile) de un componente de Vaho partiendo de su investigación — cómo lo resuelven Apple, Material y otros sistemas, la decisión tomada y las diferencias con la web. Se activa al pedir "construye X en la app", "la versión móvil de X", "pasa X a móvil", "sigue con la ola".
---

# Construir la versión móvil de una pieza

La investigación ya está hecha, una por pieza. No sale en la ficha de la doc: es la guía de este paso.

1. **Lee la investigación** `docs/movil/piezas/<id>.md` entera: la pieza web, «Cómo lo resuelven otros» (con
   enlaces), «Decisión para Vaho», «Diferencias con la matriz» y «Dudas abiertas». Una duda abierta que
   cambia la pieza se le pregunta al usuario antes de escribir.
2. **Lee lo decidido**: los siete aspectos y las `references` de la pieza en `src/docs/mobile/diffs/fichas/`
   (`grep -rn '"<id>"\|<id>: {'`), su fila en `scripts/lib/movilClasificacion.mjs`, su ola en
   `docs/movil/olas/` y `docs/movil/DECISIONES.md`.
3. **Mira la pieza web** (`ai-tools/components/<id>.md` y su fuente): mismos nombres de props donde
   signifiquen lo mismo. Abre los enlaces de la investigación si la decisión no aclara una medida o un gesto.
4. **Construye** en `apps/mobile/src/vaho/` con las reglas de `apps/mobile/AGENTS.md`. Cada aspecto se cumple:
   medidas, al tocar, estados, disposición, lector, solo en la app y solo en la web.
5. **Si al construir cambias la decisión**, corrige la investigación y los siete aspectos en el mismo cambio:
   la tabla «Diferencias» de la ficha sale de ahí.
6. **Regístrala** en `src/docs/mobile/nativeImplementations.ts` y, si la pieza cambia de medidas, en las reglas
   `.vaho-movil` de `src/docs/pages/dos/dos.css`: con ellas el comparador de la ficha la enseña como es en la app.
7. **Que se vea en la ficha**: suma su demo a `apps/mobile/src/demos/`, sus escenas de Tipos, Casos, Estados, Tamaños, Anatomía y Ejemplos a
   `apps/mobile/src/demos/scenes/<familia>.tsx` (y su receta en `recipes.tsx` si la web tiene «Con datos reales»), ponle `demo: true` y corre `npm run docs:export`
   en `apps/mobile`. **Cada escena usa los datos de su muestra web** (nombres, cifras, opciones, valor elegido) y, si hay foto, la misma:
   están en `src/demos/photos.ts`. Compila las piezas a `public/vaho-app` (se sube): es lo que enseña la pestaña «Móvil».
8. **Cierra** con `npm run verify` en `apps/mobile`, `npm run movil:matriz`, `npm run check` y las pruebas de
   `src/docs/mobile`.
