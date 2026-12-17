// El skeleton de arranque, antes de que llegue el JavaScript de la app (y con él la hoja de estilos).
// Dibuja la foto que guardó la carga anterior para esta dirección (`src/app/components/bootSnapshot.ts`):
// el marco y los bloques de la pantalla en su sitio, con estilos en línea. React la sustituye al montar.
// Va en un archivo y no en línea en index.html: la CSP (`script-src 'self'`) bloquea los scripts en línea.
(function () {
  var OUTSIDE_SHELL = /^\/(login|demo|reservar|kiosco|docs|ayuda|legal|nomina\/comprobante|mi-pago\/certificado)(\/|$)/;
  var root = document.getElementById("root");
  if (!root || OUTSIDE_SHELL.test(location.pathname)) return;
  try {
    var key = "thema-boot-skeleton:" + (location.pathname.replace(/\/+$/, "") || "/");
    var snapshot = JSON.parse(localStorage.getItem(key) || "null");
    // Con otro ancho de ventana la foto no encaja: mejor el fondo liso que una forma torcida.
    if (!snapshot || Math.abs(snapshot.vw - window.innerWidth) > 24) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var frame = document.createElement("div");
    frame.setAttribute("aria-busy", "true");
    frame.setAttribute("aria-label", "Cargando");
    frame.style.cssText = "position:fixed;inset:0;overflow:hidden;background:" + snapshot.bg;
    var bones = [];
    for (var i = 0; i < snapshot.rects.length; i++) {
      var r = snapshot.rects[i];
      var el = document.createElement("div");
      el.style.cssText =
        "position:absolute;left:" + r.x + "px;top:" + r.y + "px;width:" + r.w + "px;height:" + r.h +
        "px;border-radius:" + r.r + "px;background:" + r.bg + (r.border ? ";box-shadow:inset 0 0 0 1px " + r.border : "");
      if (r.bone) bones.push(el);
      frame.appendChild(el);
    }
    root.appendChild(frame);
    if (!reduce && frame.animate) {
      for (var j = 0; j < bones.length; j++) {
        bones[j].animate([{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], { duration: 1600, iterations: Infinity, easing: "ease-in-out" });
      }
    }
  } catch (e) {}
})();
