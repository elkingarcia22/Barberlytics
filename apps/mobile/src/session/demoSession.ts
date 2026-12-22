import type { AuthUser } from "@/features/auth/types";

import type { Branch } from "./useBranchList";

/** Las piezas se enseñan en la doc sin entrar ni pedir nada al servidor: estos son su persona y sus sucursales. */
export const DEMO_BRANCHES: readonly Branch[] = [
  { id: "centro", name: "Centro", city: "Bogotá" },
  { id: "norte", name: "Norte", city: "Bogotá" },
  { id: "chapinero", name: "Chapinero", city: "Bogotá" },
];

export const DEMO_USER: AuthUser = { id: "demo", name: "Camilo Restrepo", phone: "+573000000000", email: "demo@example.com", role: "admin", teamRole: "owner" };
