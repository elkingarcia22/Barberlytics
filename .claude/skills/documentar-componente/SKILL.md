---
name: documentar-componente
description: Crear o documentar un componente reutilizable en el sistema Vaho — archivo en src/components/<familia>, entrada defineEntry en src/docs/registry/<grupo> con playground, ejemplos, props y guías, prueba y regeneración del catálogo. Se activa al pedir "crea un componente", "añade X al sistema", "documenta X".
---

# Documentar un componente

1. **¿Ya existe?** Busca en el índice `ai-tools/CATALOG.md` y en `src/components/`. Si existe algo cercano,
   extiende sus props antes de crear otro (dos piezas para lo mismo es la deuda más cara).
2. **Componente** en `src/components/<familia>/<Nombre>.tsx` (PascalCase; primitivos shadcn en
   `ui/` en kebab-case). Estilo: `cva` para variantes, `cn` de `@/lib/utils`, `data-slot`, foco
   `focus-visible:ring-2 focus-visible:ring-ring/50`, solo tokens semánticos, `motion-reduce:` en
   animaciones, atributos ARIA. Exporta en el `index.ts` de la familia.
3. **Prueba** `<Nombre>.test.tsx` junto al archivo (Vitest + Testing Library + user-event):
   comportamiento, no markup.
4. **Entrada de doc** `src/docs/registry/<grupo>/<id>.tsx`:
   ```ts
   export const xEntry = defineEntry({ id, name, group, description, importPath, sourcePath,
     status: "stable"|"beta", tags, playground: definePlayground({ controls, render, code }),
     examples: [{ id, title, description, code, render }], props,
     choose: { when: ["…"], instead: [{ need: "Se eligen varias", use: "multi-select" }], pitfalls: ["…"] },
     guidelines: { do, dont }, related });
   ```
   La ficha abre con el `playground`; sin él, con el primer ejemplo, así que ponlo el mejor. Si la pieza
   guarda algo (campo, lista que se reordena, interruptor, diálogo), dale una receta en `recipes`: los
   demos viven en `registry/recipes/`, usan `RecipeStage` («Que falle») y deshacen si falla. Nombra las
   props de una subpieza con su prefijo (`KanbanItem.title`): la tabla se separa sola. Con 15 o más y
   sin subpiezas, repártelas en `registry/propSections.ts`; `propGroups.test.ts` lo exige.
   `choose` responde «¿es esta o la de al lado?»: casos concretos en `when`, el id de la otra ficha en
   `instead`, y en `pitfalls` solo lo que comprobaste en el código. No lo repitas en `guidelines`. Si la
   pieza nueva se confunde con una que ya existe, súmala también al `instead` de esa.
   Súmala al `index.ts` del grupo. Textos en español, ejemplos con casos reales del producto
   (RR. HH., formación, encuestas). Modelo: `src/docs/registry/ui/badge.tsx`.
   El cambio se anota en `visual.history` (`{ date: "18 dic 2026", title: "Nace X", body }`). Si obliga a tocar
   el código que ya usaba la pieza, añade `breaking: "qué hacer"`. Si retiras una pieza, va en `RETIRED`
   (`src/docs/changes/changes.ts`).
5. **Grupo nuevo** (raro): `DocGroupId` + `DOC_GROUPS` en `registry/types.ts`, import en
   `registry/index.ts`, icono en `docsNavigation.ts`.
6. `npm run catalog`, `npm run check`, `npm run verify`. Si la pieza cambia una regla general,
   actualiza la guía correspondiente en `src/docs/pages/guides/`.
