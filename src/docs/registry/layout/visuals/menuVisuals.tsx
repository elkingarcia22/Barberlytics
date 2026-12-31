import * as React from "react";
import { AccountMenu, BrandMark, ProcessCenter, clearProcesses, publishProcess, updateProcess } from "@/components/app-shell";
import { CompanyMark, CompanyMenu } from "@/components/app-shell/CompanyMenu";
import { WorkspaceMenu } from "@/components/app-shell/WorkspaceMenu";
import { SETTINGS_GROUPS, type Company, type UserRoleOption } from "@/components/app-shell/appShellData";
import { processState, type ShellProcess } from "@/components/app-shell/processStore";
import type { ShellWorkspaceLabels } from "@/components/app-shell";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ThemaIcon, type IconName } from "@/icons";
import { cn } from "@/lib/utils";
import type { DocVisual } from "../../types";
import { MOLD_HISTORY, Pinned } from "./shared";

/**
 * Las fichas de los menús del marco: la cuenta (AccountMenu), el espacio activo (CompanyMenu), la marca
 * (WorkspaceMenu) y el Centro de procesos. Los menús se abren en portal: los tipos enseñan el disparador
 * y la escena viva abre el menú de verdad.
 */

export const BRANCHES: readonly Company[] = [
  { id: "chapinero", name: "Chapinero", initial: "C", meta: "Cra. 13 n.º 63-20 · 6 sillas" },
  { id: "usaquen", name: "Usaquén", initial: "U", meta: "Cl. 119 n.º 6-14 · 4 sillas" },
  { id: "cedritos", name: "Cedritos", initial: "C", meta: "Cl. 140 n.º 11-45 · 5 sillas" },
];

export const BRANCH_LABELS: ShellWorkspaceLabels = { entity: "Sucursal", change: "Cambiar de sucursal", list: "Tus sucursales" };

export const USER = { name: "Julián Torres", email: "julian.torres@elcorte.co" };

/** El rol trae su icono como componente: aquí, un ThemaIcon con su nombre. */
function roleIcon(name: IconName): React.ComponentType<{ className?: string }> {
  return function RoleIcon({ className }: { className?: string }) {
    return <ThemaIcon name={name} className={className} />;
  };
}

export const ROLES: readonly UserRoleOption[] = [
  { id: "owner", label: "Dueño", description: "Todas las sucursales y sus números.", icon: roleIcon("award") },
  { id: "recepcion", label: "Recepción", description: "La agenda del día y los cobros.", icon: roleIcon("calendar") },
  { id: "barbero", label: "Barbero de comisión", description: "Sus citas y la comisión de cada servicio.", icon: roleIcon("scissors") },
];

const noop = () => undefined;

function Account({ withUser = true, withRoles = true, roleIndex = 0, branchIndex = 0 }: { withUser?: boolean; withRoles?: boolean; roleIndex?: number; branchIndex?: number }) {
  return (
    <AccountMenu
      user={withUser ? USER : undefined}
      onLogout={withUser ? noop : undefined}
      companies={BRANCHES}
      activeCompany={BRANCHES[branchIndex]}
      onSelectCompany={noop}
      labels={BRANCH_LABELS}
      showUsage={false}
      roles={withRoles ? ROLES : undefined}
      activeRole={withRoles ? ROLES[roleIndex] : undefined}
      onSelectRole={noop}
    />
  );
}

const MENU_KEYS = [
  { key: "Enter / Espacio / ↓", does: "abre el menú y enfoca la primera opción" },
  { key: "↑ / ↓", does: "recorre las opciones" },
  { key: "→ / ←", does: "abre o cierra el submenú del cambio" },
  { key: "Letra", does: "salta a la opción que empieza por ella" },
  { key: "Escape", does: "cierra y devuelve el foco al disparador" },
];

/* ── AccountMenu ───────────────────────────────────────────────────────────────────────── */

export const accountMenuVisual: DocVisual = {
  variants: {
    lead: "El mismo chip dice quién, dónde y como quién, según lo que haya. Toca uno.",
    items: [
      { id: "full", label: "Persona, sucursal y rol", note: "La foto o las iniciales, la sucursal activa y el rol en una píldora debajo.", code: "<AccountMenu user={user} companies={BRANCHES} activeCompany={branch} roles={ROLES} activeRole={role} … />", render: () => <Account /> },
      { id: "no-role", label: "Sin rol", note: "Con un solo rol no hay píldora: la segunda línea se queda en la sucursal.", code: "<AccountMenu user={user} companies={BRANCHES} activeCompany={branch} />", render: () => <Account withRoles={false} /> },
      { id: "no-user", label: "Solo contexto", note: "Sin `user`, la marca del espacio ocupa el lugar de la foto y no hay salida.", code: "<AccountMenu companies={BRANCHES} activeCompany={branch} roles={ROLES} activeRole={role} />", render: () => <Account withUser={false} /> },
      { id: "barber", label: "Mirando como barbero", note: "El rol activo cambia la píldora; la sesión sigue siendo la misma.", code: 'activeRole={ROLES.find((r) => r.id === "barbero")}', render: () => <Account roleIndex={2} branchIndex={1} /> },
    ],
  },
  anatomy: {
    lead: "Un botón con borde al final de la cabecera; dentro, un solo menú para quién, dónde y como quién.",
    render: () => (
      <Pinned className="flex justify-center px-6 py-4" pins={[{ left: "26%", top: "50%" }, { left: "52%", top: "30%" }, { left: "52%", top: "74%" }, { left: "86%", top: "50%" }]}>
        <Account />
      </Pinned>
    ),
    marks: [
      "La foto o las iniciales: el nombre no se repite, está dentro con el correo.",
      "La sucursal activa: abre «Cambiar de sucursal» en un submenú lateral.",
      "El rol en una píldora: dentro es una lista de opciones (radio), una marcada.",
      "El menú cierra con «Cerrar sesión», en rojo y apartado.",
    ],
  },
  rules: [
    {
      title: "Una sola puerta",
      bad: { note: "La sucursal sale dos veces: en su chip y en el de la cuenta.", render: () => <HeaderRow><BranchMenu /><Account /></HeaderRow> },
      good: { note: "Sucursal, rol y sesión en un solo chip.", render: () => <HeaderRow><Account /></HeaderRow> },
    },
    {
      title: "Píldora de rol solo si hay a qué cambiar",
      bad: { note: "Con un solo rol la píldora ocupa sitio y no ofrece nada.", render: () => <SingleRoleAccount /> },
      good: { note: "Sin roles que elegir, la segunda línea es la sucursal.", render: () => <Account withRoles={false} /> },
    },
  ],
  inAction: { lead: "En recepción: cambiar de sucursal o de rol cambia lo que se ve debajo, sin cerrar sesión.", hint: "Abre el chip y cambia", render: () => <AccountScene /> },
  keyboard: MENU_KEYS,
  checks: [
    { id: "one-door", title: "Una sola puerta", detail: "Sucursal, rol y sesión en este menú; nada repetido en la cabecera.", code: "<AccountMenu … />" },
    { id: "labels", title: "El espacio con su nombre", detail: "En una barbería se lee «Sucursal», no «Empresa».", code: 'labels={{ entity: "Sucursal", … }}' },
    { id: "role", title: "Rol no es cuenta", detail: "Cambiar de rol cambia la vista; la sesión sigue.", code: "onSelectRole={setRoleId}" },
    { id: "radio", title: "El rol activo se anuncia", detail: "Los roles son un grupo de opciones: el lector dice cuál está marcado.", code: "<DropdownMenuRadioGroup value={role.id}>" },
    { id: "mobile", title: "En móvil sigue el chip", detail: "A 375 px cede ancho pero no se queda en la cara sola.", code: "resize_window 375" },
  ],
  history: [MOLD_HISTORY, { date: "9 dic 2026", title: "Al ancho de su texto", body: "El menú y sus submenús miden lo que su texto pide." }, { date: "22 sep 2026", title: "Nace AccountMenu", body: "Junta el chip de sucursal, el de rol y el avatar en una sola puerta." }],
};

function AccountScene() {
  const [branchId, setBranchId] = React.useState(BRANCHES[0].id);
  const [roleId, setRoleId] = React.useState(ROLES[1].id);
  const branch = BRANCHES.find((item) => item.id === branchId) ?? BRANCHES[0];
  const role = ROLES.find((item) => item.id === roleId) ?? ROLES[0];
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex h-14 items-center justify-between gap-3 rounded-xl bg-surface px-4 shadow-card">
        <Text size="sm" weight="semibold">Agenda</Text>
        <AccountMenu user={USER} onLogout={noop} companies={BRANCHES} activeCompany={branch} onSelectCompany={setBranchId} labels={BRANCH_LABELS} showUsage={false} roles={ROLES} activeRole={role} onSelectRole={setRoleId} />
      </div>
      <p key={`${branchId}-${roleId}`} className="dos-rise px-1 text-sm text-text-secondary">
        Viendo la agenda de <span className="font-semibold text-text-primary">{branch.name}</span> como <span className="font-semibold text-text-primary">{role.label}</span>.
      </p>
    </div>
  );
}

/* ── CompanyMenu ───────────────────────────────────────────────────────────────────────── */

function BranchMenu({ placement = "header", index = 0, companies = BRANCHES }: { placement?: "sidebar" | "header"; index?: number; companies?: readonly Company[] }) {
  return <CompanyMenu placement={placement} companies={companies} activeCompany={companies[index]} onSelectCompany={noop} links={[]} labels={BRANCH_LABELS} showUsage={false} />;
}

export const companyMenuVisual: DocVisual = {
  variants: {
    lead: "El espacio activo a solas, en la cabecera o en el panel lateral. Toca uno.",
    items: [
      { id: "header", label: "En la cabecera", note: "`placement=\"header\"`: un chip de una línea con la marca y el nombre.", code: '<CompanyMenu placement="header" companies={BRANCHES} activeCompany={branch} … />', render: () => <BranchMenu /> },
      { id: "sidebar", label: "En el sidebar", note: "La fila ancha del panel, con la línea de `meta` debajo del nombre.", code: '<CompanyMenu placement="sidebar" … />', render: () => <div className="w-56"><BranchMenu placement="sidebar" /></div> },
      { id: "single", label: "Una sola sucursal", note: "El submenú lista solo la activa; si no hay cambio posible, apaga `chrome.company`.", code: "<CompanyMenu companies={[branch]} activeCompany={branch} … />", render: () => <BranchMenu companies={BRANCHES.slice(0, 1)} /> },
      { id: "mark", label: "CompanyMark", note: "La marca cuadrada del espacio, en md (32 px) y sm (24 px).", code: '<CompanyMark company={branch} size="sm" />', render: () => <span className="flex items-center gap-3">{BRANCHES.map((branch) => <CompanyMark key={branch.id} company={branch} />)}<CompanyMark company={BRANCHES[0]} size="sm" /></span> },
    ],
  },
  anatomy: {
    lead: "El disparador dice dónde estás; dentro, el tipo de espacio, sus enlaces y el cambio en submenú.",
    render: () => (
      <Pinned className="w-56" pins={[{ left: "10%", top: "50%" }, { left: "50%", top: "32%" }, { left: "50%", top: "72%" }]}>
        <BranchMenu placement="sidebar" />
      </Pinned>
    ),
    marks: ["La marca (CompanyMark): la inicial sobre el color del espacio.", "El nombre del espacio activo.", "La línea de `meta`: una sucursal se reconoce por su dirección, no por su plan."],
  },
  rules: [
    {
      title: "Cada sucursal con su meta",
      bad: { note: "Chapinero y Cedritos con la misma «C»: no se distinguen.", render: () => <div className="flex w-56 flex-col gap-1"><BranchMenu placement="sidebar" companies={BARE_BRANCHES} index={0} /><BranchMenu placement="sidebar" companies={BARE_BRANCHES} index={2} /></div> },
      good: { note: "La dirección y las sillas dicen cuál es cuál.", render: () => <div className="flex w-56 flex-col gap-1"><BranchMenu placement="sidebar" index={0} /><BranchMenu placement="sidebar" index={2} /></div> },
    },
    {
      title: "En la cabecera, una línea",
      bad: { note: "La fila del sidebar en la cabecera: alta y apretada.", render: () => <HeaderRow><BranchMenu placement="sidebar" /></HeaderRow> },
      good: { note: "placement=\"header\": un chip que cabe en la franja.", render: () => <HeaderRow><BranchMenu /></HeaderRow> },
    },
  ],
  inAction: { lead: "Elegir la sucursal en el panel lateral: lo de abajo pasa a ser de esa sucursal.", hint: "Abre el menú y cambia de sucursal", render: () => <CompanyScene /> },
  keyboard: MENU_KEYS,
  checks: [
    { id: "labels", title: "Se lee como el producto", detail: "«Sucursal» en una barbería; «Empresa» solo en un SaaS.", code: "labels={BRANCH_LABELS}" },
    { id: "meta", title: "Cada espacio con su meta", detail: "Dirección y sillas para reconocer la sucursal sin abrirla.", code: 'meta: "Cra. 13 n.º 63-20 · 6 sillas"' },
    { id: "usage", title: "Sin consumo si no se vende", detail: "`showUsage={false}` quita licencias y créditos.", code: "showUsage={false}" },
    { id: "submenu", title: "El cambio es un submenú", detail: "No reemplaces el menú por otra vista: se pierde dónde se estaba.", code: "<DropdownMenuSub>" },
    { id: "contrast", title: "Inicial legible", detail: "El `bg` de cada marca contrasta con la inicial en blanco.", code: "AA · texto grande" },
  ],
  history: [MOLD_HISTORY, { date: "9 dic 2026", title: "Al ancho de su texto", body: "El menú y el submenú miden lo que su texto pide." }, { date: "20 sep 2026", title: "Cambiar es un submenú", body: "El cambio de empresa sale al lado en vez de sustituir el menú." }],
};

function CompanyScene() {
  const [branchId, setBranchId] = React.useState(BRANCHES[0].id);
  const branch = BRANCHES.find((item) => item.id === branchId) ?? BRANCHES[0];
  return (
    <div className="flex w-full max-w-md items-start gap-4">
      <div className="w-56 shrink-0 rounded-2xl bg-surface p-3 shadow-card">
        <CompanyMenu placement="sidebar" companies={BRANCHES} activeCompany={branch} onSelectCompany={setBranchId} links={[]} labels={BRANCH_LABELS} showUsage={false} />
      </div>
      <p key={branchId} className="dos-rise pt-3 text-sm text-text-secondary">
        <span className="font-semibold text-text-primary">{branch.name}</span>: {branch.meta}
      </p>
    </div>
  );
}

/* ── WorkspaceMenu ─────────────────────────────────────────────────────────────────────── */

const BrandRow = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(function BrandRow(props, ref) {
  return (
    <button ref={ref} type="button" {...props} className="flex h-11 w-56 items-center gap-2 rounded-xl px-1.5 text-left transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <BrandMark />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-bold leading-tight tracking-tight text-text-primary">El Corte</span>
        <span className="block truncate text-[11px] text-text-muted">Barbería</span>
      </span>
      <ThemaIcon name="chevronDown" size="sm" tone="muted" />
    </button>
  );
});

const BrandIcon = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(function BrandIcon(props, ref) {
  return (
    <button ref={ref} type="button" aria-label="El Corte: personalización y ajustes" {...props} className="flex size-11 items-center justify-center rounded-xl transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <BrandMark />
    </button>
  );
});

const PERSONALIZE = (
  <button type="button" className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold text-text-secondary transition-colors hover:bg-background hover:text-text-primary">
    <ThemaIcon name="palette" size="sm" tone="muted" />
    Personalizar tema
  </button>
);

const SETTINGS_ALL = { id: "configuracion", label: "Ver toda la configuración", path: "/configuracion" };

function Workspace({ trigger, side = "bottom", withExtra = true, withAll = true, onNavigate = noop }: { trigger: React.ReactElement; side?: "bottom" | "right"; withExtra?: boolean; withAll?: boolean; onNavigate?: (id: string) => void }) {
  return <WorkspaceMenu trigger={trigger} productName="El Corte" tagline="Barbería" groups={SETTINGS_GROUPS} all={withAll ? SETTINGS_ALL : undefined} extra={withExtra ? PERSONALIZE : undefined} side={side} onNavigate={onNavigate} />;
}

export const workspaceMenuVisual: DocVisual = {
  variants: {
    lead: "La marca del sidebar abre personalización y ajustes. Toca uno.",
    items: [
      { id: "row", label: "Fila de marca", note: "Panel desplegado: la fila con el nombre; el menú cae debajo (`side=\"bottom\"`).", code: "<WorkspaceMenu trigger={<BrandRow />} productName=\"El Corte\" groups={config.settings} … />", render: () => <Workspace trigger={<BrandRow />} /> },
      { id: "rail", label: "Icono del rail", note: "Panel plegado: solo la marca, y el menú sale a la derecha.", code: '<WorkspaceMenu trigger={<BrandIcon />} side="right" … />', render: () => <Workspace trigger={<BrandIcon />} side="right" /> },
      { id: "bare", label: "Solo ajustes", note: "Sin `extra` ni `all`: identidad y los grupos de ajustes.", code: "<WorkspaceMenu trigger={…} groups={config.settings} />", render: () => <Workspace trigger={<BrandRow />} withExtra={false} withAll={false} /> },
    ],
  },
  anatomy: {
    lead: "El menú tiene tres pisos fijos; el disparador lo pone quien lo monta.",
    render: () => (
      <Pinned className="flex justify-center p-4" pins={[{ left: "18%", top: "50%" }, { left: "55%", top: "36%" }, { left: "88%", top: "50%" }]}>
        <Workspace trigger={<BrandRow />} />
      </Pinned>
    ),
    marks: [
      "La marca del producto: el disparador, con `asChild` (debe reenviar el ref).",
      "Dentro, arriba, la identidad; luego `extra` (tema, idioma) con el peso de una fila.",
      "Los grupos de `config.settings`, uno por fila con su submenú, y el pie «Ver toda la configuración».",
    ],
  },
  rules: [
    {
      title: "Los ajustes salen de la marca",
      bad: { note: "Un engranaje suelto junto a la marca: dos puertas para lo mismo.", render: () => <GearBesideBrand /> },
      good: { note: "La marca abre personalización y ajustes.", render: () => <Workspace trigger={<BrandRow />} /> },
    },
    {
      title: "Plegado, solo la marca",
      bad: { note: "La fila ancha en el rail de 64 px: el nombre sale cortado.", render: () => <RailSlot><Workspace trigger={<BrandRow />} side="right" /></RailSlot> },
      good: { note: "En el rail, el icono con su aria-label.", render: () => <RailSlot><Workspace trigger={<BrandIcon />} side="right" /></RailSlot> },
    },
  ],
  inAction: { lead: "Ajustar la barbería desde la marca: elegir un ajuste llama a onNavigate y cierra el menú.", hint: "Abre la marca y elige un ajuste", render: () => <WorkspaceScene /> },
  keyboard: MENU_KEYS,
  checks: [
    { id: "ref", title: "El disparador reenvía el ref", detail: "Va con asChild: un componente sin forwardRef no abre el menú.", code: "React.forwardRef<HTMLButtonElement>(…)" },
    { id: "name", title: "Nombre en el icono", detail: "En el rail, el icono solo lleva aria-label con lo que abre.", code: 'aria-label="El Corte: personalización y ajustes"' },
    { id: "extra", title: "`extra` como una fila más", detail: "Fila completa, no un botón suelto.", code: 'className="flex w-full … px-3 py-2"' },
    { id: "single", title: "Un solo lugar", detail: "Los ajustes no se repiten en la cabecera.", code: "chrome.settings" },
  ],
  history: [{ date: "31 dic 2026", title: "La app ya no lo usa", body: "Los ajustes pasaron al menú lateral y la marca abre Personalización (`config.brandAction`). El menú sigue en el sistema para quien prefiera colgar los ajustes de la marca." }, MOLD_HISTORY, { date: "29 sep 2026", title: "La marca abre los ajustes", body: "El engranaje de la cabecera y el selector de tema pasan al menú de la marca." }],
};

function WorkspaceScene() {
  const [last, setLast] = React.useState<string | null>(null);
  return (
    <div className="flex w-60 flex-col gap-3 rounded-2xl bg-surface p-3 shadow-card">
      <Workspace trigger={<BrandRow />} onNavigate={setLast} />
      <Text size="xs" tone="muted" className="px-1.5">
        {last ? <>Abriste: <span className="font-semibold text-text-primary">{last}</span></> : "Elige un ajuste"}
      </Text>
    </div>
  );
}

/* ── ProcessCenter ─────────────────────────────────────────────────────────────────────── */

/**
 * La fila del panel tal y como la pinta ProcessCenter (su `ProcessRow` no se exporta): mismo estado
 * calculado con `processState`, mismas baldosas y la misma barra de avance.
 */
const TILE_TONE = { running: "bg-primary/10 text-primary", waiting: "bg-surface-muted text-text-muted", done: "bg-success/15 text-success", failed: "bg-destructive/10 text-destructive" } as const;
const STATE_ICON: Partial<Record<keyof typeof TILE_TONE, IconName>> = { done: "success", failed: "error" };

function ProcessLine({ process }: { process: ShellProcess }) {
  const state = processState(process);
  return (
    <div className="flex w-[300px] items-start gap-3">
      <span className={cn("mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg", TILE_TONE[state])}>
        <ThemaIcon name={STATE_ICON[state] ?? process.icon ?? "queue"} size="sm" />
      </span>
      <div className="min-w-0 flex-1 space-y-1">
        <Text size="sm" weight="medium" truncate>{process.title}</Text>
        {state === "running" ? (
          <>
            <div className="flex items-baseline justify-between gap-2">
              <Text size="xs" tone="secondary" truncate>{process.meta}</Text>
              <Text size="xs" weight="medium" tabular className="shrink-0">{Math.round(process.progress ?? 0)}%</Text>
            </div>
            <Progress value={process.progress ?? 0} aria-label={`Avance de ${process.title}`} className="h-1.5" />
          </>
        ) : (
          <Text size="xs" tone={state === "failed" ? "negative" : "secondary"} truncate>{process.meta}</Text>
        )}
      </div>
      {process.actionLabel && <Button variant="outline" size="sm" className="shrink-0 self-center">{process.actionLabel}</Button>}
    </div>
  );
}

const RUNNING: ShellProcess = { id: "importar", icon: "upload", title: "Importar clientes", meta: "120 de 480", progress: 25 };
const WAITING: ShellProcess = { id: "exportar", icon: "download", title: "Exportar nómina de noviembre", meta: "En cola" };
const DONE: ShellProcess = { id: "fotos", icon: "image", title: "Subir fotos de la galería", meta: "24 fotos subidas", done: true, actionLabel: "Ver" };
const FAILED: ShellProcess = { id: "productos", title: "Importar productos", meta: "Faltan las columnas «precio» y «categoría»", failed: true, actionLabel: "Intentar de nuevo" };

export const processCenterVisual: DocVisual = {
  variants: {
    layout: "wide",
    title: "Tipos de proceso",
    lead: "Cada fila dice su estado sin leer: la baldosa cambia de color. Toca una.",
    items: [
      { id: "running", label: "En curso", note: "Con `progress` (0–100): detalle, porcentaje y la barra de avance.", code: 'publishProcess({ id, title: "Importar clientes", meta: "120 de 480", progress: 25 })', render: () => <ProcessLine process={RUNNING} /> },
      { id: "waiting", label: "En espera", note: "Sin `progress`: está en cola.", code: 'publishProcess({ id, title, meta: "En cola" })', render: () => <ProcessLine process={WAITING} /> },
      { id: "done", label: "Terminado", note: "`done` lo deja en la lista con cómo acabó y qué hacer con el resultado.", code: 'updateProcess(id, { progress: undefined, done: true, meta: "24 fotos subidas", actionLabel: "Ver" })', render: () => <ProcessLine process={DONE} /> },
      { id: "failed", label: "Fallido", note: "`failed` con el motivo en `meta` y una salida: «Intentar de nuevo».", code: 'updateProcess(id, { failed: true, meta: "Faltan dos columnas", actionLabel: "Intentar de nuevo" })', render: () => <ProcessLine process={FAILED} /> },
    ],
  },
  anatomy: {
    lead: "Un botón redondo en la cabecera y, al tocarlo, el panel con su resumen y sus filas.",
    render: () => (
      <Pinned className="flex flex-col items-center gap-4 p-4" pins={[{ left: "50%", top: "10%" }, { left: "12%", top: "62%" }, { left: "40%", top: "52%" }, { left: "70%", top: "78%" }]}>
        <ProcessCenter />
        <ProcessLine process={RUNNING} />
      </Pinned>
    ),
    marks: [
      "El botón de la cabecera: lleva un punto mientras algo corre y su nombre dice cuántos.",
      "La baldosa del estado: de marca si corre, verde si acabó, roja si falló, gris si espera.",
      "El título y el detalle (`meta`), que se lee de un vistazo.",
      "La barra de avance con su nombre para lectores de pantalla.",
    ],
  },
  states: {
    lead: "Lo que dice el panel según lo que haya. Se recorren solos.",
    items: [
      { id: "empty", label: "Vacío", note: "Sin procesos el panel explica qué aparecerá ahí.", render: () => <ProcessEmpty /> },
      { id: "running", label: "Algo corre", note: "La fila avanza sola mientras la pantalla actualiza el proceso.", render: () => <ProcessLine process={RUNNING} /> },
      { id: "mixed", label: "Varios a la vez", note: "Los nuevos arriba; lo terminado y lo fallido se quedan.", render: () => <div className="flex flex-col gap-3"><ProcessLine process={RUNNING} /><ProcessLine process={WAITING} /><ProcessLine process={FAILED} /></div> },
      { id: "done", label: "Terminado", note: "Se queda como hecho: confirma que acabó.", render: () => <ProcessLine process={DONE} /> },
    ],
  },
  rules: [
    {
      title: "meta de un vistazo",
      bad: { note: "Un párrafo en el detalle: se corta antes de decir cuánto va.", render: () => <ProcessLine process={{ ...RUNNING, meta: "Estamos leyendo el archivo que subiste y creando cada cliente con su celular" }} /> },
      good: { note: "«120 de 480»: se entiende sin abrir nada.", render: () => <ProcessLine process={RUNNING} /> },
    },
    {
      title: "Si falla, el motivo y una salida",
      bad: { note: "«Error» en rojo y nada que hacer.", render: () => <ProcessLine process={{ ...FAILED, meta: "Error", actionLabel: undefined }} /> },
      good: { note: "Qué faltó y «Intentar de nuevo» al lado.", render: () => <ProcessLine process={FAILED} /> },
    },
    {
      title: "Al terminar, se queda como hecho",
      bad: { note: "La fila desaparece: ¿acabó o se perdió?", render: () => <ProcessEmpty /> },
      good: { note: "Hecho, con cómo acabó y qué hacer con el resultado.", render: () => <ProcessLine process={DONE} /> },
    },
  ],
  inAction: { lead: "Lanzar una importación de clientes y seguirla desde la cabecera mientras se trabaja en otra cosa.", hint: "Lanza la importación y abre el panel", render: () => <ProcessScene /> },
  keyboard: [
    { key: "Enter / Espacio", does: "abre o cierra el panel" },
    { key: "Tab", does: "recorre plegar, las acciones de cada fila e «Historial»" },
    { key: "Escape", does: "cierra el panel y devuelve el foco al botón" },
  ],
  checks: [
    { id: "id", title: "Un id estable", detail: "Publicar dos veces con el mismo id reemplaza; sin él, cada pintado suma una fila.", code: 'publishProcess({ id: "importar-clientes", … })' },
    { id: "meta", title: "`meta` de un vistazo", detail: "«120 de 480», «Faltan dos columnas»: nada de párrafos.", code: 'meta: "120 de 480"' },
    { id: "keep", title: "Déjalo como hecho o fallido", detail: "No lo quites al terminar: la fila es la confirmación.", code: "updateProcess(id, { done: true })" },
    { id: "live", title: "El resumen se anuncia", detail: "El resumen va en aria-live: el lector oye cuando algo termina.", code: 'aria-live="polite"' },
    { id: "short", title: "Lo corto es un toast", detail: "Lo que dura un segundo no pasa por aquí.", code: 'toast.success("Guardado")' },
  ],
  history: [MOLD_HISTORY, { date: "23 dic 2026", title: "El error se lee entero", body: "Lo que falló ocupa las líneas que necesite." }, { date: "3 oct 2026", title: "Nace el Centro de procesos", body: "Portado de playground-ux: importaciones, subidas y exportaciones con su avance en la cabecera." }],
};

const SCENE_ID = "doc-visual-importar-clientes";
const SCENE_TOTAL = 480;

function ProcessScene() {
  const timer = React.useRef<number | undefined>(undefined);
  React.useEffect(
    () => () => {
      window.clearInterval(timer.current);
      clearProcesses();
    },
    []
  );
  const start = () => {
    window.clearInterval(timer.current);
    let progress = 0;
    publishProcess({ id: SCENE_ID, icon: "upload", title: "Importar clientes", meta: `0 de ${SCENE_TOTAL}`, progress });
    timer.current = window.setInterval(() => {
      progress += 10;
      if (progress < 100) {
        updateProcess(SCENE_ID, { progress, meta: `${Math.round((progress / 100) * SCENE_TOTAL)} de ${SCENE_TOTAL}` });
        return;
      }
      window.clearInterval(timer.current);
      updateProcess(SCENE_ID, { progress: undefined, done: true, meta: `${SCENE_TOTAL} clientes importados`, actionLabel: "Ver" });
    }, 500);
  };
  return (
    <div className="flex h-14 w-full max-w-md items-center justify-between gap-3 rounded-xl bg-surface px-4 shadow-card">
      <Button variant="outline" size="sm" onClick={start}>
        <ThemaIcon name="upload" />
        Importar 480 clientes
      </Button>
      <ProcessCenter />
    </div>
  );
}

/* ── Haz y evita: piezas de los casos ──────────────────────────────────────────────────── */

/** Las sedes sin su línea de dirección. */
const BARE_BRANCHES: readonly Company[] = BRANCHES.map(({ id, name, initial }) => ({ id, name, initial }));

/** Una franja de cabecera de 56 px para ver cómo cabe la pieza. */
function HeaderRow({ children }: { children: React.ReactNode }) {
  return <div className="flex h-14 w-[280px] items-center justify-end gap-2 rounded-xl bg-surface px-3 shadow-card">{children}</div>;
}

/** La cuenta con un único rol posible. */
function SingleRoleAccount() {
  return <AccountMenu user={USER} onLogout={noop} companies={BRANCHES} activeCompany={BRANCHES[0]} onSelectCompany={noop} labels={BRANCH_LABELS} showUsage={false} roles={ROLES.slice(0, 1)} activeRole={ROLES[0]} onSelectRole={noop} />;
}

/** La marca como texto suelto y un engranaje aparte para los ajustes. */
function GearBesideBrand() {
  return (
    <div className="flex w-60 items-center gap-2 px-1.5">
      <BrandMark />
      <span className="min-w-0 flex-1">
        <Text size="sm" weight="bold" truncate>El Corte</Text>
        <Text size="xs" tone="muted">Barbería</Text>
      </span>
      <Button variant="ghost" size="icon" aria-label="Ajustes"><ThemaIcon name="settings" /></Button>
    </div>
  );
}

/** El ancho del rail plegado, que recorta lo que no cabe. */
function RailSlot({ children }: { children: React.ReactNode }) {
  return <div className="flex h-24 w-16 items-start justify-center overflow-hidden rounded-2xl bg-surface py-2 shadow-card">{children}</div>;
}

/** El panel del Centro de procesos sin nada en él. */
function ProcessEmpty() {
  return (
    <div className="flex max-w-[300px] flex-col items-center gap-1 text-center">
      <ThemaIcon name="analytics" size="lg" tone="muted" />
      <Text weight="semibold">No hay nada en proceso</Text>
      <Text size="sm" tone="secondary">Las importaciones y cargas que lances aparecen aquí con su avance.</Text>
    </div>
  );
}
