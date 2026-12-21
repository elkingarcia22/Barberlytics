/**
 * El código de ejemplo de «Flujo de trabajo»: la pantalla «Recordatorios» (los avisos por SMS y
 * correo antes de cada cita), del archivo al menú.
 */

export const PAGE_CODE = `// src/features/reminders/RemindersPage.tsx
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/utility";
import { QueryBoundary } from "@/lib/query";
import { useReminders } from "./queries";

export function RemindersPage() {
  const query = useReminders();
  return (
    <div className="flex min-w-0 flex-col gap-section">
      <PageHeader
        title="Recordatorios"
        description="Los avisos por SMS y correo antes de cada cita."
        actions={<Button>Nuevo recordatorio</Button>}
      />
      <QueryBoundary query={query} skeleton="table">
        {(reminders) => /* la pantalla con piezas del sistema */ null}
      </QueryBoundary>
    </div>
  );
}`;

export const DATA_CODE = `// src/features/reminders/types.ts — el contrato, validado con Zod
export const reminderSchema = z.object({
  id: z.string(),
  channel: z.enum(["sms", "email"]),
  hoursBefore: z.number(),
  active: z.boolean(),
});
export type Reminder = z.infer<typeof reminderSchema>;

// src/features/reminders/api.ts — una función por endpoint, sobre el cliente tipado
export const listReminders = () => apiClient.get("/reminders", paginatedSchema(reminderSchema));

// src/features/reminders/queries.ts — TanStack Query; nada de estado duplicado
export const useReminders = () => useQuery({ queryKey: ["reminders"], queryFn: listReminders });

// src/mocks/ — el backend simulado responde lo mismo que pide docs/API_CONTRACT.md`;

export const ROUTE_CODE = `// src/app/lazyPages.ts
export const RemindersPage = React.lazy(() =>
  import("@/features/reminders/RemindersPage").then((m) => ({ default: m.RemindersPage }))
);

// src/app/router.tsx, dentro de los hijos de AppLayout
{ path: "recordatorios", element: guarded("customers", <RemindersPage />) },`;

export const NAV_CODE = `// src/app/navigation.ts, en el grupo que corresponda
{ kind: "item", id: "recordatorios", labelKey: "nav.reminders", icon: iconComponent("notification"), path: "/recordatorios" },`;

// voz-ignora: código de ejemplo (comandos de terminal)
export const CHECK_CODE = `npm run check     # reglas del sistema: librerías, colores, iconos, archivos protegidos
npm run verify    # lint + tipos + pruebas + build
npm run e2e       # recorridos críticos (Playwright)`;

export const CLOSE_CODE = `npm run check && npm run verify
git commit -m "feat(recordatorios): la pantalla de avisos antes de la cita"
git -C <carpeta principal> merge --ff-only <tu-rama>
git push origin main`;
