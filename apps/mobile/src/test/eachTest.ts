/** Cada prueba empieza sin una salida a medias de la anterior (`goBack` ignora un segundo toque seguido). */
beforeEach(() => {
  jest.requireActual<typeof import("~/vaho/navigation/goBack")>("~/vaho/navigation/goBack").backSettled();
});
