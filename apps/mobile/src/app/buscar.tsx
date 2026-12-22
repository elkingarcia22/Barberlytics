import { DEMO_ASK_SUGGESTIONS, DEMO_SEARCH_NAVIGATE, DEMO_SEARCH_OBJECTS } from "~/demos/searchData";
import { toast } from "~/vaho/feedback";
import { GlobalSearch } from "~/vaho/search";

/** La búsqueda de toda la app: clientes, pantallas y preguntar a Clipper. */
export default function SearchScreen() {
  return (
    <GlobalSearch
      objects={DEMO_SEARCH_OBJECTS}
      navigate={DEMO_SEARCH_NAVIGATE}
      askSuggestions={DEMO_ASK_SUGGESTIONS}
      onAsk={(question) => toast(`Clipper: «${question}»`)}
    />
  );
}
