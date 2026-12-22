import { Redirect } from "expo-router";

import { SignInScreen } from "~/components/SignInScreen";
import { useSession } from "~/session/SessionProvider";

/**
 * Sin sesión, la entrada; con ella, la pestaña de aterrizaje del rol (la primera de las suyas). Es la misma ruta a
 * propósito: al cerrarse la sesión la pila cae aquí sola, y un salto a otra ruta en ese momento se pierde.
 */
export default function Index() {
  const { status, tabs } = useSession();
  if (status === "anonymous") return <SignInScreen />;
  return <Redirect href={`/${tabs[0]?.id ?? "mas"}` as never} />;
}
