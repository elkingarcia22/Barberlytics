import { DEMO_ASK_SUGGESTIONS, DEMO_SEARCH_NAVIGATE, DEMO_SEARCH_OBJECTS } from "~/demos/searchData";
import { AppSearch } from "~/search/AppSearch";
import { useSession } from "~/session/SessionProvider";
import { toast } from "~/vaho/feedback";
import { GlobalSearch } from "~/vaho/search";

/** La búsqueda de toda la app. En las piezas de la doc no hay servidor: ahí, y solo ahí, los clientes son de ejemplo. */
export default function SearchScreen() {
  if (useSession().status !== "demo") return <AppSearch />;
  return <GlobalSearch objects={DEMO_SEARCH_OBJECTS} navigate={DEMO_SEARCH_NAVIGATE} askSuggestions={DEMO_ASK_SUGGESTIONS} onAsk={(question) => toast(`Clipper: «${question}»`)} />;
}
