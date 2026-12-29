"use strict";
(() => {
const $ = id => document.getElementById(id), uno = s => document.querySelector(s);
const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
const el = (tag, props = {}, ...hijos) => { const n = Object.assign(document.createElement(tag), props); n.append(...hijos); return n; };

/* ---------- Texto ---------- */
// Conserva el largo de la cadena, así las posiciones sirven sobre el texto original.
const plano = s => Array.from({ length: s.length }, (_, i) => {
  const c = s[i].toLowerCase().normalize("NFD")[0];
  return c || " ";
}).join("");
const esLetra = c => c !== undefined && /[a-z0-9]/.test(c);
const palabras = q => plano(q.normalize("NFC")).split(/[^a-z0-9]+/).filter(Boolean);

// Posiciones donde aparece `t` al comienzo de una palabra.
function posiciones(texto, t) {
  const r = [];
  for (let i = texto.indexOf(t); i >= 0; i = texto.indexOf(t, i + t.length))
    if (!esLetra(texto[i - 1])) r.push(i);
  return r;
}


function marcado(texto, terminos) {
  const p = plano(texto), cortes = [];
  for (const t of terminos) for (const i of posiciones(p, t)) cortes.push([i, i + t.length]);
  cortes.sort((a, b) => a[0] - b[0]);
  const f = document.createDocumentFragment();
  let fin = 0;
  for (const [a, b] of cortes) {
    if (a < fin) continue;
    f.append(texto.slice(fin, a), el("mark", { textContent: texto.slice(a, b) }));
    fin = b;
  }
  f.append(texto.slice(fin));
  return f;
}

/* ---------- Transcripciones ---------- */
const videos = window.CATALOGO.map((v, i) => ({ ...v, orden: i, plano: plano(v.titulo.normalize("NFC")) }))
  .sort((a, b) => (b.fecha || "").localeCompare(a.fecha || "") || a.orden - b.orden);
const porId = new Map(videos.map(v => [v.id, v]));
const pedidos = new Map();

const VACIAS = new Set(window.VACIAS.split(" "));
const tokens = t => plano(t).match(/[a-z0-9]+/g) || [];
const partes = new Map();
let base;

window.ARCHIVO = {
  recibir(d) {
    const v = porId.get(d.id);
    if (!v) return;
    v.r = d.r.map(([s, t]) => [s, t.normalize("NFC")]);
    v.tok = v.r.flatMap(x => tokens(x[1]));
    v.ini = inicios(v.r.map(x => tokens(x[1]).length));
  },
  indice(clave, palabras) { partes.set(clave, palabras); },
  base(b) { base = { ids: b.ids, ini: b.largos.map(x => inicios(x.split(",").map(n => parseInt(n, 36)))) }; }
};

// Posición de la primera palabra de cada renglón.
function inicios(largos) {
  let n = 0;
  return largos.map(l => (n += l) - l);
}

function traer(src) {
  if (!pedidos.has(src)) pedidos.set(src, new Promise((ok, mal) => {
    const s = el("script", { src });
    s.onload = ok;
    s.onerror = () => { pedidos.delete(src); mal(new Error(src)); };
    document.head.append(s);
  }));
  return pedidos.get(src);
}

const cargar = v => !v.texto || v.r ? Promise.resolve()
  : traer(`datos/t/${v.id}.js?${window.VERSION}`).then(() => { v.fallo = false; }, () => { v.fallo = true; });

const renglonDe = (ini, pos) => {
  let a = 0, b = ini.length - 1;
  while (a < b) { const m = (a + b + 1) >> 1; ini[m] <= pos ? a = m : b = m - 1; }
  return a;
};

// Palabras útiles de la búsqueda, con su lugar en la frase.
const utiles = q => palabras(q).map((t, i) => ({ t, i })).filter(x => x.t.length > 1 && !VACIAS.has(x.t));

/* Junta las posiciones de cada palabra. Primero la frase exacta; si no está, todas las palabras dichas cerca.
   Devuelve una posición por renglón: varias veces seguidas es el mismo momento. */
function juntar(listas, ts, ini) {
  if (!ts.length || listas.some(l => !l.length)) return [];
  const [primera, ...resto] = listas, conj = resto.map(l => new Set(l));
  let pos = primera.filter(p => conj.every((c, k) => c.has(p + ts[k + 1].i - ts[0].i)));
  if (!pos.length) pos = primera.filter(p => resto.every(l => l.some(x => Math.abs(x - p) <= 25)));
  let previo = -1;
  return pos.map(p => { const r = renglonDe(ini, p); return { r, n: p - ini[r] }; })
    .filter(x => x.r !== previo && ((previo = x.r), true));
}

// Dentro de un video ya abierto.
function mencionesEn(v, ts) {
  return juntar(ts.map(({ t }) => v.tok.flatMap((x, i) => x.startsWith(t) ? [i] : [])), ts, v.ini);
}

// En todo el archivo, con el índice. Devuelve Map(id del video → momentos).
async function mencionesTodas(ts) {
  const salida = new Map();
  if (!ts.length) return salida;
  const claves = [...new Set(ts.map(x => x.t.slice(0, 2)))].filter(c => window.PARTES.includes(c));
  await Promise.all([traer(`datos/i/_.js?${window.VERSION}`), ...claves.map(c => traer(`datos/i/${c}.js?${window.VERSION}`))]);
  const porTermino = ts.map(({ t }) => {
    const m = new Map();
    for (const [palabra, filas] of Object.entries(partes.get(t.slice(0, 2)) || {})) {
      if (!palabra.startsWith(t)) continue;
      for (const fila of filas.split(";")) {
        const [n, saltos] = fila.split(":"), k = parseInt(n, 36);
        if (!m.has(k)) m.set(k, []);
        let p = 0;
        for (const s of saltos.split(",")) m.get(k).push(p += parseInt(s, 36));
      }
    }
    for (const l of m.values()) l.sort((a, b) => a - b);
    return m;
  });
  for (const n of porTermino[0].keys()) {
    const pos = juntar(porTermino.map(m => m.get(n) || []), ts, base.ini[n]);
    if (pos.length) salida.set(base.ids[n], pos);
  }
  return salida;
}

// Texto alrededor de la palabra n del renglón r, con algo del renglón anterior y del siguiente.
function fragmento(v, { r, n }) {
  const antes = v.r[r - 1]?.[1] || "", texto = v.r[r][1], despues = v.r[r + 1]?.[1] || "";
  const todo = [antes, texto, despues].filter(Boolean).join(" ");
  const lugar = [...plano(texto).matchAll(/[a-z0-9]+/g)][n]?.index || 0;
  const pos = (antes ? antes.length + 1 : 0) + lugar;
  let a = Math.max(0, pos - 80), b = Math.min(todo.length, pos + 120);
  if (a) a = todo.indexOf(" ", a) + 1;
  if (b < todo.length) b = todo.lastIndexOf(" ", b);
  return (a ? "… " : "") + todo.slice(a, b) + " …";
}


/* ---------- Idioma (compartido con las otras webs de La Morada) ---------- */
let T, lang, elegido = null;
try { elegido = localStorage.getItem("idioma"); } catch { /* sin permiso */ }
lang = [new URLSearchParams(location.search).get("lang"), elegido, /bot|crawl|spider|slurp/i.test(navigator.userAgent) ? "es" : 0,
  ...navigator.languages.map(x => x.slice(0, 2).toLowerCase())].find(x => window.TEXTOS[x]) || "en";
function traducir() {
  T = window.TEXTOS[lang]; document.documentElement.lang = lang; $("idioma").value = lang;
  document.title = T.titulo + " | La Morada del Nuevo Tango";
  document.querySelectorAll("[data-t]").forEach(e => e.textContent = T[e.dataset.t]);
  document.querySelectorAll("[data-ph]").forEach(e => e.placeholder = T[e.dataset.ph]);
  document.querySelectorAll("[data-aria]").forEach(e => e.setAttribute("aria-label", T[e.dataset.aria]));
  $("nota").textContent = T.nota.replace("{a}", videos.filter(v => v.texto).length).replace("{b}", videos.length);
  for (const b of $("filtros").children) b.textContent = b.dataset.k ? T[b.dataset.k] : b.value;
  $("leer").textContent = $("lineas").hidden ? T.leer : T.cerrarTexto;
  cartel(); detalle();
}
$("idioma").onchange = e => {
  lang = e.target.value;
  try { localStorage.setItem("idioma", lang); } catch { /* sin permiso */ }
  const u = new URL(location); if (u.searchParams.has("lang")) { u.searchParams.set("lang", lang); history.replaceState(null, "", u); }
  traducir();
};

/* ---------- Estante ---------- */
const TIPOS = [["", "todos"], ["Programa completo", "completo"], ["Contrabajo x Contrabajo"], ["¿Esto es Tango?"], ["Escritura para Bandoneón"], ["Música en vivo", "vivo"], ["Otros", "otros"]];
const estado = { q: "", tipo: "", mensaje: "" };
let hallados = null, usados = [], actual = null, segundo = 0, turno = 0, puesta = 0;
for (const v of videos) {
  v.nro = /La Morada #(\d+)/i.exec(v.titulo)?.[1] || "";
  v.corto = v.titulo.replace(/^La Morada #\d+\s*[:|–-]?\s*/i, "").replace(/[\s,|–-]*\(?La Morada #\d+\)?\s*$/i, "").trim() || v.titulo;
}
const hms = s => [s / 3600, s / 60 % 60, s % 60].map(x => String(Math.floor(x)).padStart(2, "0")).join(":");
const angosta = matchMedia("(max-width:820px)");

// En el celular se muestran de a 10 estantes, para que la página no sea interminable.
const TANDA = 70;
let tope = TANDA;
// Las etiquetas rotas o con código de barras quedan para los títulos cortos.
const LISAS = [0, 3, 4, 5, 6, 8, 9, 11];
const etiqueta = v => v.corto.length > 22 ? LISAS[v.orden * 5 % 8] : v.orden * 5 % 12;

function estantes(seguir) {
  const n = angosta.matches ? 7 : 10, filas = [];
  if (seguir !== true) tope = TANDA;
  let orden = videos.filter(v => !estado.tipo || v.tipo === estado.tipo);
  // Al buscar quedan solo los casetes donde aparece. Si no hay ninguno, se ve el estante completo.
  const con = hallados ? [...hallados.keys()].filter(v => orden.includes(v)) : [];
  if (hallados?.size) orden = con;
  $("todos").hidden = !hallados?.size;
  $("mas").hidden = !angosta.matches || orden.length <= tope;
  if (angosta.matches) orden = orden.slice(0, tope);
  for (let i = 0; i < orden.length; i += n)
    filas.push(el("div", { className: "fila" }, ...orden.slice(i, i + n).map(v => {
      const b = el("button", { type: "button", className: "casete" + (hallados?.has(v) ? " va" : "") + (actual === v ? " fuera" : "") },
        el("span", {}, ...(v.nro ? [el("b", { textContent: v.nro })] : []), el("em", { textContent: v.corto })));
      b.dataset.id = v.id; b.style.setProperty("--s", etiqueta(v)); b.setAttribute("aria-label", v.titulo);
      return b;
    })));
  // Con pocos resultados, el mueble sigue teniendo dos estantes.
  while (filas.length < 2) filas.push(el("div", { className: "fila" }, el("span", { className: "casete hueco" })));
  $("estantes").replaceChildren(...filas);
  if (seguir !== true) $("estantes").scrollTop = 0;
}
angosta.addEventListener("change", estantes);
$("todos").onclick = () => { estado.tipo = ""; marcarFiltro(); buscar(""); if (!angosta.matches) $("q").focus({ preventScroll: true }); };
$("mas").onclick = () => { const i = tope; tope += TANDA; estantes(true); document.querySelectorAll(".casete")[i]?.focus({ preventScroll: true }); };

for (const [t, k] of TIPOS) {
  const b = el("button", { type: "button", value: t }); if (k) b.dataset.k = k;
  b.onclick = () => { estado.tipo = t; marcarFiltro(); estantes(); cartel(); guardar(); };
  $("filtros").append(b);
}
const marcarFiltro = () => { for (const b of $("filtros").children) b.setAttribute("aria-pressed", b.value === estado.tipo); };

function cartel() {
  const c = $("cartel");
  if (!hallados) { c.hidden = true; return; }
  const n = [...hallados.keys()].filter(v => !estado.tipo || v.tipo === estado.tipo).length;
  c.textContent = estado.mensaje ? T[estado.mensaje] : n ? n === 1 ? T.uno : T.varios.replace("{n}", n) : hallados.size ? T.nadaGrupo : T.nada;
  c.hidden = !!actual;
}

/* Encontrados, del que más lo nombra al que menos. El título también cuenta. */
async function buscar(q) {
  const mio = ++turno; estado.q = q.trim(); estado.mensaje = ""; $("q").value = estado.q;
  const ts = palabras(estado.q), us = utiles(estado.q); let m = new Map();
  if (ts.length) try { m = await mencionesTodas(us); } catch { estado.mensaje = "falla"; }
  if (mio !== turno) return;
  usados = us.map(x => x.t);
  if (!ts.length) hallados = null;
  else {
    const peso = x => x.pos.length + (x.t ? (x.v.texto && x.v.titulo.normalize("NFC").toLowerCase().includes(dicho) ? 20 : 2.5) : 0), dicho = estado.q.normalize("NFC").toLowerCase();
    hallados = new Map(videos.map(v => ({ v, pos: m.get(v.id) || [], t: us.length > 0 && ts.every(t => posiciones(v.plano, t).length > 0) }))
      .filter(x => x.pos.length || x.t).sort((a, b) => peso(b) - peso(a)).map(x => [x.v, x.pos]));
    if (!us.length) estado.mensaje = "vacia";
  }
  sacar(); estantes(); cartel(); guardar();
}
$("buscador").onsubmit = e => { e.preventDefault(); $("q").blur(); buscar($("q").value); };
$("q").addEventListener("input", () => { if (!$("q").value && estado.q) buscar(""); });

/* ---------- Vista previa ---------- */
function previa(v) {
  if (actual) return;
  $("previa").hidden = !v; $("aviso").hidden = !!v;
  if (v) $("previa").src = `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`;
}
$("previa").onerror = () => previa(null);
const casete = e => e.target.closest(".casete");
$("estantes").addEventListener("pointerover", e => { if (e.pointerType === "mouse" && casete(e)) previa(porId.get(casete(e).dataset.id)); });
$("estantes").addEventListener("pointerleave", () => previa(null));

/* ---------- Tele ---------- */
let reproductor, latido, api;
const cargarApi = () => api ??= new Promise((ok, mal) => {
  if (window.YT?.Player) return ok();
  window.onYouTubeIframeAPIReady = ok;
  document.head.append(el("script", { src: "https://www.youtube.com/iframe_api", onerror: () => { api = undefined; mal(); } }));
});

function sacar() {
  puesta++; clearInterval(latido);
  try { reproductor?.destroy?.(); } catch { /* ya no estaba */ }
  reproductor = actual = null; segundo = 0;
  $("video").replaceChildren(); $("video").hidden = $("ficha").hidden = true; textoAbierto(false);
  $("tele").classList.remove("anda"); uno(".pantalla").classList.remove("llena"); uno(".ranura").classList.remove("con");
  uno(".fuera")?.classList.remove("fuera"); $("tiempo").textContent = "00:00:00"; previa(null);
}

$("estantes").addEventListener("click", async e => {
  const c = casete(e); if (!c) return;
  const v = porId.get(c.dataset.id), d = c.getBoundingClientRect();
  sacar(); c.classList.add("fuera"); actual = v; cartel();
  const mia = puesta, listo = cargar(v); cargarApi().catch(() => {});
  if (angosta.matches) $("tele").scrollIntoView({ behavior: quieto ? "auto" : "smooth", block: "start" });
  if (!quieto) await volar(c, d);
  await listo;
  if (mia === puesta) poner(v);
});

/* El casete gira, se acuesta y entra en la ranura, que puede moverse si la página se desplaza. */
function volar(c, d) {
  const k = c.cloneNode(true); k.className = "casete vuela"; k.removeAttribute("aria-label"); k.setAttribute("aria-hidden", "true"); k.tabIndex = -1;
  Object.assign(k.style, { left: 0, top: 0, width: d.width + "px", height: d.height + "px", transition: "none" }); document.body.append(k);
  const ini = performance.now(), s = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
  return new Promise(ok => { (function paso(t) {
    const p = Math.min(1, Math.max(0, (t - ini) / 900)), m = Math.min(1, p / .78), f = Math.max(0, (p - .78) / .22), r = uno(".ranura").getBoundingClientRect();
    const esc = 1 + (r.width * .92 / d.height - 1) * s(m);
    const x = d.left + (r.left + r.width / 2 - d.left - d.width / 2) * s(m), y = d.top + (r.top + r.height / 2 - d.top - d.height / 2) * s(m) - Math.sin(m * Math.PI) * 70;
    k.style.transform = `translate(${x}px,${y}px) rotate(${-90 * s(m)}deg) scale(${esc * (1 - f * .75)},${esc})`; k.style.opacity = 1 - f ** 3;
    if (p < 1) requestAnimationFrame(paso); else { k.remove(); ok(); }
  })(ini); });
}

function detalle() {
  if (!actual) return;
  $("f-detalle").textContent = [actual.fecha && new Intl.DateTimeFormat(lang, { dateStyle: "long", timeZone: "UTC" })
    .format(new Date(actual.fecha.replace(/(....)(..)(..)/, "$1-$2-$3"))), actual.fallo ? T.falla : !actual.texto ? T.sinTexto : hallados?.get(actual)?.length === 0 ? T.soloTitulo : ""].filter(Boolean).join(" · ");
}

function poner(v, desde, base = v.dur) {
  actual = v; cartel(); uno(".ranura").classList.add("con");
  $("nieve").classList.remove("on"); void $("nieve").offsetWidth; $("nieve").classList.add("on");
  $("f-titulo").textContent = v.titulo; detalle();
  const pos = momentos(v);
  $("leer").hidden = !v.r; $("ficha").hidden = false; $("momentos").scrollLeft = 0;
  segundo = desde ?? (pos.length ? v.r[pos[0].r][0] : 0);
  uno(".pantalla").classList.add("llena"); $("previa").hidden = $("aviso").hidden = true; $("video").hidden = false; $("tele").classList.add("anda");
  ahora(); guardar(); ver(v, segundo, base);
}

function momentos(v) {
  const pos = v.r && hallados?.get(v) || [];
  $("momentos").replaceChildren(...pos.map(p => {
    const s = v.r[p.r][0], b = el("button", { type: "button" }, el("b", { textContent: hms(s) }), el("span", {}, marcado(fragmento(v, p), usados)));
    b.dataset.s = s; b.onclick = () => ir(s); return b;
  }));
  $("momentos").hidden = !pos.length;
  return pos;
}

/* Si al video le recortaron el comienzo en YouTube, hoy dura menos que en el catálogo: todo se adelanta esa diferencia.
   "base" es lo que duraba el video cuando se anotó el segundo pedido (lo guardan los enlaces). */
function ajustar(v, base) {
  const hoy = Math.round(reproductor?.getDuration?.() || 0);
  if (!hoy) return false;
  const corte = v.dur - hoy, salto = base - hoy;
  if (v.dur && corte > 2) {
    v.r?.forEach(x => { x[0] = Math.max(0, x[0] - corte); }); v.dur = hoy;
    momentos(v); if (!$("lineas").hidden) textoAbierto(true);
  }
  if (base && salto > 2 && segundo) { segundo = Math.max(0, segundo - salto); reproductor.seekTo(segundo, true); }
  ahora(); guardar();
  return true;
}

async function ver(v, s, base) {
  let listo = false;
  const mia = puesta, hueco = el("div"); $("video").replaceChildren(hueco);
  const roto = () => { if (mia !== puesta) return; $("video").hidden = true; $("aviso").textContent = T.sinVideo; $("aviso").hidden = false; };
  $("aviso").textContent = T.invita;
  try { await cargarApi(); } catch { return roto(); }
  if (mia !== puesta) return;
  reproductor = new YT.Player(hueco, { videoId: v.id, host: "https://www.youtube-nocookie.com",
    playerVars: { start: Math.floor(s), autoplay: 1, rel: 0, playsinline: 1 }, events: { onError: roto } });
  latido = setInterval(() => { if (!listo && !(listo = ajustar(v, base))) return; const t = reproductor?.getCurrentTime?.(); if (t) { segundo = t; ahora(); } }, 500);
}

function ir(s) {
  segundo = s; reproductor?.seekTo?.(s, true); reproductor?.playVideo?.(); ahora(); guardar();
  if (angosta.matches) $("tele").scrollIntoView({ behavior: quieto ? "auto" : "smooth", block: "start" });
}

/* Reloj, momento y renglón que están sonando. */
function ahora() {
  $("tiempo").textContent = hms(segundo);
  $("yt").href = `https://www.youtube.com/watch?v=${actual.id}&t=${Math.floor(segundo)}s`;
  const m = [...$("momentos").children], antes = $("momentos").querySelector(".ahora"); let k = null;
  for (const b of m) { b.classList.remove("ahora"); if (+b.dataset.s <= segundo + 1) k = b; }
  k?.classList.add("ahora");
  if (k && k !== antes) $("momentos").scrollTo({ left: k.offsetLeft - $("momentos").offsetLeft, behavior: quieto ? "auto" : "smooth" });
  if ($("lineas").hidden || !actual.r) return;
  let i = 0; while (i + 1 < actual.r.length && actual.r[i + 1][0] <= segundo) i++;
  const c = $("lineas"), n = c.children[i], viejo = c.querySelector(".ahora"); if (n === viejo) return;
  // Acompaña el video solo si la persona no se fue a leer otra parte.
  const sigue = !viejo || (viejo.offsetTop + viejo.offsetHeight > c.scrollTop && viejo.offsetTop < c.scrollTop + c.clientHeight);
  viejo?.classList.remove("ahora"); n.classList.add("ahora");
  if (sigue) c.scrollTop = n.offsetTop - c.clientHeight / 3;
}

function textoAbierto(si) {
  $("momentos").hidden = si || !$("momentos").children.length;
  $("lineas").hidden = !si; $("leer").setAttribute("aria-expanded", si); $("leer").textContent = si ? T.cerrarTexto : T.leer;
  if (!si) {
    $("lineas").replaceChildren();
    $("momentos").querySelector(".ahora")?.classList.remove("ahora");
    if (actual) ahora();
    return;
  }
  $("lineas").replaceChildren(...actual.r.map(([s, t]) => {
    const b = el("button", { type: "button" }, el("b", { textContent: hms(s) }), el("span", {}, marcado(t, usados))); b.onclick = () => ir(s); return b;
  }));
  ahora();
}
$("leer").onclick = () => textoAbierto($("lineas").hidden);

/* ---------- Enlaces ---------- */
function direccion() {
  const p = new URLSearchParams();
  if (estado.q) p.set("q", estado.q); if (estado.tipo) p.set("tipo", estado.tipo);
  if (actual) { p.set("v", actual.id); p.set("t", Math.floor(segundo)); if (actual.dur) p.set("d", actual.dur); }
  return location.href.split("#")[0] + (p.size ? "#" + p : "");
}
const guardar = () => history.replaceState(null, "", direccion());
$("copiar").onclick = async () => {
  guardar();
  try { await navigator.clipboard.writeText(direccion()); $("copiar").textContent = T.copiado; } catch { try { prompt(T.copiar, direccion()); } catch { /* queda en la barra del navegador */ } }
  setTimeout(() => { $("copiar").textContent = T.copiar; }, 1800);
};
async function leerEnlace() {
  const p = new URLSearchParams(location.hash.slice(1)), v = porId.get(p.get("v")), t = Math.max(0, parseInt(p.get("t"), 10) || 0);
  estado.tipo = TIPOS.some(x => x[0] === p.get("tipo")) ? p.get("tipo") : ""; marcarFiltro();
  await buscar(p.get("q") || "");
  if (v) { const mia = puesta; await cargar(v); if (mia !== puesta) return; actual = v; estantes(); poner(v, t, parseInt(p.get("d"), 10) || v.dur); }
}
addEventListener("hashchange", leerEnlace);
traducir(); leerEnlace();
})();
