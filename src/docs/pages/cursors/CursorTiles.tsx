import { Heading, Text } from "@/components/typography";
import { cn } from "@/lib/utils";
import { cursorSvg, cursorSvgUrl, type CursorStroke } from "./cursorSvg";
import { NATIVE_CURSOR_ART, type NativeCursorId } from "./nativeCursorArt";
import { CURSOR_FAMILIES, NATIVE_CURSOR_DOCS, UNUSED_CURSOR_IDS, USED_CURSOR_IDS, type CursorFamily } from "./nativeCursorDocs";

const ART: Readonly<Record<NativeCursorId, { strokes: readonly CursorStroke[]; rotate?: number }>> = NATIVE_CURSOR_ART;

/** El dibujo de un puntero en tinta y contorno. Es una guía: el de verdad lo pinta cada equipo. */
export function CursorImage({ id, size = 32, className }: { id: NativeCursorId; size?: number; className?: string }) {
  const { strokes, rotate } = ART[id];
  return <img src={cursorSvgUrl(cursorSvg(strokes, rotate))} alt="" width={size} height={size} draggable={false} className={className} />;
}

const TILE = "rounded-xl border border-border/60 bg-card transition-colors duration-instant hover:border-primary/40 hover:bg-primary/5 motion-reduce:transition-none";

/** Los del sistema que sí salen en la plataforma: dibujo, qué avisa y dónde. Cada tarjeta lleva el suyo puesto. */
export function UsedCursorTiles() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {USED_CURSOR_IDS.map((id) => {
        const item = NATIVE_CURSOR_DOCS[id];
        return (
          <li key={id} data-native-cursor={id} style={{ cursor: id }} className={cn("flex flex-col gap-3 p-4", TILE)}>
            <div className="flex h-24 items-center justify-center rounded-lg bg-surface-subtle">
              <CursorImage id={id} size={56} />
            </div>
            <div className="flex flex-col gap-1">
              <Text weight="semibold">{item.name}</Text>
              <Text size="sm">{item.says}</Text>
              <Text size="sm" tone="muted">{item.where}</Text>
            </div>
            <code className="mt-auto font-mono text-xs text-text-muted">cursor-{id}</code>
          </li>
        );
      })}
    </ul>
  );
}

/** Los que existen y no usamos, por familia: qué dicen y qué va en su lugar. */
export function UnusedCursorList() {
  return (
    <div className="flex flex-col gap-8">
      {(Object.keys(CURSOR_FAMILIES) as CursorFamily[]).map((family) => {
        const ids = UNUSED_CURSOR_IDS.filter((id) => NATIVE_CURSOR_DOCS[id].family === family);
        if (ids.length === 0) return null;
        return (
          <section key={family} aria-label={CURSOR_FAMILIES[family]} className="flex flex-col gap-3">
            <Heading level={5}>{CURSOR_FAMILIES[family]}</Heading>
            <ul className="grid gap-3 sm:grid-cols-2">
              {ids.map((id) => (
                <li key={id} data-native-cursor={id} style={{ cursor: id }} className={cn("flex items-start gap-4 p-4", TILE)}>
                  <CursorImage id={id} size={40} className="shrink-0" />
                  <div className="flex min-w-0 flex-col gap-1">
                    <Text weight="semibold">{NATIVE_CURSOR_DOCS[id].name}</Text>
                    <Text size="sm">{NATIVE_CURSOR_DOCS[id].says}</Text>
                    <Text size="sm" tone="muted">{NATIVE_CURSOR_DOCS[id].instead}</Text>
                    <code className="mt-1 font-mono text-xs text-text-muted">cursor-{id}</code>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
