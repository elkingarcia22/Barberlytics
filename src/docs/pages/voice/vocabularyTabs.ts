/** Las pestañas del vocabulario. `VoicePage` las da como alias de la sección para que «Ver la regla» llegue a la pestaña. */
export const VOCABULARY_TAB_IDS = ["glosario", "verbos", "palabras", "prohibidas", "arregla"] as const;
export type VocabularyTabId = (typeof VOCABULARY_TAB_IDS)[number];
