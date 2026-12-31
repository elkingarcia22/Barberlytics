const { defineConfig } = require("eslint/config");
const expo = require("eslint-config-expo/flat");

/** Las reglas de Expo, que traen las de React y su compilador. Se corre con `npm run lint` y no admite avisos. */
module.exports = defineConfig([
  { ignores: ["dist/*", ".expo/*", ".expo-export-check/*", "ios/*", "android/*", "test-results/*"] },
  expo,
  // Un módulo nativo que puede faltar (Expo Go, la web) se carga con `require` al usarlo: con `import` la app no abre.
  { rules: { "@typescript-eslint/no-require-imports": "off" } },
  // Lo que corre en Node: ahí `process.env` se lee entero, no se incrusta al compilar.
  {
    files: ["scripts/**", "*.config.js"],
    languageOptions: { globals: { Buffer: "readonly", __dirname: "readonly" } },
    rules: { "expo/no-env-var-destructuring": "off" },
  },
]);
