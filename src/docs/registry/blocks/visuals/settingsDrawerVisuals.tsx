import * as React from "react";
import { SettingsDrawer, SettingsIndex, type SettingsDrawerLabels, type SettingsIndexItem } from "@/components/blocks";
import { SkeletonTabbedDrawer } from "@/components/feedback";
import { Field, SettingsBlock, SettingsSwitch } from "@/components/forms";
import { ThemaTabs } from "@/components/navigation";
import { PanelSubpage } from "@/components/panel";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemaIcon } from "@/icons";
import { RotateCcw } from "@/icons/glyphs/RotateCcw";
import { Save } from "@/icons/glyphs/Save";
import type { DocVisual } from "../../types";
import { Miniature, Pinned } from "../../layout/visuals/shared";
import { Face, noop } from "./faces";

/** La ficha de SettingsDrawer y SettingsIndex: las reglas de Seguimiento, con su borrador y su guardado. */

export const LABELS: SettingsDrawerLabels = { dirty: "Hay cambios sin guardar", clean: "Todo guardado", discard: "Descartar", save: "Guardar" };
const TABS = [{ id: "rules", label: "Cuándo avisar" }, { id: "general", label: "General" }];
const ITEMS: readonly SettingsIndexItem[] = [
  { id: "late", icon: <ThemaIcon name="clock" />, tone: "warning", title: "Van tarde", summary: "Escribir a los 7 días de pasar su ritmo" },
  { id: "birthday", icon: <ThemaIcon name="star" />, tone: "primary", title: "Cumpleaños", summary: "Un mensaje 3 días antes" },
  { id: "new", icon: <ThemaIcon name="users" />, title: "Primera visita", summary: "Apagado", off: true },
];
const INDEX = <SettingsIndex title="Momentos" badge="2 de 3 activos" items={ITEMS} onOpen={noop} />;

function Foot({ dirty }: { dirty: boolean }) {
  return (
    <div className="flex w-full items-center justify-between gap-3">
      <Text as="span" size="sm" tone="muted">{dirty ? LABELS.dirty : LABELS.clean}</Text>
      <div className="flex gap-2">
        <Button variant="outline" disabled={!dirty}><RotateCcw /> {LABELS.discard}</Button>
        <Button disabled={!dirty}><Save /> {LABELS.save}</Button>
      </div>
    </div>
  );
}

function SettingsFace({ dirty = false, foot, children }: { dirty?: boolean; foot?: React.ReactNode | null; children?: React.ReactNode }) {
  return (
    <Face width={560} title="Configurar seguimiento" description="A quién avisar y cuándo" foot={foot === undefined ? <Foot dirty={dirty} /> : foot}>
      {children ?? (
        <>
          <ThemaTabs className="mb-0 w-max" fitContent tabs={TABS} activeTabId="rules" onTabChange={noop} />
          {INDEX}
        </>
      )}
    </Face>
  );
}

function DaysField({ value, onChange }: { value: string; onChange?: (value: string) => void }) {
  return (
    <Field label="Días después de su ritmo" description="Si viene cada 24 días, con 7 se avisa al día 31">
      <Input inputMode="numeric" value={value} readOnly={!onChange} onChange={(event) => onChange?.(event.target.value)} />
    </Field>
  );
}

const PAGE = (
  <PanelSubpage title="Van tarde" onBack={noop}>
    <DaysField value="7" />
  </PanelSubpage>
);

/** El cajón de verdad: se abre una regla, se cambia, se vuelve y se guarda todo junto. */
export function SettingsScene() {
  const [open, setOpen] = React.useState(false);
  const [tab, setTab] = React.useState("rules");
  const [page, setPage] = React.useState<string | null>(null);
  const [saved, setSaved] = React.useState({ days: "7", auto: true });
  const [draft, setDraft] = React.useState(saved);
  const current = ITEMS.find((item) => item.id === page);
  const close = () => {
    setOpen(false);
    setPage(null);
    setDraft(saved);
  };
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}><ThemaIcon name="settings" /> Configurar</Button>
      <SettingsDrawer
        open={open}
        onClose={close}
        title="Configurar seguimiento"
        description="A quién avisar y cuándo"
        tabs={TABS}
        tab={tab}
        onTabChange={setTab}
        page={current ? { title: current.title, onBack: () => setPage(null), content: <DaysField value={draft.days} onChange={(days) => setDraft({ ...draft, days })} /> } : null}
        dirty={draft.days !== saved.days || draft.auto !== saved.auto}
        valid={Number(draft.days) > 0}
        onSave={() => setSaved(draft)}
        onDiscard={() => setDraft(saved)}
        labels={LABELS}
      >
        {tab === "rules" ? (
          <SettingsIndex title="Momentos" badge="2 de 3 activos" items={ITEMS.map((item) => (item.id === "late" ? { ...item, summary: `Escribir a los ${draft.days || "—"} días de pasar su ritmo` } : item))} onOpen={setPage} />
        ) : (
          <SettingsBlock title="Mensajes">
            <SettingsSwitch label="Escribir el borrador con IA" checked={draft.auto} onCheckedChange={(auto) => setDraft({ ...draft, auto })} />
          </SettingsBlock>
        )}
      </SettingsDrawer>
    </>
  );
}

const FULL = { width: 560, height: 453 } as const;

export const settingsDrawerVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El cajón con su borrador, y la lista de reglas que suele llevar dentro.",
    items: [
      { id: "drawer", label: "SettingsDrawer", note: "Pestañas, un borrador y un solo guardado.", code: "<SettingsDrawer open={open} onClose={cerrar} title={titulo} tabs={tabs} dirty={cambio} onSave={guardar} onDiscard={descartar} labels={textos}>…</SettingsDrawer>", render: () => <Miniature {...FULL} scale={0.5}><SettingsFace /></Miniature> },
      { id: "index", label: "SettingsIndex", note: "Cada regla con lo que dice hoy. Se usa también en una página.", code: '<SettingsIndex title="Momentos" badge="2 de 3 activos" items={reglas} onOpen={abrir} />', render: () => <Miniature width={520} height={242} scale={0.6}>{INDEX}</Miniature> },
    ],
  },
  anatomy: {
    lead: "Se entra a una regla, se cambia y se vuelve. Nada se guarda hasta el final.",
    render: () => (
      <Pinned pins={[{ left: "0%", top: "8%" }, { left: "0%", top: "21%" }, { left: "0%", top: "31%" }, { left: "0%", top: "43%" }, { left: "0%", top: "93%" }, { left: "100%", top: "93%" }]}>
        <Miniature {...FULL} scale={0.74}><SettingsFace dirty /></Miniature>
      </Pinned>
    ),
    marks: ["Qué se configura.", "Las pestañas, si hay más de un tema.", "El grupo y cuántas están activas.", "Una regla: su nombre y lo que dice hoy. Se abre como página.", "Si hay algo sin guardar.", "Descartar y guardar, para todo el cajón."],
  },
  cases: {
    items: [
      { id: "page", label: "Dentro de una regla", note: "`page` ocupa el cajón. El borrador es el mismo.", code: "page={{ title: \"Van tarde\", onBack: volver, content: <Regla /> }}", render: () => <Miniature width={560} height={294} scale={0.5}><SettingsFace dirty>{PAGE}</SettingsFace></Miniature> },
      { id: "single", label: "Sin pestañas", note: "Con un solo tema no hay tira.", code: "<SettingsDrawer …>{…}</SettingsDrawer>", render: () => <Miniature width={560} height={397} scale={0.5}><SettingsFace>{INDEX}</SettingsFace></Miniature> },
    ],
  },
  states: {
    lead: "El pie siempre dice en qué va.",
    items: [
      { id: "clean", label: "Todo guardado", note: "Sin cambios, los dos botones están apagados.", code: "dirty={false}", render: () => <Miniature {...FULL} scale={0.55}><SettingsFace /></Miniature> },
      { id: "dirty", label: "Sin guardar", note: "Se puede guardar o descartar desde cualquier página.", code: "dirty", render: () => <Miniature {...FULL} scale={0.55}><SettingsFace dirty /></Miniature> },
      { id: "loading", label: "Cargando", note: "La silueta, sin pie: todavía no hay qué guardar.", code: "loading", render: () => <Miniature width={560} height={515} scale={0.55}><SettingsFace foot={null}><SkeletonTabbedDrawer /></SettingsFace></Miniature> },
      { id: "error", label: "No se pudo traer", note: "Dice qué pasó. Sin pie, para no guardar encima de lo que no se ve.", code: 'error="No pudimos traer tus reglas"', render: () => <Miniature width={560} height={120} scale={0.6}><SettingsFace foot={null}><Text size="sm" tone="negative">No pudimos traer tus reglas. Ciérralo y vuelve a abrirlo.</Text></SettingsFace></Miniature> },
    ],
  },
  inAction: { lead: "Las reglas de seguimiento. Cambia una y fíjate en el pie y en su línea.", hint: "Abre «Van tarde», cambia los días y vuelve", render: () => <SettingsScene /> },
  rules: [
    {
      title: "La fila dice lo que hay puesto",
      bad: { note: "«Configura este momento» en todas: hay que abrirlas una a una.", render: () => <Miniature width={520} height={242} scale={0.6}><SettingsIndex title="Momentos" items={ITEMS.map((item) => ({ ...item, summary: "Configura este momento" }))} onOpen={noop} /></Miniature> },
      good: { note: "Se revisa todo sin abrir nada.", render: () => <Miniature width={520} height={242} scale={0.6}>{INDEX}</Miniature> },
    },
    {
      title: "Un guardado para todo",
      bad: { note: "Un «Guardar» por regla: nunca se sabe qué quedó puesto.", render: () => <Miniature width={560} height={285} scale={0.5}><SettingsFace foot={null}><PanelSubpage title="Van tarde" onBack={noop}><DaysField value="7" /><Button size="sm" className="self-start">Guardar esta regla</Button></PanelSubpage></SettingsFace></Miniature> },
      good: { note: "El pie es el mismo en la lista y dentro de cada regla.", render: () => <Miniature width={560} height={294} scale={0.5}><SettingsFace dirty>{PAGE}</SettingsFace></Miniature> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "pasa por las pestañas, las reglas y el pie" },
    { key: "Enter", does: "en una regla, abre su página" },
    { key: "Escape", does: "cierra el cajón y olvida lo que no se guardó" },
  ],
  checks: [
    { id: "draft", title: "El borrador es uno", detail: "Cambiar de pestaña o de página no lo pierde.", code: "const [borrador, setBorrador] = useState(guardado)" },
    { id: "valid", title: "Lo incompleto no se guarda", detail: "Con `valid` en falso, Guardar se apaga y Descartar sigue.", code: "valid={Number(dias) > 0}" },
    { id: "summary", title: "El resumen sale del borrador", detail: "Al volver, la fila ya dice lo nuevo.", code: "summary: `A los ${borrador.dias} días`" },
    { id: "off", title: "Lo apagado se puede abrir", detail: "Se atenúa, no se bloquea.", code: "off: !regla.activa" },
  ],
  history: [{ date: "22 dic 2026", title: "En pantalla chica, «Cancelar» arriba y un solo «Guardar»", body: "Los ajustes ocupan la hoja completa y las páginas de dentro traen «Volver»." }, { date: "18 dic 2026", title: "Nacen SettingsDrawer y SettingsIndex", body: "Configurar Seguimiento y Configurar Fidelización comparten borrador, pie y lista de reglas." }],
};
