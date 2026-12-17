// El skeleton de arranque, antes de que llegue el JavaScript de la app (y con él la hoja de estilos).
// Dibuja la foto que guardó la carga anterior para esta dirección (`src/app/components/bootSnapshot.ts`):
// el marco y los bloques de la pantalla en su sitio, con estilos en línea. Sin foto (la primera vez
// en esa dirección) dibuja al menos el marco: menú, cabecera y una columna de bloques. React la
// sustituye al montar.
// Va en un archivo y no en línea en index.html: la CSP (`script-src 'self'`) bloquea los scripts en línea.
(function () {
  var OUTSIDE_SHELL = /^\/(login|demo|reservar|kiosco|docs|ayuda|legal|nomina\/comprobante|mi-pago\/certificado)(\/|$)/;
  var root = document.getElementById("root");
  if (!root || OUTSIDE_SHELL.test(location.pathname)) return;

  var W = window.innerWidth;
  var H = window.innerHeight;
  var dark = document.documentElement.classList.contains("dark");
  var BONE = dark ? "rgba(255,255,255,0.075)" : "rgba(0,0,0,0.06)";
  var PANEL = dark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)";
  var LINE = dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";

  /** El marco sin foto: el menú abierto en escritorio, la cabecera y la silueta genérica de una pantalla. */
  function genericRects() {
    var rects = [];
    var side = W >= 1024 ? 240 : 0;
    if (side) {
      rects.push({ x: 0, y: 0, w: side, h: H, r: 0, bg: PANEL });
      rects.push({ x: side - 1, y: 0, w: 1, h: H, r: 0, bg: LINE });
      rects.push({ x: 16, y: 18, w: 36, h: 36, r: 12, bg: BONE, bone: true });
      rects.push({ x: 62, y: 22, w: 96, h: 12, r: 6, bg: BONE, bone: true });
      for (var i = 0; i < 10; i++) rects.push({ x: 20, y: 120 + i * 36, w: 60 + ((i * 37) % 50), h: 12, r: 6, bg: BONE, bone: true });
    }
    rects.push({ x: side, y: 55, w: W - side, h: 1, r: 0, bg: LINE });
    rects.push({ x: W - 150, y: 14, w: 130, h: 28, r: 14, bg: BONE, bone: true });
    var pad = W >= 1024 ? 32 : W >= 640 ? 24 : 16;
    var avail = W - side - pad * 2;
    var cw = Math.min(1140, avail);
    var x = side + pad + (avail - cw) / 2;
    var y = 56 + (W >= 1024 ? 32 : 24);
    rects.push({ x: x, y: y, w: 220, h: 30, r: 8, bg: BONE, bone: true });
    rects.push({ x: x, y: y + 42, w: Math.min(360, cw), h: 14, r: 7, bg: BONE, bone: true });
    var cols = W >= 768 ? 3 : 1;
    var gap = 16;
    var cardW = (cw - gap * (cols - 1)) / cols;
    for (var c = 0; c < cols; c++) rects.push({ x: x + c * (cardW + gap), y: y + 84, w: cardW, h: 120, r: 20, bg: PANEL, border: LINE });
    rects.push({ x: x, y: y + 224, w: cw, h: 420, r: 20, bg: PANEL, border: LINE });
    return rects;
  }

  try {
    var key = "thema-boot-skeleton:" + (location.pathname.replace(/\/+$/, "") || "/");
    var snapshot = JSON.parse(localStorage.getItem(key) || "null");
    var rects = snapshot && Math.abs(snapshot.vw - W) <= 24 ? snapshot.rects : genericRects();
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var frame = document.createElement("div");
    frame.setAttribute("aria-busy", "true");
    frame.setAttribute("aria-label", "Cargando");
    frame.style.cssText = "position:fixed;inset:0;overflow:hidden;pointer-events:none";
    var bones = [];
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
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
