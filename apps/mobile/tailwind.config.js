/**
 * Tailwind de la app (NativeWind 4, Tailwind 3: el mismo de la web). Los nombres de las clases son
 * los de la web (`bg-primary`, `text-text-secondary`, `rounded-lg`, `p-card`…) y los valores salen
 * del tema nativo (`src/vaho/theme`), que los calcula con los mismos tokens y el mismo buildTokens.
 * No hay colores aquí: solo el mapa nombre → variable.
 */
const rgb = (name) => `rgb(var(${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  // El oscuro lo pone el tema de Vaho (las variables), no `dark:`; con «class» NativeWind no pelea con la web.
  darkMode: "class",
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: rgb("--background"),
        foreground: rgb("--foreground"),
        border: rgb("--border"),
        "border-strong": rgb("--color-border-strong"),
        input: rgb("--input"),
        ring: rgb("--ring"),
        primary: { DEFAULT: rgb("--primary"), foreground: rgb("--primary-foreground"), text: rgb("--primary-text") },
        secondary: { DEFAULT: rgb("--secondary"), foreground: rgb("--secondary-foreground") },
        destructive: { DEFAULT: rgb("--destructive"), foreground: rgb("--destructive-foreground"), text: rgb("--destructive-text") },
        success: { DEFAULT: rgb("--success"), foreground: rgb("--success-foreground"), text: rgb("--success-text") },
        warning: { DEFAULT: rgb("--warning"), foreground: rgb("--warning-foreground"), text: rgb("--warning-text") },
        info: { DEFAULT: rgb("--info"), foreground: rgb("--info-foreground"), text: rgb("--info-text") },
        caution: { text: rgb("--caution-text") },
        muted: { DEFAULT: rgb("--muted"), foreground: rgb("--muted-foreground") },
        accent: { DEFAULT: rgb("--accent"), foreground: rgb("--accent-foreground") },
        popover: { DEFAULT: rgb("--popover"), foreground: rgb("--popover-foreground") },
        card: { DEFAULT: rgb("--card"), foreground: rgb("--card-foreground") },
        nav: rgb("--nav"),
        "nav-foreground": rgb("--nav-foreground"),
        brand: { DEFAULT: rgb("--color-brand"), hover: rgb("--color-brand-hover"), pressed: rgb("--color-brand-pressed") },
        surface: {
          DEFAULT: rgb("--color-surface"),
          nav: rgb("--color-surface-nav"),
          muted: rgb("--color-surface-muted"),
          subtle: rgb("--color-surface-subtle"),
        },
        "tab-track": rgb("--color-tab-track"),
        text: {
          primary: rgb("--color-text-primary"),
          secondary: rgb("--color-text-secondary"),
          muted: rgb("--color-text-muted"),
          inverse: rgb("--color-text-inverse"),
        },
        status: { positive: rgb("--color-positive"), negative: rgb("--color-negative"), warning: rgb("--color-warning"), caution: rgb("--color-yellow"), info: rgb("--color-info") },
        ai: { bg: rgb("--color-ai-bg"), border: rgb("--color-ai-border"), "gradient-start": rgb("--color-ai-gradient-start") },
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
        full: "9999px",
      },
      spacing: {
        inline: "var(--space-inline)",
        stack: "var(--space-stack)",
        card: "var(--space-card)",
        page: "var(--space-page)",
        section: "var(--space-section)",
      },
      fontFamily: {
        body: ["Inter_400Regular"],
        "body-medium": ["Inter_500Medium"],
        "body-semibold": ["Inter_600SemiBold"],
        "body-bold": ["Inter_700Bold"],
      },
    },
  },
  plugins: [],
};
