import * as React from "react";
import { cn } from "@/lib/utils";
import type { VahoMarkId } from "./vahoMarks";

/**
 * Las rondas 6 y 7: los nodos (sin humo) y la V que se evapora, cada una en cinco versiones
 * sencillas, de peso de logo. Lo firme va abajo; al subir, la forma se aclara, se afina o queda en
 * contorno: así se evapora sin dibujar vapor. Color del degradado de marca del tema.
 */

const FROM = "var(--color-brand-gradient-from)";
const VIA = "var(--color-brand-gradient-via)";
const TO = "var(--color-brand-gradient-to)";
const INK = "hsl(var(--primary-foreground))";

export type VahoNodeId = Extract<
  VahoMarkId,
  | "nodo-arbol"
  | "nodo-niveles"
  | "nodo-uve"
  | "nodo-rombo"
  | "nodo-anillos"
  | "uve-desvanece"
  | "uve-puntos"
  | "uve-capas"
  | "uve-voluta"
  | "uve-sello"
>;

interface Paint {
  /** Relleno y trazo firmes. */
  solid: string;
  /** Degradado que se apaga hacia arriba. */
  fade: string;
}

function Defs({ id, inverse }: { id: string; inverse: boolean }) {
  return (
    <defs>
      <linearGradient
        id={`${id}-brand`}
        x1="0"
        y1="64"
        x2="0"
        y2="0"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0" stopColor={inverse ? INK : TO} />
        <stop offset="0.55" stopColor={inverse ? INK : VIA} />
        <stop offset="1" stopColor={inverse ? INK : FROM} />
      </linearGradient>
      <linearGradient
        id={`${id}-fade`}
        x1="0"
        y1="54"
        x2="0"
        y2="4"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0" stopColor={inverse ? INK : TO} />
        <stop offset="0.45" stopColor={inverse ? INK : VIA} />
        <stop offset="1" stopColor={inverse ? INK : FROM} stopOpacity="0" />
      </linearGradient>
      <linearGradient
        id={`${id}-cut`}
        x1="0"
        y1="48"
        x2="0"
        y2="12"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0" stopColor="hsl(var(--card))" />
        <stop offset="1" stopColor="hsl(var(--card))" stopOpacity="0" />
      </linearGradient>
    </defs>
  );
}

const breathe = (animated: boolean, i: number) => ({
  className: cn(animated && "vaho-steam"),
  style: { "--i": i } as React.CSSProperties,
});

/* ── Nodos ──────────────────────────────────────────────────────────────────────────── */

/**
 * 1 · El árbol: una raíz y dos ramas, cada vez más pequeñas y claras. Sin bucle: con `intro` entra
 * una sola vez (la raíz aparece, las ramas crecen desde ella y los nodos llegan al final).
 */
function Arbol({ p, intro }: { p: Paint; intro: boolean }) {
  return (
    <>
      <g stroke={p.solid} strokeWidth="4" strokeLinecap="round" opacity="0.55">
        <Enter intro={intro} kind="line" order={1} origin="32px 49px">
          <line x1="32" y1="48" x2="18" y2="27" />
        </Enter>
        <Enter intro={intro} kind="line" order={1.4} origin="32px 49px">
          <line x1="32" y1="48" x2="46" y2="27" />
        </Enter>
      </g>
      <Enter intro={intro} kind="node" order={0}>
        <circle cx="32" cy="49" r="8" fill={p.solid} />
      </Enter>
      <Enter intro={intro} kind="node" order={3}>
        <circle cx="17" cy="25" r="5.5" fill={p.solid} opacity="0.7" />
      </Enter>
      <Enter intro={intro} kind="node" order={3.5}>
        <circle cx="47" cy="25" r="5.5" fill={p.solid} opacity="0.7" />
      </Enter>
    </>
  );
}

/**
 * Envuelve una pieza en su entrada de una sola vez. La animación va en el envoltorio para que la
 * opacidad propia de la pieza (0.7, 0.55) no se pise. `origin`: desde dónde crece, en el lienzo.
 */
function Enter({
  intro,
  kind,
  order,
  origin,
  children,
}: {
  intro: boolean;
  kind: "node" | "line" | "rise";
  order: number;
  origin?: string;
  children: React.ReactNode;
}) {
  if (!intro) return <>{children}</>;
  const style = {
    "--d": order,
    transformOrigin: origin ?? "center",
    transformBox: origin ? "view-box" : "fill-box",
  } as React.CSSProperties;
  return (
    <g className={`vaho-in-${kind}`} style={style}>
      {children}
    </g>
  );
}

/** 2 · Por niveles: raíz firme, dos nodos con opacidad, cuatro hojas que ya son solo contorno. */
function Niveles({ p, animated }: { p: Paint; animated: boolean }) {
  const leaves: Array<[number, number, number]> = [
    [8, 14, 19],
    [24, 14, 19],
    [40, 14, 45],
    [56, 14, 45],
  ];
  return (
    <>
      <g stroke={p.solid} strokeWidth="3" strokeLinecap="round">
        <line x1="32" y1="50" x2="19" y2="34" opacity="0.6" />
        <line x1="32" y1="50" x2="45" y2="34" opacity="0.6" />
        {leaves.map(([x, y, from]) => (
          <line
            key={x}
            x1={from}
            y1="34"
            x2={x}
            y2={y + 3}
            opacity="0.35"
            strokeDasharray="2 3"
          />
        ))}
      </g>
      <circle cx="32" cy="51" r="7" fill={p.solid} />
      <circle cx="19" cy="34" r="5" fill={p.solid} opacity="0.62" />
      <circle cx="45" cy="34" r="5" fill={p.solid} opacity="0.62" />
      {leaves.map(([x, y], index) => (
        <g key={x} {...breathe(animated, index)}>
          <circle
            cx={x}
            cy={y}
            r="3.4"
            fill="none"
            stroke={p.solid}
            strokeWidth="1.8"
            opacity="0.55"
          />
        </g>
      ))}
    </>
  );
}

/** 3 · Nodos en V: el puente entre los dos conceptos; los de arriba ya son contorno. */
function NodoUve({ p, animated }: { p: Paint; animated: boolean }) {
  const arm = [
    { x: 23, y: 37, r: 5, o: 0.8 },
    { x: 14.5, y: 22, r: 4, o: 0.55 },
  ];
  return (
    <>
      <path
        d="M8 9 L32 52 L56 9"
        fill="none"
        stroke={p.solid}
        strokeWidth="2.6"
        strokeLinejoin="round"
        strokeLinecap="round"
        opacity="0.4"
      />
      <circle cx="32" cy="52" r="7" fill={p.solid} />
      {arm.map((node) => (
        <React.Fragment key={node.x}>
          <circle
            cx={node.x}
            cy={node.y}
            r={node.r}
            fill={p.solid}
            opacity={node.o}
          />
          <circle
            cx={64 - node.x}
            cy={node.y}
            r={node.r}
            fill={p.solid}
            opacity={node.o}
          />
        </React.Fragment>
      ))}
      <g {...breathe(animated, 0)}>
        <circle
          cx="8"
          cy="9"
          r="3.2"
          fill="none"
          stroke={p.solid}
          strokeWidth="1.8"
          opacity="0.6"
        />
      </g>
      <g {...breathe(animated, 1)}>
        <circle
          cx="56"
          cy="9"
          r="3.2"
          fill="none"
          stroke={p.solid}
          strokeWidth="1.8"
          opacity="0.6"
        />
      </g>
    </>
  );
}

/** 4 · El rombo: cuatro nodos; las uniones de arriba punteadas y el nodo de arriba en contorno. */
function Rombo({ p, animated }: { p: Paint; animated: boolean }) {
  return (
    <>
      <g stroke={p.solid} strokeWidth="3.2" strokeLinecap="round">
        <line x1="32" y1="49" x2="16" y2="31" opacity="0.6" />
        <line x1="32" y1="49" x2="48" y2="31" opacity="0.6" />
        <line
          x1="16"
          y1="31"
          x2="32"
          y2="13"
          opacity="0.4"
          strokeDasharray="2.4 3.2"
        />
        <line
          x1="48"
          y1="31"
          x2="32"
          y2="13"
          opacity="0.4"
          strokeDasharray="2.4 3.2"
        />
      </g>
      <circle cx="32" cy="50" r="8" fill={p.solid} />
      <circle cx="16" cy="31" r="5.5" fill={p.solid} opacity="0.65" />
      <circle cx="48" cy="31" r="5.5" fill={p.solid} opacity="0.65" />
      <g {...breathe(animated, 0)}>
        <circle
          cx="32"
          cy="12"
          r="4.4"
          fill="none"
          stroke={p.solid}
          strokeWidth="2"
          opacity="0.65"
        />
      </g>
    </>
  );
}

/** 5 · Anillos: los nodos como anillos; la raíz lleva su centro, los de arriba se punteán. */
function Anillos({ p, animated }: { p: Paint; animated: boolean }) {
  return (
    <>
      <g stroke={p.solid} strokeWidth="3.2" strokeLinecap="round" fill="none">
        <line x1="27" y1="42" x2="20.5" y2="31" opacity="0.6" />
        <line x1="37" y1="42" x2="43.5" y2="31" opacity="0.6" />
        <circle cx="32" cy="49" r="8.5" strokeWidth="4" />
        <circle cx="17" cy="25" r="6" opacity="0.7" />
        <circle cx="47" cy="25" r="6" opacity="0.7" />
      </g>
      <circle cx="32" cy="49" r="3.2" fill={p.solid} />
      <g
        fill="none"
        stroke={p.solid}
        strokeWidth="2"
        strokeDasharray="2 2.6"
        opacity="0.5"
      >
        <g {...breathe(animated, 0)}>
          <circle cx="9" cy="9" r="4" />
        </g>
        <g {...breathe(animated, 1)}>
          <circle cx="55" cy="9" r="4" />
        </g>
      </g>
    </>
  );
}

/* ── La V que se evapora ──────────────────────────────────────────────────────────────── */

/** 1 · La V que se desvanece: un solo trazo grueso que se apaga hacia las puntas. */
function Desvanece({ id }: { id: string }) {
  return (
    <path
      d="M11 10 L32 53 L53 10"
      fill="none"
      stroke={`url(#${id}-fade)`}
      strokeWidth="10"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

/** 2 · La V que se deshace en puntos: firme en el vértice, en puntos cada vez más pequeños al subir. */
function Puntos({ p, animated }: { p: Paint; animated: boolean }) {
  const dots = [
    { x: 17, y: 23, r: 3.8, o: 0.8 },
    { x: 13, y: 14.5, r: 3, o: 0.55 },
    { x: 9.6, y: 7.5, r: 2.2, o: 0.32 },
  ];
  return (
    <>
      <path
        d="M21.5 31 L32 52 L42.5 31"
        fill="none"
        stroke={p.solid}
        strokeWidth="8.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {dots.map((dot, index) => (
        <g key={dot.x} {...breathe(animated, index)}>
          <circle
            cx={dot.x}
            cy={dot.y}
            r={dot.r}
            fill={p.solid}
            opacity={dot.o}
          />
          <circle
            cx={64 - dot.x}
            cy={dot.y}
            r={dot.r}
            fill={p.solid}
            opacity={dot.o}
          />
        </g>
      ))}
    </>
  );
}

/** 3 · La V en capas: tres chevrones; firme, con opacidad y solo línea. El puente con «Tres capas». */
function UveCapas({ p, animated }: { p: Paint; animated: boolean }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 33 L32 51 L52 33" stroke={p.solid} strokeWidth="8" />
      <path
        d="M12 21 L32 39 L52 21"
        stroke={p.solid}
        strokeWidth="8"
        opacity="0.42"
      />
      <g {...breathe(animated, 0)}>
        <path
          d="M12 9 L32 27 L52 9"
          stroke={p.solid}
          strokeWidth="2.6"
          strokeDasharray="3.4 3.6"
          opacity="0.8"
        />
      </g>
    </g>
  );
}

/** 4 · La V con voluta: monolínea; cada brazo acaba en un rizo corto. Con `intro` se descubre una vez, del vértice a las volutas. */
function Voluta({ id, intro }: { id: string; intro: boolean }) {
  return (
    <Enter intro={intro} kind="rise" order={0}>
      <path
        d="M15 6 C18 11, 12 14, 15 20 L32 53 L49 20 C52 14, 46 11, 49 6"
        fill="none"
        stroke={`url(#${id}-fade)`}
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Enter>
  );
}

/** 5 · El sello: la V calada en una placa del primario, que se pierde hacia arriba. Para icono de app. */
function Sello({ id, p }: { id: string; p: Paint }) {
  return (
    <>
      <rect x="6" y="6" width="52" height="52" rx="16" fill={p.solid} />
      <path
        d="M19 17 L32 45 L45 17"
        fill="none"
        stroke={`url(#${id}-cut)`}
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  );
}

export function VahoNodeMark({
  variant,
  size,
  animated,
  inverse = false,
  className,
}: {
  variant: VahoNodeId;
  size: number;
  animated: boolean;
  inverse?: boolean;
  className?: string;
}) {
  const id = `vn${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const p: Paint = { solid: `url(#${id}-brand)`, fade: `url(#${id}-fade)` };
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={cn("shrink-0 overflow-visible", className)}
      aria-hidden
    >
      <Defs id={id} inverse={inverse} />
      {variant === "nodo-arbol" && <Arbol p={p} intro={animated} />}
      {variant === "nodo-niveles" && <Niveles p={p} animated={animated} />}
      {variant === "nodo-uve" && <NodoUve p={p} animated={animated} />}
      {variant === "nodo-rombo" && <Rombo p={p} animated={animated} />}
      {variant === "nodo-anillos" && <Anillos p={p} animated={animated} />}
      {variant === "uve-desvanece" && <Desvanece id={id} />}
      {variant === "uve-puntos" && <Puntos p={p} animated={animated} />}
      {variant === "uve-capas" && <UveCapas p={p} animated={animated} />}
      {variant === "uve-voluta" && <Voluta id={id} intro={animated} />}
      {variant === "uve-sello" && <Sello id={id} p={p} />}
    </svg>
  );
}
