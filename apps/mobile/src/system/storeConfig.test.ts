import { isClipperReady } from "~/agent/clipperAccess";

import appJson from "../../app.json";
import easJson from "../../eas.json";
import packageJson from "../../package.json";

type Config = (input: { config: typeof appJson.expo }) => typeof appJson.expo;
const buildConfig = require("../../app.config.js") as Config;

const ENV = process.env;
const resolve = (env: Record<string, string>) => {
  process.env = { ...ENV, ...env };
  return buildConfig({ config: appJson.expo });
};
afterEach(() => {
  process.env = ENV;
});

const URLS = { EXPO_PUBLIC_API_URL: "https://api.example.com/api", EXPO_PUBLIC_WEB_URL: "https://dash.example.com" };

test.each(["preview", "production"])("%s no se compila sin servidor, sin la web o sin https", (profile) => {
  const build = { EAS_BUILD: "true", EAS_BUILD_PROFILE: profile };
  expect(() => resolve({ ...build, EXPO_PUBLIC_API_URL: "", EXPO_PUBLIC_WEB_URL: "" })).toThrow("EXPO_PUBLIC_API_URL y EXPO_PUBLIC_WEB_URL");
  expect(() => resolve({ ...build, ...URLS, EXPO_PUBLIC_API_URL: "http://api.example.com" })).toThrow("EXPO_PUBLIC_API_URL");
  expect(resolve({ ...build, ...URLS }).name).toBe("Barberlytics");
});

test("en el computador y en la versión de desarrollo no hace falta nada", () => {
  expect(() => resolve({ EXPO_PUBLIC_API_URL: "" })).not.toThrow();
  expect(() => resolve({ EAS_BUILD: "true", EAS_BUILD_PROFILE: "development", EXPO_PUBLIC_API_URL: "" })).not.toThrow();
});

test("la versión de tienda sube su número sola y se queda en borrador", () => {
  expect(easJson.cli.appVersionSource).toBe("remote");
  expect(easJson.build.production).toMatchObject({ distribution: "store", autoIncrement: true, environment: "production" });
  expect(easJson.submit.production.android).toEqual({ track: "internal", releaseStatus: "draft" });
});

test("el micrófono va con Clipper: si uno se enciende sin el otro, la voz falla o la tienda pregunta para qué es", () => {
  const hasVoice = !packageJson.expo.autolinking.exclude.includes("expo-speech-recognition");
  const asksMicrophone = !appJson.expo.android.blockedPermissions.includes("android.permission.RECORD_AUDIO");
  expect([hasVoice, asksMicrophone]).toEqual([isClipperReady("authenticated"), isClipperReady("authenticated")]);
});

test("el identificador es el mismo en los dos sistemas y no cambia: con otro, la tienda la toma por otra app", () => {
  expect([appJson.expo.ios.bundleIdentifier, appJson.expo.android.package]).toEqual(["com.barberlytics.app", "com.barberlytics.app"]);
});
