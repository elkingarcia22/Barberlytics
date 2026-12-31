/** Lo del teléfono que en las pruebas no existe. Cada prueba sustituye lo que necesite mirar. */
jest.mock("react-native-worklets", () => ({ ...jest.requireActual("react-native-worklets"), getUIRuntimeHolder: () => ({}), getUISchedulerHolder: () => ({}) }));
require("react-native-reanimated").setUpTests();

require("react-native-gesture-handler/jestSetup");
require("@shopify/flash-list/jestSetup");

// React Native trae en las pruebas la letra al doble; aquí, la normal, salvo que la prueba diga otra (`withFontScale`).
const { Dimensions } = require("react-native");
Dimensions.set({ window: { ...Dimensions.get("window"), fontScale: 1 }, screen: { ...Dimensions.get("screen"), fontScale: 1 } });

jest.mock("@react-native-async-storage/async-storage", () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"));
jest.mock("react-native-keyboard-controller", () => require("react-native-keyboard-controller/jest"));
jest.mock("sonner-native", () => ({
  toast: Object.assign(jest.fn(), { success: jest.fn(), error: jest.fn(), warning: jest.fn(), info: jest.fn(), dismiss: jest.fn() }),
  Toaster: () => null,
}));
// Las pruebas leen los textos en español: el teléfono está en español.
jest.mock("expo-localization", () => ({
  ...jest.requireActual("expo-localization"),
  getLocales: () => [{ languageCode: "es", languageTag: "es-CO", regionCode: "CO" }],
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
  const navigation = { dispatch: jest.fn(), setOptions: jest.fn(), addListener: jest.fn(() => jest.fn()), getParent: jest.fn(), isFocused: jest.fn(() => true) };
  return {
    router: { navigate: jest.fn(), push: jest.fn(), back: jest.fn(), dismissAll: jest.fn(), canGoBack: () => true, replace: jest.fn() },
    Stack: { Screen },
    useNavigation: () => navigation,
    useIsFocused: () => true,
    useRoute: jest.fn(() => ({ name: "index" })),
    usePathname: jest.fn(() => "/"),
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

// Cámara, archivos, red, avisos, cara y huella: cada prueba dice qué contesta el teléfono.
jest.mock("expo-image-picker", () => ({
  UIImagePickerPreferredAssetRepresentationMode: { Compatible: "compatible" },
  requestCameraPermissionsAsync: jest.fn(() => Promise.resolve({ granted: true, canAskAgain: true })),
  launchCameraAsync: jest.fn(() => Promise.resolve({ canceled: true, assets: null })),
  launchImageLibraryAsync: jest.fn(() => Promise.resolve({ canceled: true, assets: null })),
}));
jest.mock("expo-document-picker", () => ({ getDocumentAsync: jest.fn(() => Promise.resolve({ canceled: true, assets: null })) }));
jest.mock("expo-image-manipulator", () => ({ SaveFormat: { JPEG: "jpeg" }, ImageManipulator: { manipulate: jest.fn() } }));
jest.mock("expo-file-system", () => ({
  File: class {
    size = 1000;
    uri: string;
    constructor(...parts: (string | { uri: string })[]) {
      this.uri = parts.map((part) => (typeof part === "string" ? part : part.uri)).join("/");
    }
    copy = jest.fn(() => Promise.resolve());
  },
  Directory: class {
    uri: string;
    constructor(...parts: (string | { uri: string })[]) {
      this.uri = parts.map((part) => (typeof part === "string" ? part : part.uri)).join("/");
    }
    create = jest.fn();
  },
  Paths: { document: { uri: "file:///documentos" } },
}));
jest.mock("expo-sharing", () => ({ isAvailableAsync: jest.fn(() => Promise.resolve(true)), shareAsync: jest.fn(() => Promise.resolve()) }));
jest.mock("@react-native-community/netinfo", () => ({
  __esModule: true,
  default: { addEventListener: jest.fn(() => jest.fn()), fetch: jest.fn(() => Promise.resolve({ isConnected: true, isInternetReachable: true })) },
}));
jest.mock("react-native-view-shot", () => ({ captureScreen: jest.fn(() => Promise.resolve("/tmp/captura.jpg")) }));
jest.mock("expo-screen-capture", () => ({ addScreenshotListener: jest.fn(() => ({ remove: jest.fn() })) }));
jest.mock("expo-local-authentication", () => ({
  AuthenticationType: { FINGERPRINT: 1, FACIAL_RECOGNITION: 2, IRIS: 3 },
  hasHardwareAsync: jest.fn(() => Promise.resolve(true)),
  isEnrolledAsync: jest.fn(() => Promise.resolve(true)),
  supportedAuthenticationTypesAsync: jest.fn(() => Promise.resolve([2])),
  authenticateAsync: jest.fn(() => Promise.resolve({ success: true })),
}));
jest.mock("expo-secure-store", () => ({ getItemAsync: jest.fn(() => Promise.resolve(null)), setItemAsync: jest.fn(() => Promise.resolve()), deleteItemAsync: jest.fn(() => Promise.resolve()) }));
jest.mock("expo-notifications", () => ({
  AndroidImportance: { HIGH: 6, LOW: 4 },
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  getPermissionsAsync: jest.fn(() => Promise.resolve({ granted: false, canAskAgain: true })),
  requestPermissionsAsync: jest.fn(() => Promise.resolve({ granted: true, canAskAgain: true })),
  setNotificationChannelAsync: jest.fn(() => Promise.resolve(null)),
  scheduleNotificationAsync: jest.fn(() => Promise.resolve("aviso")),
  dismissNotificationAsync: jest.fn(() => Promise.resolve()),
  setNotificationHandler: jest.fn(),
  getLastNotificationResponse: jest.fn(() => null),
  clearLastNotificationResponse: jest.fn(),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
}));
jest.mock("expo-quick-actions", () => ({ initial: undefined, setItems: jest.fn(() => Promise.resolve()), addListener: jest.fn(() => ({ remove: jest.fn() })) }));
// La paleta de Material la calcula Android: aquí, vacía. Va por ruta porque el paquete no la exporta.
jest.mock("../../node_modules/@expo/ui/build/jetpack-compose/ExpoUIModule", () => ({ ExpoUIModule: { getMaterialColors: () => ({}) } }));
