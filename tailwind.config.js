import tailwindAnimate from "tailwindcss-animate"

/** Sin `/60` detrás, Tailwind pasa su propia variable de opacidad (o nada). */
const isPlain = (opacityValue) => opacityValue === undefined || String(opacityValue).startsWith("var(")

/**
 * Un token que es un color completo (hex), con soporte de opacidad: `bg-surface` sigue dando la variable
 * tal cual y `bg-surface/60` la mezcla con transparente. Con la cadena `var(--x)` suelta, Tailwind no
 * generaba nada para `/60` y el fondo quedaba transparente sin avisar.
 */
const token = (name) => ({ opacityValue } = {}) =>
  isPlain(opacityValue)
    ? `var(${name})`
    : `color-mix(in srgb, var(${name}) calc(${opacityValue} * 100%), transparent)`

/**
 * El texto tenue. Quien lo tiene encima del vidrio dice cuánto conserva de su tono (`--text-muted-keep` y
 * `--muted-foreground-mix`, en atmosphere.css) y el resto lo pone el secundario, para que se lea.
 */
const mutedText = ({ opacityValue } = {}) =>
  isPlain(opacityValue)
    ? "color-mix(in srgb, var(--color-text-muted) var(--text-muted-keep, 100%), var(--color-text-secondary))"
    : token("--color-text-muted")({ opacityValue })
const mutedForeground = ({ opacityValue } = {}) =>
  isPlain(opacityValue)
    ? "color-mix(in srgb, var(--color-text-muted) var(--muted-foreground-mix, 0%), hsl(var(--muted-foreground)))"
    : `hsl(var(--muted-foreground) / ${opacityValue})`

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        /* shadcn semantic mapping to UBITS tokens (using HSL for opacity support) */
        border: "hsl(var(--border) / <alpha-value>)",
        /* Sin este mapeo, `text-border-strong` y `border-border-strong/40`
           (usados en AppSidebar y EncuestasDashboard) no generaban ninguna regla. */
        "border-strong": "hsl(var(--color-border-strong-hsl) / <alpha-value>)",
        input: "hsl(var(--input) / <alpha-value>)",
        ring: "hsl(var(--ring) / <alpha-value>)",
        background: "hsl(var(--background) / <alpha-value>)",
        foreground: "hsl(var(--foreground) / <alpha-value>)",
        primary: {
          DEFAULT: "hsl(var(--primary) / <alpha-value>)",
          foreground: "hsl(var(--primary-foreground) / <alpha-value>)",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary) / <alpha-value>)",
          foreground: "hsl(var(--secondary-foreground) / <alpha-value>)",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive) / <alpha-value>)",
          foreground: "hsl(var(--destructive-foreground) / <alpha-value>)",
          text: "var(--destructive-text)",
        },
        info: { DEFAULT: "hsl(var(--info) / <alpha-value>)", text: "var(--info-text)" },
        warning: { DEFAULT: "hsl(var(--warning) / <alpha-value>)", text: "var(--warning-text)" },
        caution: { text: "var(--caution-text)" },
        success: { DEFAULT: "hsl(var(--success) / <alpha-value>)", text: "var(--success-text)" },
        muted: {
          DEFAULT: "hsl(var(--muted) / <alpha-value>)",
          foreground: "hsl(var(--muted-foreground) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "hsl(var(--accent) / <alpha-value>)",
          foreground: "hsl(var(--accent-foreground) / <alpha-value>)",
        },
        popover: {
          DEFAULT: "hsl(var(--popover) / <alpha-value>)",
          foreground: "hsl(var(--popover-foreground) / <alpha-value>)",
        },
        card: {
          DEFAULT: "hsl(var(--card) / <alpha-value>)",
          foreground: "hsl(var(--card-foreground) / <alpha-value>)",
        },
        nav: "hsl(var(--nav) / <alpha-value>)",
        "nav-foreground": "hsl(var(--nav-foreground) / <alpha-value>)",
        
        /* UBITS Semantic Design System Utilities (Legacy/Direct HEX) */
        brand: {
          DEFAULT: token("--color-brand"),
          hover: token("--color-brand-hover"),
          pressed: token("--color-brand-pressed"),
        },
        surface: {
          DEFAULT: token("--color-surface"),
          nav: token("--color-surface-nav"),
          muted: token("--color-surface-muted"),
          subtle: token("--color-surface-subtle"),
        },
        "tab-track": token("--color-tab-track"),
        text: {
          primary: token("--color-text-primary"),
          secondary: token("--color-text-secondary"),
          muted: token("--color-text-muted"),
          inverse: token("--color-text-inverse"),
        },
        status: {
          positive: "hsl(var(--color-positive-hsl) / <alpha-value>)",
          "positive-dark": "var(--color-positive-dark)",
          "positive-bg": "var(--color-positive-bg)",
          negative: "hsl(var(--color-negative-hsl) / <alpha-value>)",
          warning: "hsl(var(--color-warning-hsl) / <alpha-value>)",
          "warning-light": "var(--color-warning-light)",
          caution: "hsl(var(--color-yellow-hsl) / <alpha-value>)",
          info: "hsl(var(--color-info-hsl) / <alpha-value>)",
        },
        ai: {
          bg: "var(--color-ai-bg)",
          border: "var(--color-ai-border)",
          "gradient-start": "hsl(var(--color-ai-gradient-start-hsl) / <alpha-value>)",
        },
      },
      /*
       * The whole scale is declared here, 2xl and 3xl included. Leaving those
       * two on Tailwind's defaults is what made the scale non-monotonic:
       * `rounded-lg` resolved to 20px while `rounded-2xl` stayed at 16px, so
       * a card came out rounder than the panel containing it.
       */
      /* Un estado como texto o icono usa su tono legible (`--*-text`, AA en claro y oscuro), no el color puro:
         `text-warning` se lee y `bg-warning` sigue siendo el naranja de siempre. Igual con la marca: `text-primary`
         usa `--primary-text`, que calcula cada tema. */
      textColor: {
        primary: {
          DEFAULT: "hsl(var(--primary-text) / <alpha-value>)",
          foreground: "hsl(var(--primary-foreground) / <alpha-value>)",
        },
        text: { muted: mutedText },
        muted: { foreground: mutedForeground },
        success: { DEFAULT: "var(--success-text)" },
        warning: { DEFAULT: "var(--warning-text)" },
        destructive: { DEFAULT: "var(--destructive-text)" },
        info: { DEFAULT: "var(--info-text)" },
        status: {
          positive: "var(--success-text)",
          warning: "var(--warning-text)",
          caution: "var(--caution-text)",
          negative: "var(--destructive-text)",
          info: "var(--info-text)",
        },
      },
      borderRadius: {
        DEFAULT: "var(--radius-xs)",
        xs: "var(--radius-xs)",
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
        "2xl": "var(--radius-2xl)",
        "3xl": "var(--radius-3xl)",
        full: "var(--radius-full)",
      },
      boxShadow: {
        card: "var(--shadow-card)",
        drawer: "var(--shadow-drawer)",
        rail: "var(--shadow-rail)",
        premium: "var(--shadow-premium)",
        "ai-premium": "var(--shadow-ai-premium)",
      },
      /* El espaciado semántico (`p-card`, `gap-inline`…), `bg-brand-gradient`
         y `shadow-glow-brand` NO están aquí: viven en styles/globals.css
         porque una clave nueva del tema no llega a un servidor ya arrancado.
         Ver el comentario del bloque en esa hoja. */

      /* Motion, capas y anchos: los tokens de tokens.css como utilidades
         (`duration-fast`, `ease-out-expo`, `z-popover`, `max-w-normal`). */
      /* Las letras de interfaz por debajo de `text-sm`. No fijan interlineado: hereda el del bloque.
         `field` son 16px: por debajo, iOS acerca la pantalla al tocar un campo. */
      fontSize: {
        micro: "var(--text-micro)",
        caption: "var(--text-caption)",
        label: "var(--text-label)",
        ui: "var(--text-ui)",
        field: "var(--text-field)",
        figure: "var(--text-figure)",
        hero: "var(--text-hero)",
      },
      transitionDuration: {
        instant: "var(--duration-instant)",
        fast: "var(--duration-fast)",
        moderate: "var(--duration-moderate)",
        normal: "var(--duration-normal)",
        slow: "var(--duration-slow)",
      },
      transitionTimingFunction: {
        "out-expo": "var(--ease-out-expo)",
        standard: "var(--ease-standard)",
        "in-standard": "var(--ease-in)",
      },
      zIndex: {
        base: "var(--z-base)",
        raised: "var(--z-raised)",
        sticky: "var(--z-sticky)",
        rail: "var(--z-rail)",
        sidebar: "var(--z-sidebar)",
        header: "var(--z-header)",
        drawer: "var(--z-drawer)",
        overlay: "var(--z-overlay)",
        dialog: "var(--z-dialog)",
        popover: "var(--z-popover)",
        toast: "var(--z-toast)",
      },
      /* Los punteros son los de Tailwind, que pinta cada sistema.
         `inherit` es para el botón que cubre una tarjeta: deja ver el puntero de la tarjeta. */
      cursor: {
        inherit: "inherit",
      },
      maxWidth: {
        narrow: "var(--container-narrow)",
        normal: "var(--container-normal)",
        wide: "var(--container-wide)",
      },
      fontFamily: {
        sans: ["var(--font-body)"],
        body: ["var(--font-body)"],
        heading: ["var(--font-heading)"],
      },
      /*
       * `data-open:` / `data-closed:` — los componentes de overlay (sheet,
       * dialog, popover, dropdown, tooltip…) vienen escritos con la sintaxis
       * de Tailwind v4. En v3 esos modificadores no existen salvo que se
       * declaren aquí, así que TODAS sus clases de animación no generaban
       * ninguna regla: los drawers aparecían y desaparecían de golpe.
       */
      data: {
        open: 'state="open"',
        closed: 'state="closed"',
        disabled: "disabled",
        inset: 'inset="true"',
        /* cmdk escribe `data-selected="false"` en los demás: hay que mirar el valor. */
        selected: 'selected="true"',
      },
      /* `aria-invalid:` tampoco viene en v3: sin esto, el error de una casilla no se veía. */
      aria: { invalid: 'invalid="true"' },
      keyframes: {
        "highlight-row": {
          "0%": { backgroundColor: "rgba(56, 101, 245, 0.8)" },
          "100%": { backgroundColor: "transparent" }
        },
        /* Overlay: solo opacidad, para no competir con el panel. */
        "overlay-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "overlay-out": { from: { opacity: "1" }, to: { opacity: "0" } },
        /*
         * Drawer: desplazamiento completo desde su borde.
         */
        "drawer-in-right": {
          from: { transform: "translate3d(100%, 0, 0)" },
          to: { transform: "translate3d(0, 0, 0)" },
        },
        "drawer-out-right": {
          from: { transform: "translate3d(0, 0, 0)", opacity: "1" },
          to: { transform: "translate3d(100%, 0, 0)", opacity: "0.3" },
        },
        "drawer-in-left": {
          from: { transform: "translate3d(-100%, 0, 0)" },
          to: { transform: "translate3d(0, 0, 0)" },
        },
        "drawer-out-left": {
          from: { transform: "translate3d(0, 0, 0)", opacity: "1" },
          to: { transform: "translate3d(-100%, 0, 0)", opacity: "0.3" },
        },
        "drawer-in-top": {
          from: { transform: "translate3d(0, -100%, 0)" },
          to: { transform: "translate3d(0, 0, 0)" },
        },
        "drawer-out-top": {
          from: { transform: "translate3d(0, 0, 0)", opacity: "1" },
          to: { transform: "translate3d(0, -100%, 0)", opacity: "0.3" },
        },
        "drawer-in-bottom": {
          from: { transform: "translate3d(0, 100%, 0)" },
          to: { transform: "translate3d(0, 0, 0)" },
        },
        "drawer-out-bottom": {
          from: { transform: "translate3d(0, 0, 0)", opacity: "1" },
          to: { transform: "translate3d(0, 100%, 0)", opacity: "0.3" },
        },
        /* Diálogo centrado */
        "dialog-in": {
          from: { opacity: "0", transform: "translate3d(-50%, -50%, 0) scale(0.96)" },
          to: { opacity: "1", transform: "translate3d(-50%, -50%, 0) scale(1)" },
        },
        "dialog-out": {
          from: { opacity: "1", transform: "translate3d(-50%, -50%, 0) scale(1)" },
          to: { opacity: "0", transform: "translate3d(-50%, -50%, 0) scale(0.96)" },
        },
        "bg-pan": {
          "0%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
          "100%": { backgroundPosition: "0% 50%" },
        },
        /*
         * Panel flotante suave sin rebote
         */
        "shell-reveal-in": {
          "0%": {
            opacity: "0",
            transform: "scale(0.95)",
            filter: "blur(2px)",
            "clip-path": "circle(1% at var(--reveal-x, 100%) var(--reveal-y, 0%))",
          },
          "100%": {
            opacity: "1",
            transform: "scale(1)",
            filter: "blur(0px)",
            "clip-path": "circle(140% at var(--reveal-x, 100%) var(--reveal-y, 0%))",
          },
        },
        "shell-reveal-out": {
          "0%": {
            opacity: "1",
            transform: "scale(1)",
            "clip-path": "circle(140% at var(--reveal-x, 100%) var(--reveal-y, 0%))",
          },
          "100%": {
            opacity: "0",
            transform: "scale(0.95)",
            "clip-path": "circle(1% at var(--reveal-x, 100%) var(--reveal-y, 0%))",
          },
        },
        "border-beam": {
          "100%": {
            "offset-distance": "100%",
          },
        },
        /* Accordion y Collapsible: altura real que Radix expone en una variable. */
        "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
        "accordion-up": { from: { height: "var(--radix-accordion-content-height)" }, to: { height: "0" } },
        "collapsible-down": { from: { height: "0" }, to: { height: "var(--radix-collapsible-content-height)" } },
        "collapsible-up": { from: { height: "var(--radix-collapsible-content-height)" }, to: { height: "0" } },
      },
      animation: {
        "highlight-row": "highlight-row 3s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "overlay-in": "overlay-in 300ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "overlay-out": "overlay-out 380ms cubic-bezier(0.4, 0, 0.2, 1) both",
        "drawer-in-right": "drawer-in-right 500ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "drawer-out-right": "drawer-out-right 300ms cubic-bezier(0.4, 0, 0.2, 1) both",
        "drawer-in-left": "drawer-in-left 500ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "drawer-out-left": "drawer-out-left 300ms cubic-bezier(0.4, 0, 0.2, 1) both",
        "drawer-in-top": "drawer-in-top 500ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "drawer-out-top": "drawer-out-top 300ms cubic-bezier(0.4, 0, 0.2, 1) both",
        "drawer-in-bottom": "drawer-in-bottom 500ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "drawer-out-bottom": "drawer-out-bottom 300ms cubic-bezier(0.4, 0, 0.2, 1) both",
        "dialog-in": "dialog-in 300ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "dialog-out": "dialog-out 200ms cubic-bezier(0.4, 0, 1, 1) both",
        "bg-pan": "bg-pan 3s ease infinite",
        "border-beam": "border-beam calc(var(--duration)*1s) infinite linear",
        "shell-reveal-in": "shell-reveal-in 300ms cubic-bezier(0.16, 1, 0.3, 1) both",
        "shell-reveal-out": "shell-reveal-out 200ms cubic-bezier(0.4, 0, 1, 1) both",
        "accordion-down": "accordion-down 200ms var(--ease-out-expo)",
        "accordion-up": "accordion-up 200ms var(--ease-standard)",
        "collapsible-down": "collapsible-down 200ms var(--ease-out-expo)",
        "collapsible-up": "collapsible-up 200ms var(--ease-standard)",
      }
    },
  },
  darkMode: "class",
  plugins: [
    tailwindAnimate,
    // Con dedo (tableta, teléfono): agranda de verdad lo que va pegado a su vecino, donde el
    // ::after de 44 px de globals.css taparía al de al lado.
    ({ addVariant }) => addVariant("pointer-coarse", "@media (pointer: coarse)"),
  ],
}
