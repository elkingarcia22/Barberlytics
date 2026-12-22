import { Redirect } from "expo-router";

import { useSession } from "~/session/SessionProvider";

/** La entrada lleva a la pestaña de aterrizaje del rol (la primera de las suyas). */
export default function Index() {
  const { tabs } = useSession();
  return <Redirect href={`/${tabs[0]?.id ?? "mas"}` as never} />;
}
