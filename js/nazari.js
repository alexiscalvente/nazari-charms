/* Nazarí Charms · web pública. Sin dependencias. Cada módulo va aislado: si uno falla, el resto sigue. */
(function () {
  "use strict";
  window.__ncListo = true;
  var D = document, H = D.documentElement;
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SVGNS = "http://www.w3.org/2000/svg";
  function $(id) { return D.getElementById(id); }
  function $$(s, c) { return [].slice.call((c || D).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function fmt(v, dec) { var s = Math.abs(v).toFixed(dec || 0).split("."); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, "."); return (v < 0 ? "−" : "") + s.join(","); }
  function euros(v) { return fmt(v, 0) + " €"; }
  function modulo(nombre, fn) { try { fn(); } catch (e) { if (window.console) console.error("[Nazarí] " + nombre, e); } }
  function vibrar(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }
  function numero(el, hasta, dur, pinta) {
    var desde = el.__v == null ? hasta : el.__v; el.__v = hasta;
    if (RM || desde === hasta || !dur) { el.textContent = pinta(hasta); return; }
    var t0 = performance.now(), id = (el.__id = (el.__id || 0) + 1);
    (function paso(t) { if (el.__id !== id) return; var k = clamp((t - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 4); el.textContent = pinta(desde + (hasta - desde) * e); if (k < 1) requestAnimationFrame(paso); })(t0);
  }

  /* ---------- Avisos breves ---------- */
  var avisoT;
  function aviso(txt, ms) { var a = $("aviso-flot"); if (!a) return; a.textContent = txt; a.classList.add("ver"); clearTimeout(avisoT); avisoT = setTimeout(function () { a.classList.remove("ver"); }, ms || 2600); }

  /* ---------- Catálogo ---------- */
  var GRANADA = [
    { id: "granada", nombre: "La Granada", desc: "El fruto que da nombre a la ciudad.", ed: 1 },
    { id: "arco", nombre: "Arco nazarí", desc: "El arco de herradura de la Alhambra.", ed: 1 },
    { id: "sierra", nombre: "Sierra Nevada", desc: "Las cumbres nevadas sobre la Vega.", ed: 1 },
    { id: "estrella", nombre: "Estrella nazarí", desc: "La estrella de ocho puntas de los alicatados.", ed: 1 },
    { id: "leones", nombre: "Fuente de los Leones", desc: "El patio más famoso de la Alhambra.", ed: 2 },
    { id: "albaicin", nombre: "Albaicín", desc: "Casas blancas y tejados del barrio.", ed: 2 },
    { id: "vela", nombre: "Torre de la Vela", desc: "La torre y su campana.", ed: 2 },
    { id: "alicatado", nombre: "Alicatado", desc: "Un azulejo del palacio en miniatura.", ed: 2 }
  ];
  var SENCILLOS = [{ id: "corazon", nombre: "Corazón" }, { id: "luna", nombre: "Luna" }, { id: "estrellita", nombre: "Estrella" }, { id: "trebol", nombre: "Trébol" }, { id: "inicial", nombre: "Inicial" }];
  var PREMIUM = [{ id: "sol", nombre: "Sol con piedra" }, { id: "llave", nombre: "Llave" }, { id: "medalla", nombre: "Medalla corazón" }];
  var PRECIO = { granada: 8, arco: 8, sierra: 8, estrella: 8, leones: 8, albaicin: 8, vela: 8, alicatado: 8, corazon: 5, luna: 5, estrellita: 5, trebol: 5, inicial: 5, sol: 12, llave: 12, medalla: 12 };
  var NOMBRE = {}, ES_GRANADA = {};
  GRANADA.concat(SENCILLOS, PREMIUM).forEach(function (c) { NOMBRE[c.id] = c.nombre; });
  GRANADA.forEach(function (c) { ES_GRANADA[c.id] = true; });
  var DISPONIBLES = GRANADA.filter(function (c) { return c.ed === 1; }).concat(SENCILLOS, PREMIUM).map(function (c) { return c.id; });
  function foto(id, metal) { return "img/" + id + (ES_GRANADA[id] ? "" : "-" + metal) + ".webp"; }
  function letraLimpia(l) { return String(l || "A").toUpperCase().replace(/[^A-ZÑÁÉÍÓÚÜ]/g, "").slice(0, 1) || "A"; }
  function nombreDe(id, letra) { return id === "inicial" ? "Inicial " + letraLimpia(letra) : NOMBRE[id]; }
  function charmSVG(id, metal, letra) {
    var s = '<image href="' + foto(id, metal) + '" width="60" height="60"/>';
    if (id === "inicial") s += '<text x="30" y="36.3" text-anchor="middle" dominant-baseline="central" font-family="Georgia, serif" font-size="16" fill="#352721" opacity=".82">' + letraLimpia(letra) + "</text>";
    return s;
  }

  /* ---------- Sonido: cuerda pulsada, una nota de la escala por cada charm (el mismo de la presentación) ---------- */
  var AC = null, sonidoOn = true, bus = null, notas = {};
  try { sonidoOn = localStorage.getItem("nc-sonido") !== "0"; } catch (e) {}
  function audio() { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; if (!AC) AC = new C(); if (AC.state === "suspended") AC.resume(); return AC; }
  function cuerda(freq) {
    var key = Math.round(freq * 10); if (notas[key]) return notas[key];
    var sr = AC.sampleRate, len = Math.floor(sr * 2.2), buf = AC.createBuffer(1, len, sr), d = buf.getChannelData(0), n = Math.max(2, Math.round(sr / freq)), ring = new Float32Array(n), prev = 0, i;
    for (i = 0; i < n; i++) { var r = Math.random() * 2 - 1; prev = prev * 0.6 + r * 0.4; ring[i] = prev; }
    var decay = 0.9972 - Math.min(0.0022, freq / 300000), idx = 0;
    for (i = 0; i < len; i++) { var a = ring[idx], b = ring[(idx + 1) % n]; d[i] = a; ring[idx] = (a + b) * 0.5 * decay; idx = (idx + 1) % n; }
    for (i = 0; i < 3000; i++) d[len - 1 - i] *= i / 3000;
    return (notas[key] = buf);
  }
  function pulsa(freq, cuando, vol, forzar) {
    if (!sonidoOn || !AC || (!forzar && AC.state !== "running")) return;
    if (!bus) { bus = AC.createGain(); bus.gain.value = 0.42; bus.connect(AC.destination); var dl = AC.createDelay(1); dl.delayTime.value = 0.28; var fb = AC.createGain(); fb.gain.value = 0.28; var wet = AC.createGain(); wet.gain.value = 0.35; bus.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(AC.destination); }
    var s = AC.createBufferSource(); s.buffer = cuerda(freq); var g = AC.createGain(); g.gain.value = vol; s.connect(g); g.connect(bus); s.start(AC.currentTime + (cuando || 0));
  }
  var ESCALA = [440, 493.88, 523.25, 587.33, 659.25, 698.46, 880];
  function nota(i, gesto) { if (!sonidoOn) return; if (gesto) audio(); pulsa(ESCALA[((i % 7) + 7) % 7], 0, 0.42, gesto); pulsa(220, 0.02, 0.2, gesto); }
  function acorde() { [220, 329.63, 440, 523.25, 659.25, 880].forEach(function (f, k) { pulsa(f, k * 0.09, 0.4); }); }

  /* ---------- Pulsera viva: cada charm es un péndulo que responde al scroll, al dedo y a la inclinación del móvil ---------- */
  var APOYOS = {
    oro: [80.5, 80.5, 80.5, 80.8, 83.3, 88.1, 103.0, 110.5, 121.3, 129.5, 136.1, 142.3, 150.3, 156.4, 163.4, 167.8, 173.1, 178.4, 182.3, 187.5, 190.2, 194.0, 197.4, 199.2, 203.1, 204.6, 206.5, 208.1, 209.0, 210.4, 211.2, 211.7, 211.7, 211.6, 210.4, 209.6, 208.5, 206.7, 205.3, 201.8, 200.5, 197.1, 194.9, 189.9, 187.4, 182.0, 178.7, 172.8, 168.4, 160.9, 156.5, 147.6, 141.9, 133.6, 125.9, 115.3, 106.3, 94.9, 82.6, 74.9, 72.8, 70.2, 70.0, 70.0, 70.0],
    plata: [80.4, 80.4, 80.4, 80.6, 82.3, 88.1, 102.6, 110.2, 121.1, 130.0, 135.7, 142.0, 150.2, 156.2, 162.8, 167.5, 172.8, 177.7, 181.6, 187.0, 189.7, 193.4, 196.9, 199.0, 202.6, 203.9, 206.1, 207.7, 208.6, 210.0, 210.8, 211.0, 211.1, 211.1, 210.1, 208.9, 207.8, 206.2, 204.8, 201.7, 199.9, 196.5, 194.5, 189.5, 187.0, 181.5, 177.9, 171.8, 167.8, 160.0, 155.9, 147.8, 141.5, 134.2, 125.6, 115.2, 106.5, 95.1, 82.2, 75.0, 72.5, 70.3, 70.2, 70.2, 70.2]
  };
  function alturaCadena(metal, x) { var a = APOYOS[metal], i = clamp(Math.floor(x / 10), 0, a.length - 2); return a[i] + (a[i + 1] - a[i]) * (x / 10 - i); }
  var pulseras = [], corriendo = false, tPrev = 0, grav = 0, gravObj = 0, ultimoY = window.pageYOffset;
  var K = 52, C = 1.35;
  function Pulsera(svg, o) {
    var yo = this; this.svg = svg; this.o = o || {}; this.metal = ""; this.charms = []; this.letra = "A"; this.nodos = []; this.visible = !("IntersectionObserver" in window);
    svg.innerHTML = '<image class="pl-base" width="640" height="340"/><g class="pl-extra"></g><g class="pl-charms"></g>';
    this.base = svg.querySelector(".pl-base"); this.extra = svg.querySelector(".pl-extra"); this.capa = svg.querySelector(".pl-charms");
    pulseras.push(this);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { yo.visible = es[0].isIntersecting; if (yo.visible) arrancar(); }, { rootMargin: "120px" }).observe(svg);
    svg.addEventListener("pointermove", function (e) {
      var r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, k = vb.width / r.width, x = vb.x + (e.clientX - r.left) * k, y = vb.y + (e.clientY - r.top) * k, dx = yo.px == null ? 0 : x - yo.px; yo.px = x;
      yo.nodos.forEach(function (n) { if (Math.abs(x - n.x) < 34 * n.escala && y > n.y - 6 && y < n.y + 70 * n.escala) n.om -= clamp(dx, -14, 14) * 0.45; });
      arrancar();
    });
    svg.addEventListener("pointerleave", function () { yo.px = null; });
  }
  Pulsera.prototype.posiciones = function (n) { if (this.o.fijas) return this.o.fijas.slice(0, n); var paso = n > 4 ? 65 : 82, xs = [], i; for (i = 0; i < n; i++) xs.push(320 + (i - (n - 1) / 2) * paso); return xs; };
  Pulsera.prototype.escala = function (n) { return this.o.esc || (n > 5 ? 1.12 : 1.28); };
  Pulsera.prototype.pintar = function (metal, charms, letra, nuevo) {
    var yo = this, antes = this.nodos, xs = this.posiciones(charms.length), esc = this.escala(charms.length);
    if (metal !== this.metal) this.base.setAttribute("href", "img/base-" + metal + ".webp");
    this.metal = metal; this.charms = charms.slice(); this.letra = letra || "A"; this.nodos = [];
    while (this.capa.firstChild) this.capa.removeChild(this.capa.firstChild);
    charms.forEach(function (id, i) {
      var x = xs[i], y = alturaCadena(metal, x), g = D.createElementNS(SVGNS, "g"), dentro = D.createElementNS(SVGNS, "g");
      g.setAttribute("class", "charm-colgado"); g.setAttribute("data-i", i);
      g.setAttribute("transform", "translate(" + (x - 30 * esc).toFixed(1) + " " + (y - 10 * esc).toFixed(1) + ") scale(" + esc + ")");
      if (yo.o.interactivo) { g.setAttribute("role", "button"); g.setAttribute("tabindex", "0"); g.setAttribute("aria-label", "Quitar " + nombreDe(id, letra)); }
      dentro.innerHTML = '<rect class="aro-foco" x="2" y="2" width="56" height="58" rx="10" fill="transparent" stroke="transparent" stroke-width="1"/>' + charmSVG(id, metal, letra);
      g.appendChild(dentro); yo.capa.appendChild(g);
      var prev = antes[i] && antes[i].id === id && nuevo !== i ? antes[i] : null;
      yo.nodos.push({ id: id, dentro: dentro, x: x, y: y, escala: esc, th: prev ? prev.th : 0, om: prev ? prev.om : (Math.random() - 0.5) * 1.6, fase: i * 1.7 + Math.random() * 3, caida: nuevo === i && !RM ? 0 : 1, signo: i % 2 ? 1 : -1 });
    });
    arrancar();
  };
  Pulsera.prototype.empuja = function (f) { this.nodos.forEach(function (n) { n.om += f * n.signo * (0.6 + Math.random() * 0.8); }); arrancar(); };
  function arrancar() { if (RM || corriendo) return; corriendo = true; tPrev = performance.now(); requestAnimationFrame(tic); }
  function tic(t) {
    var dt = Math.min(0.034, (t - tPrev) / 1000); tPrev = t;
    grav += (gravObj - grav) * Math.min(1, dt * 9);
    var sy = window.pageYOffset, dv = clamp(sy - ultimoY, -70, 70); ultimoY = sy;
    var alguno = false, s = t / 1000, i, j, p, n;
    for (i = 0; i < pulseras.length; i++) {
      p = pulseras[i]; if (!p.visible) continue; alguno = alguno || p.nodos.length > 0;
      for (j = 0; j < p.nodos.length; j++) {
        n = p.nodos[j];
        if (n.caida < 1) { n.caida = Math.min(1, n.caida + dt / 0.36); if (n.caida >= 1) n.om += n.signo * 3.4; }
        var viento = 1.9 * Math.sin(s * 1.15 + n.fase) + 0.8 * Math.sin(s * 2.3 + n.fase * 2.1);
        n.om += (-K * Math.sin(n.th - grav) - C * n.om + viento) * dt + dv * 0.011 * n.signo;
        n.th = clamp(n.th + n.om * dt, -1.2, 1.2);
        var c = 1 - n.caida;
        n.dentro.setAttribute("transform", (c > 0 ? "translate(0 " + (-52 * c * c).toFixed(1) + ") " : "") + "rotate(" + (n.th * 57.2958).toFixed(2) + " 30 10)");
        if (c > 0) n.dentro.setAttribute("opacity", Math.min(1, n.caida * 2).toFixed(2)); else if (n.dentro.hasAttribute("opacity")) n.dentro.removeAttribute("opacity");
      }
    }
    if (alguno) requestAnimationFrame(tic); else corriendo = false;
  }

  /* ---------- Inclinación del móvil: los charms cuelgan hacia donde tira la gravedad y la foto de portada se mueve ---------- */
  var arco = null, movActivo = false, movVisto = false;
  function inclina(e) {
    if (e.gamma == null) return;
    var apaisado = Math.abs(window.orientation || 0) === 90, g = apaisado ? e.beta : e.gamma, b = apaisado ? e.gamma : e.beta;
    gravObj = -clamp(g, -50, 50) * Math.PI / 180 * 0.9;
    if (arco) { var rx = clamp((b - 40) * 0.18, -7, 7), ry = clamp(g * 0.22, -9, 9); arco.style.setProperty("--ry", ry.toFixed(2) + "deg"); arco.style.setProperty("--rx", (-rx).toFixed(2) + "deg"); arco.style.setProperty("--px", (-ry * 1.3).toFixed(1) + "px"); arco.style.setProperty("--py", (rx * 1.3).toFixed(1) + "px"); arco.style.setProperty("--bx", (50 + ry * 4.5).toFixed(0) + "%"); arco.style.setProperty("--by", (22 + rx * 3).toFixed(0) + "%"); }
    if (!movVisto && Math.abs(g) > 0.5) { movVisto = true; var bm = $("movimiento"); if (bm) bm.classList.remove("ver"); }
    arrancar();
  }
  function activarMov() { if (movActivo) return; movActivo = true; window.addEventListener("deviceorientation", inclina); }
  modulo("movimiento", function () {
    if (RM || !window.DeviceOrientationEvent) return;
    var btn = $("movimiento"), tactil = window.matchMedia("(pointer:coarse)").matches;
    if (!tactil) return;
    activarMov(); /* en Android llega sin pedir nada; en iPhone hace falta un toque y permiso */
    if (!btn || typeof DeviceOrientationEvent.requestPermission !== "function") return;
    setTimeout(function () { if (!movVisto) btn.classList.add("ver"); }, 1500);
    btn.addEventListener("click", function () {
      DeviceOrientationEvent.requestPermission().then(function (r) {
        if (r === "granted") { movActivo = false; window.removeEventListener("deviceorientation", inclina); activarMov(); btn.classList.remove("ver"); aviso("Listo. Inclina el móvil y mira los charms."); }
        else aviso("Sin permiso de movimiento. Puedes moverlos con el dedo.");
      }).catch(function () { aviso("No se ha podido activar el movimiento."); });
    });
  });

  /* ---------- Portada: polvo de oro, luz que sigue al puntero ---------- */
  modulo("portada", function () {
    arco = $("arco");
    var hero = $("inicio"), cv = $("polvo");
    if (arco && window.matchMedia("(hover:hover)").matches && !RM) {
      hero.addEventListener("pointermove", function (e) {
        var r = arco.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width, -0.6, 1.6), y = clamp((e.clientY - r.top) / r.height, -0.6, 1.6);
        arco.style.setProperty("--ry", ((x - 0.5) * 9).toFixed(2) + "deg"); arco.style.setProperty("--rx", ((0.5 - y) * 7).toFixed(2) + "deg");
        arco.style.setProperty("--px", ((0.5 - x) * 14).toFixed(1) + "px"); arco.style.setProperty("--py", ((0.5 - y) * 10).toFixed(1) + "px");
        arco.style.setProperty("--bx", (x * 100).toFixed(0) + "%"); arco.style.setProperty("--by", (y * 100).toFixed(0) + "%");
      });
      hero.addEventListener("pointerleave", function () { ["--ry", "--rx", "--px", "--py"].forEach(function (p) { arco.style.removeProperty(p); }); });
    }
    if (!cv || RM || !cv.getContext) return;
    var x = cv.getContext("2d"), W = 0, Hh = 0, dpr = Math.min(2, window.devicePixelRatio || 1), ps = [], vivo = false, t0 = 0;
    function medir() { var r = hero.getBoundingClientRect(); W = r.width; Hh = r.height; cv.width = W * dpr; cv.height = Hh * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); var n = W < 700 ? 30 : 60; ps = []; for (var i = 0; i < n; i++) ps.push(nueva(true)); }
    function nueva(inicio) { return { x: Math.random() * W, y: inicio ? Math.random() * Hh : Hh + 10, r: 0.5 + Math.random() * 1.9, vy: 6 + Math.random() * 18, f: Math.random() * 6.28, a: 0.25 + Math.random() * 0.6 }; }
    var chispa = D.createElement("canvas"); chispa.width = chispa.height = 32;
    (function () { var c = chispa.getContext("2d"), g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "rgba(255,244,214,1)"); g.addColorStop(0.25, "rgba(243,223,169,.55)"); g.addColorStop(1, "rgba(243,223,169,0)"); c.fillStyle = g; c.fillRect(0, 0, 32, 32); })();
    function pinta(t) {
      if (!vivo) return; var dt = Math.min(0.05, (t - t0) / 1000); t0 = t; x.clearRect(0, 0, W, Hh); x.globalCompositeOperation = "lighter";
      for (var i = 0; i < ps.length; i++) { var p = ps[i]; p.y -= p.vy * dt; p.x += Math.sin(t / 1400 + p.f) * 8 * dt; if (p.y < -10) ps[i] = p = nueva(false);
        x.globalAlpha = p.a * (0.5 + 0.5 * Math.sin(t / 520 + p.f * 3)); var d = p.r * 5; x.drawImage(chispa, p.x - d / 2, p.y - d / 2, d, d); }
      requestAnimationFrame(pinta);
    }
    medir(); var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(medir, 200); });
    new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !vivo) { vivo = true; t0 = performance.now(); requestAnimationFrame(pinta); } else if (!v) vivo = false; }).observe(hero);
  });

  /* ---------- Cinta ---------- */
  modulo("cinta", function () { var c = $("cinta"); c.innerHTML += c.innerHTML; });

  /* ---------- Escena: la pulsera se monta mientras bajas ---------- */
  var escenaTic = function () {};
  modulo("escena", function () {
    var cerca = window.innerWidth < 700, sec = $("como"), P = new Pulsera($("escena-svg"), cerca ? { fijas: [262, 378], esc: 1.55 } : { fijas: [268, 372] }), textos = $$(".paso-t", $("pasos-txt")), puntos = $$("#puntos i"), precio = $("escena-precio"), reloj = $("reloj"), min = $("reloj-min");
    if (cerca) $("escena-svg").setAttribute("viewBox", "92 62 456 250");
    var fx = P.o.fijas, CH = ["granada", "corazon"], marcas = [[cerca ? 320 : 596, cerca ? alturaCadena("plata", 320) + 1 : 74], [fx[0], alturaCadena("plata", fx[0])], [fx[1], alturaCadena("plata", fx[1])]];
    P.extra.innerHTML = marcas.map(function (m) { return '<g transform="translate(' + m[0] + " " + (m[1] - 2) + ')"><g class="check"><circle r="10" fill="#2F6B45" stroke="#F3DFA9" stroke-width="1.4"/><path d="M-4.5 .5l3 3 5.5-7" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g></g>'; }).join("");
    var checks = $$(".check", P.extra), estatica = H.classList.contains("sin-escena"), pasoAct = -1;
    P.pintar("plata", estatica ? CH : [], "A");
    if (estatica) { precio.textContent = "28 €"; checks.forEach(function (c) { c.classList.add("ver"); }); return; }
    precio.__v = 15;
    escenaTic = function () {
      var r = sec.getBoundingClientRect(), total = r.height - window.innerHeight; if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
      var p = clamp(-r.top / total, 0, 1), paso = Math.min(4, Math.floor(p * 5));
      puntos.forEach(function (el, i) { el.style.setProperty("--p", clamp(p * 5 - i, 0, 1).toFixed(3)); });
      if (paso !== pasoAct) { pasoAct = paso; textos.forEach(function (el, i) { el.classList.toggle("act", i === paso); }); }
      var n = p < 0.2 ? 0 : p < 0.3 ? 1 : 2;
      if (n !== P.charms.length) { var sube = n > P.charms.length; P.pintar("plata", CH.slice(0, n), "A", sube ? n - 1 : undefined); if (sube) nota(n - 1); numero(precio, [15, 23, 28][n], 500, function (v) { return Math.round(v) + " €"; }); }
      var enMostrador = p >= 0.4 && p < 0.8; reloj.classList.toggle("ver", enMostrador);
      var k = clamp((p - 0.4) / 0.17, 0, 1); reloj.style.setProperty("--r", k.toFixed(3)); min.textContent = Math.round(k * 10) + " min";
      checks.forEach(function (c, i) { c.classList.toggle("ver", p > 0.62 + i * 0.045); });
    };
    escenaTic();
  });

  /* ---------- Origen: Roma → Granada sobre el mapa real ---------- */
  modulo("origen", function () {
    var M = window.NC_MAPAS, fig = $("mapa-med"); if (!M || !fig) return;
    var m = M.med, r = m.roma, g = m.granada, cx = (r[0] + g[0]) / 2, cy = Math.min(r[1], g[1]) - 58;
    function ciudad(p, n, cls, dx, dy, ancla) { return '<g class="ciudad ' + cls + '"><circle class="onda" cx="' + p[0] + '" cy="' + p[1] + '" r="2.4"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.2"/><text x="' + (p[0] + dx) + '" y="' + (p[1] + dy) + '" text-anchor="' + ancla + '">' + n + "</text></g>"; }
    fig.innerHTML = '<svg viewBox="' + m.vb.join(" ") + '" role="img" aria-label="Roma y Granada unidas por una línea sobre el Mediterráneo"><path class="puntitos" d="' + m.dots + '"/><path class="costa" d="' + m.coast + '"/><path class="ruta" pathLength="1" d="M' + r[0] + " " + r[1] + "Q" + cx + " " + cy + " " + g[0] + " " + g[1] + '"/>' + ciudad(r, "Roma", "roma", 6, -5, "start") + ciudad(g, "Granada", "grx", 0, 13, "middle") + "</svg>";
  });

  /* ---------- Colección: tarjetas que se inclinan ---------- */
  var anadirCharm = function () { return false; };
  modulo("coleccion", function () {
    var grid = $("col-granada");
    grid.innerHTML = GRANADA.map(function (c, i) {
      return '<article class="charm-card" style="--i:' + i + '"><span class="etiqueta' + (c.ed === 2 ? " prox" : "") + '">' + (c.ed === 1 ? "Primera edición" : "Próxima edición") + '</span><div class="fig"><img src="img/' + c.id + '.webp" alt="Charm ' + c.nombre + '" loading="lazy" width="220" height="220"></div><h3>' + c.nombre + "</h3><p>" + c.desc + '</p><span class="precio">8 €</span>' + (c.ed === 1 ? '<button type="button" class="mas" data-mas="' + c.id + '">Añadir a mi pulsera</button>' : '<button type="button" class="mas" disabled>Llega en la próxima edición</button>') + "</article>";
    }).join("");
    var cartas = $$(".charm-card", grid);
    grid.addEventListener("click", function (e) { var b = e.target.closest("[data-mas]"); if (!b) return; var id = b.getAttribute("data-mas"); if (anadirCharm(id, b.parentNode.querySelector(".fig img"), true)) aviso(NOMBRE[id] + ", en tu pulsera. Baja al diseñador para verla."); });
    if (window.matchMedia("(hover:hover)").matches && !RM) {
      cartas.forEach(function (c) {
        c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; c.style.setProperty("--ry", ((x - 0.5) * 16).toFixed(2) + "deg"); c.style.setProperty("--rx", ((0.5 - y) * 12).toFixed(2) + "deg"); c.style.setProperty("--mx", (x * 100).toFixed(0) + "%"); c.style.setProperty("--my", (y * 100).toFixed(0) + "%"); });
        c.addEventListener("pointerleave", function () { ["--ry", "--rx", "--mx", "--my"].forEach(function (p) { c.style.removeProperty(p); }); });
      });
    }
    var barra = $("col-barra"), num = $("col-num"), pend = false;
    function carrusel() {
      pend = false; if (grid.scrollWidth <= grid.clientWidth + 4) return;
      var r = grid.getBoundingClientRect(), centro = r.left + r.width / 2, mejor = 0, dmin = 1e9;
      cartas.forEach(function (c, i) { var cr = c.getBoundingClientRect(), d = (cr.left + cr.width / 2 - centro) / r.width, a = Math.abs(d); if (a < dmin) { dmin = a; mejor = i; }
        if (!RM) { c.style.setProperty("--ry", clamp(-d * 26, -22, 22).toFixed(1) + "deg"); c.style.setProperty("--s", (1 - Math.min(0.1, a * 0.14)).toFixed(3)); c.style.setProperty("--mx", (50 - d * 90).toFixed(0) + "%"); } });
      if (barra) barra.style.setProperty("--p", ((mejor + 1) / cartas.length).toFixed(3)); if (num) num.textContent = (mejor + 1) + " / " + cartas.length;
    }
    grid.addEventListener("scroll", function () { if (!pend) { pend = true; requestAnimationFrame(carrusel); } }, { passive: true });
    window.addEventListener("resize", function () { cartas.forEach(function (c) { ["--ry", "--s", "--mx"].forEach(function (p) { c.style.removeProperty(p); }); }); carrusel(); });
    carrusel();
  });

  /* ---------- Lluvia de charms (celebración) ---------- */
  function lluvia() {
    if (RM) return; var capa = D.createElement("div"); capa.className = "lluvia"; D.body.appendChild(capa);
    var W = window.innerWidth, Hh = window.innerHeight, n = W < 700 ? 20 : 34, fin = 0;
    for (var i = 0; i < n; i++) {
      var id = DISPONIBLES[Math.floor(Math.random() * DISPONIBLES.length)], im = D.createElement("img"); im.src = foto(id, Math.random() < 0.6 ? "oro" : "plata"); im.alt = "";
      var x = Math.random() * (W - 54), s = 0.6 + Math.random() * 0.8, dur = 1500 + Math.random() * 1500, del = Math.random() * 700, giro = (Math.random() - 0.5) * 720;
      im.style.left = x + "px"; capa.appendChild(im); fin = Math.max(fin, dur + del);
      im.animate([{ transform: "translateY(0) rotate(0deg) scale(" + s + ")", opacity: 1 }, { transform: "translateY(" + (Hh + 160) + "px) rotate(" + giro + "deg) scale(" + s + ")", opacity: 1 }], { duration: dur, delay: del, easing: "cubic-bezier(.3,0,.8,.6)", fill: "both" });
    }
    setTimeout(function () { if (capa.parentNode) capa.parentNode.removeChild(capa); }, fin + 200);
  }

  /* ---------- Diseñador ---------- */
  var cargarPre = function () {};
  modulo("disenador", function () {
    var MAX = 7, URL_WEB = "https://alexiscalvente.github.io/nazari-charms/";
    var PRE = {
      esencial: { metal: "plata", charms: ["granada", "corazon"], letra: "A", regalo: false },
      erasmus: { metal: "plata", charms: ["inicial", "corazon", "sierra"], letra: "A", regalo: false },
      alhambra: { metal: "oro", charms: ["estrella", "arco", "granada"], letra: "A", regalo: false }
    };
    var estado = { metal: "plata", charms: ["corazon", "granada", "luna"], letra: "A", regalo: false };
    function valida(e) {
      if (!e || !Array.isArray(e.charms)) return null;
      return { metal: e.metal === "oro" ? "oro" : "plata", charms: e.charms.filter(function (id) { return DISPONIBLES.indexOf(id) >= 0; }).slice(0, MAX), letra: letraLimpia(e.letra), regalo: !!e.regalo };
    }
    function aTexto(e) { return (e.metal === "oro" ? "o" : "p") + "~" + e.charms.join(".") + "~" + e.letra + "~" + (e.regalo ? 1 : 0); }
    function deTexto(t) { var p = decodeURIComponent(t).split("~"); if (p.length < 2) return null; return valida({ metal: p[0] === "o" ? "oro" : "plata", charms: p[1] ? p[1].split(".") : [], letra: p[2], regalo: p[3] === "1" }); }
    var deEnlace = null;
    try { var mh = /^#mi=(.+)$/.exec(location.hash); if (mh) deEnlace = deTexto(mh[1]); if (!deEnlace) { var g = valida(JSON.parse(localStorage.getItem("nc-diseno") || "null")); if (g) estado = g; } else estado = deEnlace; } catch (e) {}

    var svg = $("disenador-svg"), dis = new Pulsera(svg, { interactivo: true });
    if (window.innerWidth < 700) svg.setAttribute("viewBox", "64 78 512 226");
    var panel = D.querySelector(".panel"), elTotal = $("total"), elVivo = $("total-vivo");
    function total() { var t = estado.metal === "oro" ? 19 : 15; estado.charms.forEach(function (id) { t += PRECIO[id]; }); return t + (estado.regalo ? 2 : 0); }
    function codigo() { var txt = estado.metal + "|" + estado.charms.join(",") + "|" + estado.letra + "|" + estado.regalo, h = 0; for (var i = 0; i < txt.length; i++) h = (h * 31 + txt.charCodeAt(i)) >>> 0; return "NC-" + ("00000" + h.toString(36).toUpperCase()).slice(-5); }
    function boton(c, precio) { return '<button type="button" class="ch-btn" data-add="' + c.id + '" aria-label="Añadir ' + c.nombre + ", " + precio + ' euros"><span class="im"><img alt="" width="54" height="54" data-ch="' + c.id + '">' + (c.id === "inicial" ? "<i></i>" : "") + "</span><span>" + c.nombre + "</span><em>" + precio + " €</em></button>"; }
    $("pal-granada").innerHTML = GRANADA.filter(function (c) { return c.ed === 1; }).map(function (c) { return boton(c, 8); }).join("");
    $("pal-sencillos").innerHTML = SENCILLOS.map(function (c) { return boton(c, 5); }).join("");
    $("pal-premium").innerHTML = PREMIUM.map(function (c) { return boton(c, 12); }).join("");
    var botones = $$("[data-add]", panel), fotos = $$("img[data-ch]", panel), letraPal = panel.querySelector(".im i");

    function pintar(nuevo, sinGuardar) {
      dis.pintar(estado.metal, estado.charms, estado.letra, nuevo);
      var base = estado.metal === "oro" ? 19 : 15;
      var html = "<li><span>" + (estado.metal === "oro" ? "Pulsera premium, baño de oro" : "Pulsera base de acero") + '</span><span class="num">' + base + " €</span></li>";
      estado.charms.forEach(function (id, i) { var nom = nombreDe(id, estado.letra); html += "<li><span>" + nom + ' <button type="button" data-quitar="' + i + '" aria-label="Quitar ' + nom + '">quitar</button></span><span class="num">' + PRECIO[id] + " €</span></li>"; });
      if (estado.regalo) html += '<li><span>Caja de regalo</span><span class="num">2 €</span></li>';
      $("lineas").innerHTML = html;
      var t = total(); numero(elTotal, t, 450, function (v) { return Math.round(v) + " €"; }); numero(elVivo, t, 450, function (v) { return Math.round(v) + " €"; });
      $("contador").textContent = estado.charms.length + " / " + MAX + " charms"; $("vacio").hidden = estado.charms.length > 0;
      $("base-plata").setAttribute("aria-pressed", String(estado.metal === "plata")); $("base-oro").setAttribute("aria-pressed", String(estado.metal === "oro"));
      $("regalo").checked = !!estado.regalo; if ($("letra-input").value.toUpperCase() !== estado.letra) $("letra-input").value = estado.letra;
      fotos.forEach(function (im) { var s = foto(im.getAttribute("data-ch"), estado.metal); if (im.getAttribute("src") !== s) im.setAttribute("src", s); });
      if (letraPal) letraPal.textContent = estado.letra;
      var lleno = estado.charms.length >= MAX; botones.forEach(function (b) { b.disabled = lleno; });
      $("guardado").textContent = "";
      if (!sinGuardar) { try { localStorage.setItem("nc-diseno", JSON.stringify(estado)); } catch (e) {} }
    }
    function destino(i, n) { var xs = dis.posiciones(n), esc = dis.escala(n), x = xs[i], y = alturaCadena(estado.metal, x) + 22 * esc, r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; return { x: r.left + (x - vb.x) / vb.width * r.width, y: r.top + (y - vb.y) / vb.height * r.height, lado: 60 * esc * r.width / vb.width, visible: r.bottom > 0 && r.top < window.innerHeight }; }
    function volar(desde, id, i, alLlegar) {
      var a = desde.getBoundingClientRect(), d = destino(i, estado.charms.length);
      if (RM || !d.visible || !desde.animate) { alLlegar(); return; }
      var im = D.createElement("img"); im.className = "volador"; im.src = foto(id, estado.metal); im.alt = ""; D.body.appendChild(im);
      var sx = a.left + a.width / 2 - 30, sy = a.top + a.height / 2 - 30, tx = d.x - 30, ty = d.y - 30, s0 = a.width / 60, s1 = d.lado / 60, mx = (sx + tx) / 2, my = Math.min(sy, ty) - 70;
      var an = im.animate([{ transform: "translate(" + sx + "px," + sy + "px) scale(" + s0 + ") rotate(0deg)" }, { transform: "translate(" + mx + "px," + my + "px) scale(" + Math.max(s0, s1) * 1.25 + ") rotate(-14deg)", offset: 0.5 }, { transform: "translate(" + tx + "px," + ty + "px) scale(" + s1 + ") rotate(0deg)" }], { duration: 440, easing: "cubic-bezier(.45,0,.25,1)" });
      var hecho = false, fin = function () { if (hecho) return; hecho = true; if (im.parentNode) im.parentNode.removeChild(im); alLlegar(); };
      an.onfinish = fin; setTimeout(fin, 700);
    }
    function anadir(id, desde, silencio) {
      if (DISPONIBLES.indexOf(id) < 0) return false;
      if (estado.charms.length >= MAX) { aviso("Caben siete charms. Quita uno para añadir otro."); return false; }
      estado.charms.push(id); var i = estado.charms.length - 1; nota(i, true); vibrar(12);
      var llega = function () { pintar(i); if (estado.charms.length === MAX && !silencio) setTimeout(function () { aviso("¡Pulsera completa! Siete charms."); acorde(); lluvia(); }, 350); };
      if (desde) volar(desde, id, i, llega); else llega();
      return true;
    }
    anadirCharm = anadir;
    function quitar(i) { if (i < 0 || i >= estado.charms.length) return; estado.charms.splice(i, 1); vibrar(8); pintar(); dis.empuja(1.6); }
    panel.addEventListener("click", function (e) {
      var a = e.target.closest("[data-add]"); if (a) { anadir(a.getAttribute("data-add"), a.querySelector("img")); return; }
      var q = e.target.closest("[data-quitar]"); if (q) quitar(+q.getAttribute("data-quitar"));
    });
    function quitarDesdePulsera(e) { var g = e.target.closest(".charm-colgado"); if (g) quitar(+g.getAttribute("data-i")); }
    svg.addEventListener("click", quitarDesdePulsera);
    svg.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); quitarDesdePulsera(e); } });
    $("base-plata").addEventListener("click", function () { estado.metal = "plata"; pintar(); dis.empuja(1.2); });
    $("base-oro").addEventListener("click", function () { estado.metal = "oro"; pintar(); dis.empuja(1.2); });
    $("regalo").addEventListener("change", function (e) { estado.regalo = e.target.checked; pintar(); });
    $("letra-input").addEventListener("input", function (e) { var v = (e.target.value || "").toUpperCase().replace(/[^A-ZÑÁÉÍÓÚÜ]/g, ""); if (v) { estado.letra = v.slice(0, 1); pintar(); } });
    $("vaciar").addEventListener("click", function () { estado.charms = []; estado.regalo = false; pintar(); });
    cargarPre = function (k, baja) { var p = PRE[k]; if (!p) return; audio(); estado = { metal: p.metal, charms: [], letra: estado.letra, regalo: false }; pintar(); p.charms.forEach(function (id, n) { setTimeout(function () { estado.charms.push(id); nota(n); pintar(estado.charms.length - 1); }, 140 + n * 170); }); if (baja) $("crea").scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" }); };
    $("predis").addEventListener("click", function (e) { var b = e.target.closest("[data-pre]"); if (b) cargarPre(b.getAttribute("data-pre")); });
    $("suerte").addEventListener("click", function () {
      audio(); var gr = GRANADA.filter(function (c) { return c.ed === 1; }).map(function (c) { return c.id; }), resto = DISPONIBLES.slice().sort(function () { return Math.random() - 0.5; });
      var n = 3 + Math.floor(Math.random() * 3), lista = [gr[Math.floor(Math.random() * gr.length)]];
      resto.forEach(function (id) { if (lista.length < n && lista.indexOf(id) < 0) lista.push(id); });
      lista.sort(function () { return Math.random() - 0.5; });
      estado.metal = Math.random() < 0.5 ? "oro" : "plata"; estado.charms = []; estado.regalo = false; pintar(); vibrar(14);
      lista.forEach(function (id, k) { setTimeout(function () { estado.charms.push(id); nota(k); pintar(estado.charms.length - 1); }, 120 + k * 170); });
    });
    var bs = $("sonido"); bs.setAttribute("aria-pressed", String(sonidoOn));
    bs.addEventListener("click", function () { sonidoOn = !sonidoOn; bs.setAttribute("aria-pressed", String(sonidoOn)); try { localStorage.setItem("nc-sonido", sonidoOn ? "1" : "0"); } catch (e) {} if (sonidoOn) { audio(); setTimeout(function () { nota(2); }, 60); } aviso(sonidoOn ? "Sonido activado" : "Sonido desactivado", 1400); });
    $("guardar").addEventListener("click", function () {
      var ok = true; try { localStorage.setItem("nc-diseno", JSON.stringify(estado)); } catch (e) { ok = false; }
      var p = $("guardado"); p.textContent = ""; p.append(ok ? "Guardado en este navegador. Tu código: " : "Apunta tu código: ");
      var c = D.createElement("code"); c.textContent = codigo(); p.append(c); p.append(". Enséñalo en tienda y la montamos en unos minutos."); vibrar(16);
    });

    /* Tarjeta para compartir: la pulsera dibujada en un lienzo de 1080 × 1350 */
    function cargarImg(src) { return new Promise(function (ok, ko) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = ko; im.src = src; }); }
    function tarjeta() {
      var metal = estado.metal, ids = estado.charms.slice(), letra = estado.letra;
      var fuentes = D.fonts && D.fonts.load ? Promise.all([D.fonts.load("400 90px Gloock"), D.fonts.load('600 30px "Reem Kufi"'), D.fonts.load('500 30px "Instrument Sans"')]).catch(function () {}) : Promise.resolve();
      return Promise.all([Promise.all(["img/base-" + metal + ".webp"].concat(ids.map(function (id) { return foto(id, metal); })).map(cargarImg)), fuentes]).then(function (res) {
        var im = res[0], W = 1080, A = 1350, c = D.createElement("canvas"); c.width = W; c.height = A; var x = c.getContext("2d");
        var g = x.createRadialGradient(540, 430, 40, 540, 560, 1150); g.addColorStop(0, "#74192C"); g.addColorStop(0.5, "#3F0C18"); g.addColorStop(1, "#190409"); x.fillStyle = g; x.fillRect(0, 0, W, A);
        x.strokeStyle = "rgba(230,196,127,.11)"; x.lineWidth = 1.6;
        for (var gx = 0; gx <= W; gx += 108) for (var gy = 0; gy <= A + 108; gy += 108) { x.strokeRect(gx - 21, gy - 21, 42, 42); x.save(); x.translate(gx, gy); x.rotate(Math.PI / 4); x.strokeRect(-21, -21, 42, 42); x.restore(); }
        var luz = x.createRadialGradient(540, 640, 20, 540, 640, 520); luz.addColorStop(0, "rgba(230,196,127,.26)"); luz.addColorStop(1, "rgba(230,196,127,0)"); x.fillStyle = luz; x.fillRect(0, 120, W, 1000);
        x.strokeStyle = "rgba(230,196,127,.6)"; x.lineWidth = 2; x.strokeRect(34, 34, W - 68, A - 68); x.strokeStyle = "rgba(230,196,127,.25)"; x.strokeRect(46, 46, W - 92, A - 92);
        x.lineWidth = 3; x.strokeStyle = "#E6C47F"; x.strokeRect(540 - 22, 118 - 22, 44, 44); x.save(); x.translate(540, 118); x.rotate(Math.PI / 4); x.strokeStyle = "#C8973F"; x.strokeRect(-22, -22, 44, 44); x.restore(); x.fillStyle = "#E6C47F"; x.beginPath(); x.arc(540, 118, 8, 0, 6.283); x.fill();
        function espaciado(v) { if ("letterSpacing" in x) x.letterSpacing = v; }
        x.textAlign = "center"; x.fillStyle = "#F7F0E4"; x.font = '700 34px "Reem Kufi", Arial, sans-serif'; espaciado("12px"); x.fillText("NAZARÍ CHARMS", 546, 208); espaciado("0px");
        x.font = '400 104px Gloock, Georgia, serif'; x.fillStyle = "#F7F0E4"; x.fillText("Mi pulsera", 540, 340);
        var oro = x.createLinearGradient(300, 0, 780, 0); oro.addColorStop(0, "#C8973F"); oro.addColorStop(0.5, "#F3DFA9"); oro.addColorStop(1, "#C8973F"); x.fillStyle = oro; x.fillText("de Granada", 540, 448);
        var bw = 1000, k = bw / 640, bx = 40, by = 420, n = ids.length, xs = dis.posiciones(n), esc = dis.escala(n);
        x.save(); x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 26; x.shadowOffsetY = 20; x.drawImage(im[0], bx, by, bw, bw * 340 / 640);
        ids.forEach(function (id, i) { var cx = xs[i], cy = alturaCadena(metal, cx), lado = 60 * esc * k, px = bx + (cx - 30 * esc) * k, py = by + (cy - 10 * esc) * k; x.drawImage(im[i + 1], px, py, lado, lado);
          if (id === "inicial") { x.save(); x.shadowColor = "transparent"; x.fillStyle = "rgba(53,39,33,.82)"; x.font = Math.round(16 * esc * k) + "px Georgia, serif"; x.textBaseline = "middle"; x.fillText(letra, px + lado / 2, py + lado * 0.605); x.restore(); } });
        x.restore();
        var nombres = [metal === "oro" ? "Base con baño de oro" : "Base de acero"].concat(ids.map(function (id) { return nombreDe(id, letra); })), lineas, tam = 32;
        do { tam -= 2; x.font = "500 " + tam + 'px "Instrument Sans", Arial, sans-serif'; lineas = [""]; nombres.forEach(function (nm) { var li = lineas.length - 1, cand = lineas[li] ? lineas[li] + "  ·  " + nm : nm; if (x.measureText(cand).width > 940 && lineas[li]) lineas.push(nm); else lineas[li] = cand; }); } while (lineas.length > 2 && tam > 20);
        x.fillStyle = "rgba(247,240,228,.86)"; lineas.slice(0, 2).forEach(function (l, i) { x.fillText(l, 540, (lineas.length > 1 ? 992 : 1014) + i * (tam + 12)); });
        x.font = '400 124px Gloock, Georgia, serif'; x.fillStyle = oro; x.fillText(total() + " €", 540, 1174);
        x.font = '600 21px "Reem Kufi", Arial, sans-serif'; espaciado("5px"); x.fillStyle = "rgba(247,240,228,.7)"; x.fillText((estado.regalo ? "CON CAJA DE REGALO · " : "") + "IVA INCLUIDO · CÓDIGO " + codigo(), 540, 1214); espaciado("0px");
        x.font = '500 26px "Instrument Sans", Arial, sans-serif'; x.fillStyle = "#E6C47F"; x.fillText("Diseña la tuya en alexiscalvente.github.io/nazari-charms", 540, 1262);
        x.font = '500 22px "Instrument Sans", Arial, sans-serif'; x.fillStyle = "rgba(247,240,228,.62)"; x.fillText("Abrimos el 12 de marzo de 2027 · Calle Salamanca, 15 · Granada", 540, 1296);
        return c;
      });
    }
    var modal = $("modal"), archivo = null, urlImg = null;
    function cerrarModal() { modal.classList.remove("ver"); setTimeout(function () { modal.hidden = true; }, 300); }
    $("modal-cerrar").addEventListener("click", cerrarModal);
    modal.addEventListener("click", function (e) { if (e.target === modal) cerrarModal(); });
    D.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) cerrarModal(); });
    function enlace() { return URL_WEB + "#mi=" + encodeURIComponent(aTexto(estado)); }
    $("compartir").addEventListener("click", function () {
      var b = this; if (b.disabled) return; b.disabled = true; audio();
      tarjeta().then(function (c) { return new Promise(function (ok) { c.toBlob(function (bl) { ok(bl); }, "image/png"); }); }).then(function (bl) {
        b.disabled = false; if (!bl) throw new Error("sin imagen");
        if (urlImg) URL.revokeObjectURL(urlImg); urlImg = URL.createObjectURL(bl); archivo = null; try { archivo = new File([bl], "mi-pulsera-nazari-charms.png", { type: "image/png" }); } catch (e) {}
        $("modal-img").src = urlImg; $("modal-descargar").href = urlImg;
        var puede = archivo && navigator.canShare && navigator.canShare({ files: [archivo] });
        $("modal-compartir").textContent = puede ? "Compartir" : "Copiar enlace";
        $("modal-txt").textContent = puede ? "Compártela por WhatsApp o súbela a tus historias. Quien abra el enlace verá tu diseño." : "Descarga la imagen o copia el enlace: quien lo abra verá tu diseño.";
        modal.hidden = false; void modal.offsetWidth; modal.classList.add("ver"); acorde(); lluvia(); vibrar([14, 40, 14]);
      }).catch(function () { b.disabled = false; aviso("No se ha podido crear la imagen. Prueba a guardar el diseño."); });
    });
    $("modal-compartir").addEventListener("click", function () {
      var txt = "Mi pulsera de Nazarí Charms (" + total() + " €). Diseña la tuya:";
      if (archivo && navigator.canShare && navigator.canShare({ files: [archivo] })) { navigator.share({ files: [archivo], title: "Mi pulsera de Nazarí Charms", text: txt + " " + enlace() }).catch(function () {}); return; }
      var u = enlace();
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(function () { aviso("Enlace copiado"); }, function () { window.prompt("Copia el enlace:", u); }); else window.prompt("Copia el enlace:", u);
    });

    pintar(undefined, true);
    if (deEnlace) { setTimeout(function () { $("crea").scrollIntoView({ block: "start" }); aviso("Te han enviado esta pulsera. Cámbiala a tu gusto.", 3600); }, 400); }
  });

  /* ---------- Packs ---------- */
  modulo("packs", function () {
    var PACKS = [
      { k: "esencial", n: "Granada esencial", para: "El recuerdo que te pones", d: "Base de acero con la granada esmaltada y un corazón. Es nuestro ticket medio previsto.", p: 28 },
      { k: "erasmus", n: "Erasmus", para: "Para quien vino a estudiar", d: "Tu inicial, un corazón y Sierra Nevada. Para no olvidar el año que pasaste aquí.", p: 33 },
      { k: "alhambra", n: "Alhambra", para: "La más completa", d: "Base con baño de oro, estrella nazarí, arco y granada. Nuestro tope de gama de salida.", p: 43 }
    ];
    var grid = $("packs-grid");
    grid.innerHTML = PACKS.map(function (x, i) { return '<article class="pack rv d' + i + '"><div class="vista"><img src="img/pack-' + x.k + '.webp" alt="Pulsera del diseño ' + x.n + '" loading="lazy" decoding="async" width="650" height="650"><b class="num">' + x.p + ' €</b></div><div class="cuerpo"><span class="para">' + x.para + "</span><h3>" + x.n + "</h3><p>" + x.d + '</p><button class="btn btn-burdeos btn-sm" type="button" data-cargar="' + x.k + '">Cargar en el diseñador</button></div></article>'; }).join("");
    grid.addEventListener("click", function (e) { var b = e.target.closest("[data-cargar]"); if (b) cargarPre(b.getAttribute("data-cargar"), true); });
  });

  /* ---------- Tienda: mapa real del centro y plano del local ---------- */
  modulo("mapa-centro", function () {
    var M = window.NC_MAPAS, fig = $("mapa-centro"); if (!M || !fig) return;
    var c = M.centro, P = c.poi, t = P.tienda, b = P.bib;
    function poi(p, n, dx, dy, ancla) { return '<g class="poi"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="7"/><text x="' + (p[0] + dx) + '" y="' + (p[1] + dy) + '" text-anchor="' + ancla + '">' + n + "</text></g>"; }
    fig.innerHTML = '<svg viewBox="' + c.vb.join(" ") + '" preserveAspectRatio="xMinYMid slice" role="img" aria-label="Calles del centro de Granada con la tienda señalada"><path class="c1" d="' + c.calles + '"/><path class="c0" d="' + c.principales + '"/>' +
      '<line class="tramo" x1="' + t[0] + '" y1="' + t[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>' +
      poi(b, "Bib-Rambla", -18, 8, "end") + poi(P.alcaiceria, "Alcaicería", 18, 8, "start") + poi(P.catedral, "Catedral", 18, 8, "start") + poi(P.alhambra, "Alhambra", -18, 8, "end") +
      '<g class="aqui"><circle class="onda" cx="' + t[0] + '" cy="' + t[1] + '" r="14"/><circle class="n" cx="' + t[0] + '" cy="' + t[1] + '" r="12"/><circle cx="' + t[0] + '" cy="' + t[1] + '" r="4.5" fill="#fff"/><text x="' + t[0] + '" y="' + (t[1] + 52) + '" text-anchor="middle">Nazarí Charms</text></g></svg>' +
      "<figcaption><span>Calle Salamanca, 15 · a unos " + c.metrosBib + " m de Bib-Rambla</span><span>© colaboradores de OpenStreetMap</span></figcaption>";
  });
  modulo("plano", function () {
    /* Plano del local (1 m = 76 px; 6,5 × 4 m = 26 m²) */
    var u = 76, ox = 30, oy = 24, F = 'font-family="Instrument Sans, Arial, sans-serif"';
    var zonas = [{ x: 0, y: 0, w: 4, h: 4, n: "Exposición y venta", m: 16, f: "rgba(230,196,127,.16)" }, { x: 4, y: 0, w: 2.5, h: 2, n: "Mostrador", s: "elegir, montar y cobrar", m: 5, f: "rgba(230,196,127,.42)" }, { x: 4, y: 2, w: 1.5, h: 2, n: "Reposición", m: 3, f: "rgba(247,240,228,.14)" }, { x: 5.5, y: 2, w: 1, h: 2, n: "Aseo", m: 2, f: "rgba(247,240,228,.10)" }];
    var s = "";
    zonas.forEach(function (z) {
      var x = ox + z.x * u, y = oy + z.y * u, w = z.w * u, h = z.h * u, cx = x + w / 2, cy = y + h / 2;
      s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + z.f + '" stroke="#E6C47F" stroke-opacity=".55" stroke-width="1"/>';
      if (z.w >= 1.5) { s += '<text x="' + cx + '" y="' + (cy - (z.s ? 10 : 3)) + '" text-anchor="middle" ' + F + ' font-size="' + (z.m >= 10 ? 15 : 12) + '" font-weight="600" fill="#F7F0E4">' + z.n + "</text>" + (z.s ? '<text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" ' + F + ' font-size="10" fill="#F7F0E4" opacity=".85">' + z.s + "</text>" : "") + '<text x="' + cx + '" y="' + (cy + (z.s ? 18 : 14)) + '" text-anchor="middle" ' + F + ' font-size="12" fill="#E6C47F">' + z.m + " m²</text>"; }
      else { s += '<text x="' + cx + '" y="' + cy + '" text-anchor="middle" ' + F + ' font-size="10" fill="#E6C47F" transform="rotate(-90 ' + cx + " " + cy + ')">' + z.n + " · " + z.m + " m²</text>"; }
    });
    s += '<rect x="' + ox + '" y="' + oy + '" width="' + (6.5 * u) + '" height="' + (4 * u) + '" fill="none" stroke="#E6C47F" stroke-width="3"/>';
    s += '<line x1="' + ox + '" y1="' + (oy + 0.3 * u) + '" x2="' + ox + '" y2="' + (oy + 1.9 * u) + '" stroke="#9FC3D9" stroke-width="5"/>';
    s += '<rect x="' + (ox - 3) + '" y="' + (oy + 2.4 * u) + '" width="6" height="' + (1.0 * u) + '" fill="#3F0C18"/><path d="M' + ox + " " + (oy + 2.4 * u) + " A" + (1.0 * u) + " " + (1.0 * u) + " 0 0 1 " + (ox + 1.0 * u) + " " + (oy + 3.4 * u) + '" fill="none" stroke="#E6C47F" stroke-dasharray="3 3"/>';
    s += '<text x="' + (ox - 12) + '" y="' + (oy + 1.1 * u) + '" text-anchor="middle" ' + F + ' font-size="10" fill="#9FC3D9" transform="rotate(-90 ' + (ox - 12) + " " + (oy + 1.1 * u) + ')">Escaparate</text><text x="' + (ox - 12) + '" y="' + (oy + 2.9 * u) + '" text-anchor="middle" ' + F + ' font-size="10" fill="#E6C47F" transform="rotate(-90 ' + (ox - 12) + " " + (oy + 2.9 * u) + ')">Entrada</text>';
    s += '<rect x="' + (ox + 0.25 * u) + '" y="' + (oy + 0.15 * u) + '" width="' + (3.5 * u) + '" height="' + (0.3 * u) + '" rx="4" fill="none" stroke="#E6C47F" stroke-opacity=".8"/><text x="' + (ox + 2 * u) + '" y="' + (oy + 0.3 * u + 4) + '" text-anchor="middle" ' + F + ' font-size="10" fill="#E6C47F">Expositores de pared</text>';
    s += '<rect x="' + (ox + 1.5 * u) + '" y="' + (oy + 3.55 * u) + '" width="' + (2.3 * u) + '" height="' + (0.3 * u) + '" rx="4" fill="none" stroke="#E6C47F" stroke-opacity=".8"/><text x="' + (ox + 2.65 * u) + '" y="' + (oy + 3.7 * u + 4) + '" text-anchor="middle" ' + F + ' font-size="10" fill="#E6C47F">Expositores de pared</text>';
    s += '<line x1="' + (ox + 4.5 * u) + '" y1="' + (oy + 4 * u + 18) + '" x2="' + (ox + 6.5 * u) + '" y2="' + (oy + 4 * u + 18) + '" stroke="#E6C47F" stroke-width="2"/><text x="' + (ox + 5.5 * u) + '" y="' + (oy + 4 * u + 32) + '" text-anchor="middle" ' + F + ' font-size="10" fill="#E6C47F">2 m</text>';
    $("plano-svg").innerHTML = s;
  });

  /* ---------- Cuenta atrás hasta el 12 de marzo de 2027 (hora peninsular) ---------- */
  modulo("cuenta", function () {
    var apertura = new Date("2027-03-12T00:00:00+01:00").getTime(), el = $("cuenta"), d = $("ca-d"), h = $("ca-h"), m = $("ca-m"), s = $("ca-s");
    function dos(n) { return (n < 10 ? "0" : "") + n; }
    function pinta() {
      var falta = apertura - Date.now(), dias = Math.ceil(falta / 86400000);
      el.innerHTML = dias > 1 ? "Faltan <b>" + dias + " días</b>" : dias === 1 ? "<b>Abrimos mañana</b>" : "<b>Ya estamos abiertos</b>";
      if (falta <= 0) { d.textContent = h.textContent = m.textContent = s.textContent = "0"; return false; }
      var t = Math.floor(falta / 1000); d.textContent = Math.floor(t / 86400); h.textContent = dos(Math.floor(t % 86400 / 3600)); m.textContent = dos(Math.floor(t % 3600 / 60)); s.textContent = dos(t % 60); return true;
    }
    if (pinta()) setInterval(pinta, 1000);
  });

  /* ---------- Lista de espera (prototipo: solo en este navegador) ---------- */
  modulo("espera", function () {
    $("form-espera").addEventListener("submit", function (e) {
      e.preventDefault();
      var n = $("esp-nombre").value.trim(), m = $("esp-mail").value.trim(), ok = $("esp-ok");
      if (!n || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) { ok.textContent = "Escribe tu nombre y un correo válido."; return; }
      try { var l = JSON.parse(localStorage.getItem("nc-espera") || "[]"); l.push({ n: n, m: m, t: $("esp-tipo").value, f: new Date().toISOString() }); localStorage.setItem("nc-espera", JSON.stringify(l)); } catch (err) {}
      ok.textContent = "¡Apuntado, " + n.split(" ")[0] + "! Te avisaremos antes de la preapertura del 11 de marzo."; e.target.reset(); lluvia(); vibrar(16);
    });
  });

  /* ---------- Dossier ---------- */
  modulo("dossier", function () {
  /* ---------- Equipo ---------- */
  var SOCIOS=[["Ángela Fernández Nadal","Coordinación general y relación con la gestoría"],["Laura María García Pulido","Atención en tienda y organización de turnos"],["Antonio Guerrero Lomas","Compras, proveedores e inventario"],["Alexis Calvente Galvin","Web y tienda online"],["Laura Latorre Carrillo","Redes sociales y colaboraciones"],["Sara Liñán Heredia","Finanzas, contabilidad y tesorería"],["Pablo Rodríguez Fernández","Eventos, pop-ups y expositores en hoteles"]];
  function iniciales(n){var p=n.split(" ");return (p[0][0]+(p.length>2?p[p.length-2][0]:p[1][0])).toUpperCase();}
  $("equipo").innerHTML=SOCIOS.map(function(s){return '<article class="socio"><svg class="medalla" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="url(#m-oro)"/><circle cx="32" cy="32" r="25" fill="url(#e-burdeos)"/><text x="32" y="39.5" text-anchor="middle" font-family="Gloock, Georgia, serif" font-size="20" fill="#F3D99B">'+iniciales(s[0])+'</text></svg><h3>'+s[0]+'</h3><p class="rol">'+s[1]+'</p><div class="cap num"><span>Participación</span><b>3.000 € · 14,29 %</b></div></article>';}).join("")+
    '<div class="equipo-nota"><b class="num">21.000 €</b><p>de capital social entre los siete. Reunión mensual con el cuadro de mando para decidir entre todos; la parte laboral, fiscal y contable la lleva una gestoría.</p></div>';

  /* ---------- Barras ---------- */
  function barras(id,filas,max){$(id).innerHTML=filas.map(function(f){return '<div class="barra"><span>'+f[0]+'</span><div class="pista"><div class="relleno" style="width:'+(f[1]/max*100).toFixed(2)+'%"></div></div><span class="v">'+fmt(f[1],0)+' €</span></div>';}).join("");}
  barras("inversion",[["Traspaso del local (provisional)",29800],["Reforma y adecuación",8000],["Stock de pulseras y charms",5000],["Mobiliario y expositores",4500],["Tesorería inicial",4000],["Mostrador y vitrinas",2500],["Fianza del local",2000],["Equipos y TPV",1800],["Licencias y constitución",1300],["Cartelería y decoración",1200],["Web, redes y fotografía",900],["Packaging inicial",600]],29800);
  barras("fijos",[["Alquiler del local",1000],["Socios y refuerzos",800],["Marketing",400],["Suministros",225],["Gestoría, seguro y software",200]],1000);
  (function(){var E=[["Conservador",-6511.20],["Medio",23969.61],["Optimista",82977.87]],min=-10000,max=90000,span=max-min;
    $("escenarios").innerHTML=E.map(function(e){var v=e[1],l=((Math.min(0,v)-min)/span*100).toFixed(2),w=(Math.abs(v)/span*100).toFixed(2);
      return '<div class="fila"><span>'+e[0]+'</span><div class="eje0"><em style="left:'+((0-min)/span*100).toFixed(2)+'%"></em><i class="'+(v<0?'neg':'')+'" style="left:'+l+'%;width:'+w+'%"></i></div><span class="v"'+(v<0?' style="color:var(--burdeos)"':'')+'>'+(v<0?'−':'')+fmt(Math.abs(v),2)+' €</span></div>';}).join("")+'<p class="nota">Resultado neto del primer año según el escenario.</p>';})();

  /* ---------- Gráfico de caja ---------- */
  (function(){
    var datos=[["Mar",375,10500,5806.10],["Abr",400,11200,7959.32],["May",425,11900,10459.64],["Jun",450,12600,13307.06],["Jul",500,14000,16848.70],["Ago",550,15400,21084.56],["Sep",425,11900,23584.88],["Oct",400,11200,25738.09],["Nov",350,9800,27197.09],["Dic",475,13300,30391.62],["Ene",350,9800,31850.62],["Feb",300,8400,28385.47]];
    var W=560,H=250,ml=56,mr=8,mt=26,mb=26,ymax=40000,iw=W-ml-mr,ih=H-mt-mb,bw=iw/12,gap=8;
    function y(v){return mt+ih-(v/ymax)*ih;}
    var s='';
    [0,10000,20000,30000,40000].forEach(function(t){s+='<line class="rejilla" x1="'+ml+'" x2="'+(W-mr)+'" y1="'+y(t)+'" y2="'+y(t)+'"/><text class="eje" x="'+(ml-8)+'" y="'+(y(t)+4)+'" text-anchor="end">'+(t===0?'0 €':(t/1000)+'.000 €')+'</text>';});
    datos.forEach(function(d,i){var x=ml+i*bw+gap/2,w=bw-gap,top=y(d[3]),base=y(0),r=4;
      s+='<g data-i="'+i+'"><path class="col" d="M'+x+' '+base+' V'+(top+r)+' Q'+x+' '+top+' '+(x+r)+' '+top+' H'+(x+w-r)+' Q'+(x+w)+' '+top+' '+(x+w)+' '+(top+r)+' V'+base+' Z"/><rect class="hit" x="'+(ml+i*bw)+'" y="'+mt+'" width="'+bw+'" height="'+ih+'" tabindex="0" aria-label="'+d[0]+': caja disponible '+fmt(d[3],2)+' euros"/></g><text class="eje" x="'+(ml+i*bw+bw/2)+'" y="'+(H-8)+'" text-anchor="middle">'+d[0]+'</text>';});
    s+='<line x1="'+ml+'" x2="'+(W-mr)+'" y1="'+y(4000)+'" y2="'+y(4000)+'" stroke="#C8973F" stroke-width="1.5" stroke-dasharray="5 4"/><text x="'+(W-mr)+'" y="'+(y(4000)-5)+'" text-anchor="end" font-family="Instrument Sans, Arial, sans-serif" font-size="10" font-weight="600" fill="#C8973F">Reserva 4.000 €</text>';
    s+='<text x="'+(ml+11*bw+bw/2)+'" y="'+(y(datos[11][3])-8)+'" text-anchor="end" font-family="Instrument Sans, Arial, sans-serif" font-size="12" font-weight="600" fill="#2B1419">28.385 €</text>';
    var cont=$("caja"),tip=$("tip");
    cont.insertAdjacentHTML("afterbegin",'<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Caja disponible al final de cada mes, de marzo de 2027 a febrero de 2028, escenario medio: de 5.806,10 euros a 28.385,47 euros">'+s+'</svg>');
    var svg=cont.querySelector("svg");
    function mostrar(g){svg.querySelectorAll("g[data-i]").forEach(function(o){o.classList.remove("activo");});g.classList.add("activo");
      var i=+g.getAttribute("data-i"),d=datos[i],r=svg.getBoundingClientRect(),k=r.width/W;
      tip.innerHTML='<b>'+fmt(d[3],2)+' €</b>'+d[0]+(i<10?' 2027':' 2028')+' · '+d[1]+' compras · '+fmt(d[2],0)+' € cobrados';
      var x=(ml+i*bw+bw/2)*k;x=Math.max(90,Math.min(r.width-90,x));tip.style.left=x+"px";tip.style.top=(y(d[3])*k)+"px";tip.hidden=false;}
    function ocultar(){tip.hidden=true;svg.querySelectorAll("g.activo").forEach(function(o){o.classList.remove("activo");});}
    svg.querySelectorAll("g[data-i]").forEach(function(g){g.addEventListener("mouseenter",function(){mostrar(g);});g.addEventListener("focusin",function(){mostrar(g);});g.addEventListener("click",function(){mostrar(g);});});
    svg.addEventListener("mouseleave",ocultar);svg.addEventListener("focusout",ocultar);
  })();

  /* ---------- Hoja de ruta y trámites ---------- */
  (function(){
    var F=[["Oct 2026","2026-10-01","2026-10-31","Generación de la idea","Observamos el charm bar de Roma, definimos el concepto con los símbolos de Granada y hacemos la primera estimación de precios, inversión y ventas.",""],
      ["Oct – nov 2026","2026-10-01","2026-11-30","Plan de empresa","Entorno, competencia y cliente; planes de producción, marketing y financiero.",""],
      ["Nov – dic 2026","2026-11-02","2026-12-31","Validación de mercado","Comparamos la competencia, pedimos muestras y presupuestos, contamos el paso por la zona en distintos días y hacemos una encuesta corta a 100 personas, repartida entre jóvenes y visitantes.","Control 1 · dic: seguimos si la mayoría de los encuestados quiere comprar y acepta pagar entre 25 y 40 € por una pulsera completa."],
      ["Ene 2027","2027-01-01","2027-01-15","Pop-up piloto","Dos días de venta de prueba: precio, tiempo de montaje y porcentaje de personas que compran. Referencia: 30 pedidos, ticket cercano a 28 € y 15 minutos o menos por pedido.","Control 2 · ene: con la prueba y el recuento revisamos la previsión de ventas, el margen real y el presupuesto de refuerzos."],
      ["Segunda mitad de ene 2027","2027-01-16","2027-01-31","Local y financiación","Negociamos el traspaso (29.800 €) y el alquiler de 1.000 €/mes, revisamos la duración y la cesión del contrato y pedimos por escrito las condiciones del préstamo de 40.600 €. Decidimos cómo cubrir un escenario de ventas bajas.","Control 3 · fin de ene: solo firmamos si la prueba, el contrato y el préstamo encajan."],
      ["Feb 2027","2027-02-01","2027-02-28","Constitución","Pacto de socios, certificación del nombre, estatutos y aportaciones (7 × 3.000 €), escritura ante notario, inscripción, NIF y alta censal, con apoyo del PAE y CIRCE. Declaración responsable y trámite de obras con el Ayuntamiento; altas de Seguridad Social con la gestoría.",""],
      ["Feb 2027","2027-02-01","2027-02-28","Reforma y equipamiento","Revisamos qué aprovechamos del traspaso y pedimos presupuestos: 8.000 € de reforma y 10.000 € de expositores, mostrador, equipos, luces y decoración.",""],
      ["Ene – mar 2027","2027-01-04","2027-03-11","Marca, web y prelanzamiento","Logo e imagen en crema, burdeos y dorado, tienda online, vídeos de montaje en Instagram y TikTok y acuerdos con creadores locales. Meta: 1.000 seguidores y 300 en la lista de espera.",""],
      ["Feb 2027","2027-02-01","2027-02-28","Diseño y compra del stock","Muestras de la colección Granada, documentación de seguridad y pedido inicial de 5.000 € de pulseras y charms más 600 € de envoltorios.",""],
      ["1 – 11 mar 2027","2027-03-01","2027-03-11","Montaje y ensayo","Montamos los muebles y el TPV, recibimos el stock, etiquetamos precios y lotes, asignamos turnos y ensayamos la atención y el montaje. Preapertura el 11 de marzo para la lista de espera.",""],
      ["12 mar 2027","2027-03-12","2027-03-12","Apertura","Inauguración el viernes 12 de marzo, justo antes de Semana Santa. Si el local o el stock se retrasan, abrimos como muy tarde el 19 de marzo o, en el peor caso, después de Semana Santa.",""]];
    var hoy=new Date();
    $("ruta").innerHTML=F.map(function(f){var ini=new Date(f[1]+"T00:00:00"),fin=new Date(f[2]+"T23:59:59"),est=hoy>fin?"hecha":(hoy>=ini?"ahora":"pend"),txt=est==="hecha"?"Hecho":(est==="ahora"?"En curso":"Pendiente");
      return '<div class="fase '+est+'"><span class="cuando num">'+f[0]+'</span><span class="punto"><i></i></span><div class="cuerpo"><h3>'+f[3]+' <span class="estado '+est+'">'+txt+'</span></h3><p>'+f[4]+'</p>'+(f[5]?'<div class="control">'+f[5]+'</div>':'')+'</div></div>';}).join("");
    var T=[["Encuesta a 100 personas y recuento de paso","Equipo","Nov – dic 2026","2026-12-31"],["Pop-up piloto de dos días","Evento universitario o Erasmus","Ene 2027","2027-01-15"],["Negociación del traspaso y del alquiler","Propietario del local · 29.800 € + 1.000 €/mes","2.ª mitad de ene 2027","2027-01-31"],["Condiciones del préstamo por escrito (40.600 €)","Banco · 60 meses, TIN 5,5 %, 775,51 €/mes","Ene 2027","2027-01-31"],["Pacto de socios","Notaría o gestoría","Feb 2027","2027-02-28"],["Certificación negativa de denominación","Registro Mercantil Central · unos 20 €","Feb 2027","2027-02-28"],["Depósito del capital social (21.000 €)","Banco","Feb 2027","2027-02-28"],["Escritura pública de constitución","Notaría (también por CIRCE y el PAE)","Feb 2027","2027-02-28"],["Inscripción en el Registro Mercantil","Registro Mercantil de Granada","Feb 2027","2027-02-28"],["NIF definitivo y alta censal (036)","Agencia Tributaria","Feb 2027","2027-02-28"],["Registro de marca, clases 14 y 35","OEPM","Feb 2027","2027-02-28"],["Declaración responsable y trámite de obras","Ayuntamiento de Granada","Feb 2027","2027-02-28"],["Alta de los socios trabajadores","Seguridad Social","Feb 2027","2027-02-28"],["TPV compatible con VERI*FACTU","Proveedor de software","Feb – mar 2027","2027-03-10"],["Seguros y protección de datos","Aseguradora y gestoría","Feb – mar 2027","2027-03-10"],["Hojas de reclamaciones y cartel","Junta de Andalucía","Antes de abrir","2027-03-11"]];
    $("tramites").innerHTML=T.map(function(t){var ok=hoy>new Date(t[3]+"T23:59:59");return '<div class="tr'+(ok?' ok':'')+'"><span class="chk">'+(ok?'<svg viewBox="0 0 12 12"><path d="M2 6.5l3 3 5-6" fill="none" stroke="#fff" stroke-width="2"/></svg>':'')+'</span><span><b>'+t[0]+'</b><small>'+t[1]+'</small></span><span class="cu num">'+t[2]+'</span></div>';}).join("");
  })();
  });
  modulo("dossier-plegable", function () {
    var bloques = $$("details.bloque"), todo = $("dossier-todo");
    if (window.matchMedia("(min-width:1021px)").matches) bloques.forEach(function (b) { b.open = true; });
    function etiqueta() { if (todo) todo.textContent = bloques.every(function (b) { return b.open; }) ? "Plegar todo" : "Desplegar todo"; }
    function abre(h) { if (!h || h.length < 2 || h.indexOf("=") > 0) return; var el = null; try { el = D.querySelector(h); } catch (e) {} if (!el) return; var d = el.closest("details.bloque"); if (d && !d.open) d.open = true; }
    D.addEventListener("click", function (e) { var a = e.target.closest('a[href^="#d-"]'); if (a) abre(a.getAttribute("href")); });
    window.addEventListener("hashchange", function () { abre(location.hash); });
    bloques.forEach(function (b) { b.addEventListener("toggle", etiqueta); });
    if (todo) todo.addEventListener("click", function () { var abrir = !bloques.every(function (b) { return b.open; }); bloques.forEach(function (b) { b.open = abrir; }); etiqueta(); });
    abre(location.hash); etiqueta();
    if (location.hash && /^#d-/.test(location.hash)) setTimeout(function () { var el = D.querySelector(location.hash); if (el) el.scrollIntoView(); }, 60);
  });

  /* ---------- Cifras que cuentan al entrar en pantalla ---------- */
  modulo("cifras", function () {
    var els = $$("[data-cuenta]");
    function pinta(el, v) { return (el.getAttribute("data-pre") || "") + fmt(v, +(el.getAttribute("data-dec") || 0)) + (el.getAttribute("data-suf") || ""); }
    if (RM || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); var el = e.target, v = +el.getAttribute("data-v"); el.__v = 0; numero(el, v, 1500, function (n) { return pinta(el, n); }); });
    }, { threshold: 0.6 });
    els.forEach(function (el) { io.observe(el); });
  });

  /* ---------- Navegación, progreso, apariciones ---------- */
  modulo("navegacion", function () {
    var hamb = $("hamb"), mm = $("menu-movil");
    function menu(ab) { mm.classList.toggle("abierto", ab); hamb.setAttribute("aria-expanded", String(ab)); hamb.setAttribute("aria-label", ab ? "Cerrar menú" : "Abrir menú"); H.style.overflow = ab ? "hidden" : ""; }
    hamb.addEventListener("click", function () { menu(!mm.classList.contains("abierto")); });
    mm.addEventListener("click", function (e) { if (e.target.closest("a")) menu(false); });
    D.addEventListener("keydown", function (e) { if (e.key === "Escape") menu(false); });
    var links = $$("#menu a"), secs = links.map(function (a) { return D.querySelector(a.getAttribute("href")); });
    var arriba = $("arriba"), prog = $("progreso"), pend = false;
    arriba.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" }); });
    function alDesplazar() {
      pend = false;
      var sy = window.pageYOffset, vh = window.innerHeight, h = H.scrollHeight - vh;
      prog.style.transform = "scaleX(" + (h > 0 ? clamp(sy / h, 0, 1) : 0).toFixed(4) + ")"; arriba.classList.toggle("ver", sy > 700);
      var act = -1; secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= 140) act = i; });
      links.forEach(function (a, i) { a.classList.toggle("act", i === act); });
            
      escenaTic(); arrancar();
    }
    window.addEventListener("scroll", function () { if (!pend) { pend = true; requestAnimationFrame(alDesplazar); } }, { passive: true });
    window.addEventListener("resize", alDesplazar); alDesplazar();
    var rvs = $$(".rv");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
      rvs.forEach(function (el) { io.observe(el); });
    } else rvs.forEach(function (el) { el.classList.add("in"); });
    window.addEventListener("beforeprint", function () { rvs.forEach(function (el) { el.classList.add("in"); }); $$("details").forEach(function (d) { d.open = true; }); });
  });
})();
