import { CopyMenu, type CopyOption } from "../pages/dos/DosDocLayout";
import { mobileMarkdown, nativeAiOrPending } from "../mobile/mobileMarkdown";
import { mobileInfo } from "../mobile/mobilePlatform";
import { NATIVE_IMPLEMENTATIONS } from "../mobile/nativeImplementations";

/**
 * Las acciones de la cabecera de toda ficha de componente, iguales en todas: copiar el import, copiar
 * para IA y copiar la ficha en Markdown, cada una con su menú Web o Móvil (app). Lo que aún no existe
 * en la app queda en el menú, sin copiar, diciendo por qué.
 */
interface EntryHeaderActionsProps {
  id: string;
  name: string;
  webImport: string;
  webAi: string;
}

const NOT_YET = (id: string) => {
  const info = mobileInfo(id);
  if (!info) return undefined;
  return info.clase === "web" ? "No va a la app: es solo de la web." : `Aún no está en la app: llega con la ola ${info.ola}.`;
};

async function webMarkdown(id: string): Promise<string> {
  const response = await fetch(`/vaho/components/${id}.md`);
  if (!response.ok) throw new Error(`No se pudo traer la ficha ${id}.md`);
  return response.text();
}

export function EntryHeaderActions({ id, name, webImport, webAi }: EntryHeaderActionsProps) {
  const native = NATIVE_IMPLEMENTATIONS[id];
  const pending = NOT_YET(id);
  const hasMobile = Boolean(mobileInfo(id));
  const mobileImport: CopyOption[] = native
    ? [{ label: "Móvil (app)", hint: native.importPath, text: native.importPath }]
    : hasMobile
      ? [{ label: "Móvil (app)", hint: pending, text: "", disabled: true }]
      : [];
  const mobileAi = nativeAiOrPending(id, name);
  const mobileMd = mobileMarkdown(id, name, webImport);

  return (
    <>
      <CopyMenu label="Copiar import" options={[{ label: "Web", hint: webImport, text: webImport }, ...mobileImport]} />
      <CopyMenu
        label="Copiar para IA"
        variant="ghost"
        options={[{ label: "Web", hint: "Cómo usarla en la web", text: webAi }, ...(mobileAi ? [{ label: "Móvil (app)", hint: native ? "Cómo usarla en la app" : pending, text: mobileAi }] : [])]}
      />
      <CopyMenu
        label="Markdown"
        variant="ghost"
        options={[
          { label: "Web", hint: `/vaho/components/${id}.md`, text: () => webMarkdown(id) },
          ...(mobileMd ? [{ label: "Móvil (app)", hint: "La ficha de iOS y Android", text: mobileMd }] : []),
        ]}
      />
    </>
  );
}
