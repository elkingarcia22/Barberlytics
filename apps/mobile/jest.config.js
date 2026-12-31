// Pruebas de la app, solo en local (no hay CI). Cada una corre como iOS y como Android: hay piezas
// con un archivo por sistema y `Platform.OS` cambia lo que hacen.
const path = require("node:path");

const shared = {
  resolver: "react-native-reanimated/jest/resolver.js",
  setupFiles: ["<rootDir>/src/test/setup.tsx"],
  setupFilesAfterEnv: ["<rootDir>/src/test/eachTest.ts"],
  moduleNameMapper: {
    "^@/(.*)$": path.resolve(__dirname, "../../src/$1"),
    "^~/(.*)$": "<rootDir>/src/$1",
    // d3 trae su versión CommonJS, que es la que entiende Jest.
    "^(d3-(?:array|shape|path))$": "<rootDir>/node_modules/$1/dist/$1.js",
    "^internmap$": "<rootDir>/node_modules/internmap/dist/internmap.js",
  },
  // Un paquete pedido desde un archivo de la web se busca en la app, igual que en metro.config.js.
  modulePaths: ["<rootDir>/node_modules"],
  // Lo que trae el preset, más los paquetes que se publican como módulos ES.
  transformIgnorePatterns: [
    "/node_modules/(?!(.pnpm|react-native|@react-native|@react-native-community|expo|@expo|@expo-google-fonts|react-navigation|@react-navigation|@shopify/flash-list|@hugeicons|nativewind|react-native-css-interop|standard-navigation|native-base))",
    "/node_modules/react-native-reanimated/plugin/",
  ],
  testMatch: ["<rootDir>/src/**/*.test.{ts,tsx}"],
};

module.exports = {
  projects: [
    { ...shared, preset: "jest-expo/ios", displayName: "ios" },
    { ...shared, preset: "jest-expo/android", displayName: "android" },
  ],
};
