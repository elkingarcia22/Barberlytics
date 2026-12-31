import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'dist-lib', 'dist-embedded', 'apps', 'public/mockServiceWorker.js', 'playwright-report', 'test-results', '.claude']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    // Funciones de servidor (Vercel) y su lógica: corren en Node, no en el navegador.
    files: ['api/**/*.ts', 'server/**/*.ts'],
    languageOptions: { globals: globals.node },
  },
  {
    // Un componente exporta junto a él sus variantes o su hook (`buttonVariants`, `useSidebar`…): es la
    // convención de shadcn y parte de la API. La regla solo cuida la recarga en caliente al programar.
    files: ['src/components/**/*.{ts,tsx}'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  {
    // Las entradas del registro de documentación exportan un `DocEntry` junto a
    // pequeños componentes de demo; Fast Refresh no aplica ahí.
    files: ['src/docs/registry/**/*.{ts,tsx}', 'src/docs/components/knobValues.ts', 'src/test/**/*.{ts,tsx}'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
])
