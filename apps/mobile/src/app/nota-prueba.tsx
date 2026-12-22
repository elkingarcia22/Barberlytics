import { useLocalSearchParams } from "expo-router";

import { answer } from "~/demos/RecipeStage";
import { NoteSheet } from "~/demos/scenes/recipes";

/** La hoja de la receta «Guardar y cerrar solo si salió bien». `?falla=si` la hace fallar. */
export default function NoteTestScreen() {
  const { falla } = useLocalSearchParams<{ falla?: string }>();
  return <NoteSheet saveNote={(note) => answer(note, falla === "si")} />;
}
