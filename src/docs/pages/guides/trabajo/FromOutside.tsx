import { Heading, Text } from "@/components/typography";
import { ThemaIcon, type IconName } from "@/icons";
import { CodeBlock } from "../../../components/CodeBlock";
import { RuleText } from "../../../components/RuleText";

/** Las dos maneras de usar Vaho desde otro proyecto: leer sus archivos publicados o preguntarle por MCP. */

interface OutsideRow {
  icon: IconName;
  name: string;
  text: string;
  href?: string;
}

const CONNECT = 'claude mcp add vaho -- node "/ruta/a/este/repo/scripts/mcp-server.mjs"';

const TOOLS: readonly OutsideRow[] = [
  { icon: "search", name: "buscar_piezas", text: "Le dices lo que hay que resolver y propone la pieza." },
  { icon: "book", name: "ver_ficha", text: "Cuándo usarla, props, guías y ejemplos." },
  { icon: "check", name: "revisar_codigo", text: "Señala colores a mano, librerías ajenas, iconos y valores que no existen." },
  { icon: "calendar", name: "ver_cambios", text: "Qué es nuevo y qué obliga a tocar código." },
  { icon: "chat", name: "revisar_texto", text: "Revisa un texto contra la voz: vocabulario, tono del momento y largo." },
];

const FILES: readonly OutsideRow[] = [
  { icon: "file", name: "/llms.txt", text: "La portada: las reglas y el enlace a cada ficha.", href: "/llms.txt" },
  { icon: "layers", name: "/vaho/components/button.md", text: "Una ficha por componente, en Markdown.", href: "/vaho/components/button.md" },
  { icon: "calendar", name: "/vaho/cambios.md", text: "Los cambios del sistema, por día.", href: "/vaho/cambios.md" },
  { icon: "chat", name: "/vaho/voz.md", text: "La voz de los textos, con el prompt para una IA.", href: "/vaho/voz.md" },
  { icon: "chat", name: "/vaho/voice.md", text: "La misma voz en inglés, con su propio prompt.", href: "/vaho/voice.md" },
];

function Rows({ rows }: { rows: readonly OutsideRow[] }) {
  return (
    <ul className="divide-y divide-border/60">
      {rows.map((row) => (
        <li key={row.name} className="flex items-start gap-3 py-3">
          <ThemaIcon name={row.icon} className="mt-0.5 size-4 shrink-0 text-primary" />
          <div className="min-w-0">
            {row.href ? (
              <a href={row.href} target="_blank" rel="noreferrer" className="break-all font-mono text-sm font-medium text-text-primary underline-offset-4 hover:underline">
                {row.name}
              </a>
            ) : (
              <span className="font-mono text-sm font-medium text-text-primary">{row.name}</span>
            )}
            <Text tone="secondary" size="sm">
              <RuleText text={row.text} />
            </Text>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function FromOutside() {
  return (
    <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
      <div className="min-w-0 space-y-3">
        <Heading level={4} as="h3">
          Preguntar (MCP)
        </Heading>
        <CodeBlock code={CONNECT} language="bash" />
        <Rows rows={TOOLS} />
      </div>
      <div className="min-w-0 space-y-3">
        <Heading level={4} as="h3">
          Leer (llms.txt)
        </Heading>
        <Rows rows={FILES} />
      </div>
    </div>
  );
}
