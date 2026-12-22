/** Lo del teléfono que en las pruebas no existe. Cada prueba sustituye lo que necesite mirar. */
jest.mock("react-native-worklets", () => ({ ...jest.requireActual("react-native-worklets"), getUIRuntimeHolder: () => ({}), getUISchedulerHolder: () => ({}) }));
require("react-native-reanimated").setUpTests();

require("react-native-gesture-handler/jestSetup");
require("@shopify/flash-list/jestSetup");

jest.mock("@react-native-async-storage/async-storage", () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"));
jest.mock("react-native-keyboard-controller", () => require("react-native-keyboard-controller/jest"));
jest.mock("sonner-native", () => ({
  toast: Object.assign(jest.fn(), { success: jest.fn(), error: jest.fn(), warning: jest.fn(), info: jest.fn(), dismiss: jest.fn() }),
  Toaster: () => null,
}));
jest.mock("expo-haptics", () => ({
  ...jest.requireActual("expo-haptics"),
  performAndroidHapticsAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  impactAsync: jest.fn(() => Promise.resolve()),
  selectionAsync: jest.fn(() => Promise.resolve()),
}));

// La cabecera del sistema no se pinta en las pruebas: aquí salen su título y sus botones.
jest.mock("expo-router", () => {
  const { Text, View } = require("react-native");
  const Screen = ({ options = {} }: { options?: { title?: string; headerLeft?: () => unknown; headerRight?: () => unknown } }) => (
    <View>
      {options.headerLeft?.() as never}
      {options.title ? <Text>{options.title}</Text> : null}
      {options.headerRight?.() as never}
    </View>
  );
  const navigation = { dispatch: jest.fn(), setOptions: jest.fn(), addListener: jest.fn(() => jest.fn()), getParent: jest.fn() };
  return {
    router: { push: jest.fn(), back: jest.fn(), replace: jest.fn() },
    Stack: { Screen },
    useNavigation: () => navigation,
    useLocalSearchParams: jest.fn(() => ({})),
    usePreventRemove: jest.fn(),
  };
});

// La voz y el portapapeles son del teléfono. Aquí no hay micrófono, como en Expo Go.
jest.mock("expo-speech", () => ({
  maxSpeechInputLength: 4000,
  speak: jest.fn(),
  stop: jest.fn(() => Promise.resolve()),
  getAvailableVoicesAsync: jest.fn(() => Promise.resolve([])),
}));
jest.mock("expo-speech-recognition", () => ({
  ExpoSpeechRecognitionModule: {
    isRecognitionAvailable: jest.fn(() => false),
    supportsOnDeviceRecognition: jest.fn(() => false),
    requestPermissionsAsync: jest.fn(() => Promise.resolve({ granted: true })),
    getSupportedLocales: jest.fn(() => Promise.resolve({ locales: [], installedLocales: [] })),
    addListener: jest.fn(() => ({ remove: jest.fn() })),
    start: jest.fn(),
    abort: jest.fn(),
  },
}));
jest.mock("expo-clipboard", () => ({ setStringAsync: jest.fn(() => Promise.resolve(true)) }));
