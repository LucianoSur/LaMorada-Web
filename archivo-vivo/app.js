"use strict";
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...hijos) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...hijos);
  return n;
};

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

const reloj = s => {
  const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(Math.floor(s % 60)).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${x}` : `${m}:${x}`;
};
const fecha = f => f ? new Date(+f.slice(0, 4), +f.slice(4, 6) - 1, +f.slice(6))
  .toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" }) : "";
const plural = (n, uno, varios) => `${n.toLocaleString("es-AR")} ${n === 1 ? uno : varios}`;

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
  : traer(`datos/t/${v.id}.js`).then(() => { v.fallo = false; }, () => { v.fallo = true; });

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
  return "… " + todo.slice(a, b) + " …";
}

/* ---------- Listado ---------- */
const TIPOS = ["Programa completo", "Contrabajo x Contrabajo", "¿Esto es Tango?", "Escritura para Bandoneón", "Música en vivo", "Otros"];
const PAGINA = 12;
const estado = { q: "", tipo: "", ver: PAGINA };
let turno = 0;

const dato = v => [v.tipo, fecha(v.fecha)].filter(Boolean).join(" · ");
const tapa = v => el("span", { className: "tapa" },
  el("img", { src: `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`, alt: "", loading: "lazy" }),
  ...(v.dur ? [el("i", { textContent: reloj(v.dur) })] : []));

function carta(v) {
  const b = el("button", { className: "carta" }, tapa(v), el("span", { className: "pie" },
    el("b", { textContent: v.titulo }), el("small", { textContent: dato(v) })));
  b.onclick = () => abrir(v, 0);
  return b;
}

function resultado({ v, pos }, ts) {
  const cuerpo = el("div");
  const t = el("button");
  t.append(marcado(v.titulo, ts));
  t.onclick = () => abrir(v, 0);
  cuerpo.append(el("h3", {}, t), el("small", {
    textContent: dato(v) + (pos.length ? " · " + plural(pos.length, "momento", "momentos") : "") }));
  const cita = p => {
    const s = v.r[p.r][0];
    const c = el("button", { className: "cita" }, el("time", { textContent: reloj(s) }),
      el("span", {}, marcado(fragmento(v, p), ts)));
    c.onclick = () => abrir(v, s);
    return c;
  };
  const art = el("article", { className: "res" }, tapa(v), cuerpo);
  if (!pos.length) return art;
  // Los fragmentos se piden recién cuando el resultado está por verse.
  const espera = el("p", { className: "espera", textContent: "Abriendo los fragmentos…" });
  cuerpo.append(espera);
  art.abrir = async () => {
    await cargar(v);
    if (!v.r) { espera.textContent = "No se pudieron abrir los fragmentos. Revisá la conexión y buscá de nuevo."; return; }
    const nodos = pos.slice(0, 3).map(cita);
    if (pos.length > 3) {
      const m = el("button", { className: "mas", textContent: pos.length === 4 ? "Ver el otro" : `Ver los otros ${pos.length - 3}` });
      m.onclick = () => m.replaceWith(...pos.slice(3).map(cita));
      nodos.push(m);
    }
    espera.replaceWith(...nodos);
  };
  vigia.observe(art);
  return art;
}

const vigia = new IntersectionObserver(es => {
  for (const e of es) if (e.isIntersecting) { vigia.unobserve(e.target); e.target.abrir(); }
}, { rootMargin: "500px" });

async function mostrar() {
  const mio = ++turno, ts = palabras(estado.q);
  for (const b of $("filtros").children) b.setAttribute("aria-pressed", b.value === estado.tipo);
  const base = videos.filter(v => !estado.tipo || v.tipo === estado.tipo);
  if (!ts.length) {
    $("titulo").textContent = estado.tipo || "Lo último del canal";
    $("detalle").textContent = plural(base.length, "video", "videos");
    $("lista").className = "grilla";
    $("lista").replaceChildren(...base.slice(0, estado.ver).map(carta));
    $("mas").hidden = base.length <= estado.ver;
    return;
  }
  $("titulo").textContent = `“${estado.q}”`;
  const us = utiles(estado.q);
  $("detalle").textContent = "Buscando…";
  let hallados = new Map(), falla = false;
  try { hallados = await mencionesTodas(us); } catch { falla = true; }
  if (mio !== turno) return;
  const peso = x => x.pos.length + (x.enTitulo ? (x.v.texto ? 20 : 2.5) : 0);
  const res = base.map(v => ({ v, pos: hallados.get(v.id) || [], enTitulo: ts.every(t => posiciones(v.plano, t).length) }))
    .filter(x => x.pos.length || x.enTitulo)
    .sort((a, b) => peso(b) - peso(a));
  const total = res.reduce((s, x) => s + x.pos.length, 0);
  $("detalle").textContent = `${plural(total, "momento", "momentos")} en ${plural(res.length, "video", "videos")}`
    + (falla ? ". No se pudo abrir el índice: revisá la conexión y buscá de nuevo." : "");
  $("lista").className = "";
  $("lista").replaceChildren(...(res.length ? res.slice(0, estado.ver).map(x => resultado(x, us.map(y => y.t)))
    : [el("p", { className: "vacio", textContent: !us.length ? "Esa palabra aparece en casi todos los videos. Sumale un nombre o un tema."
      : "No apareció nada. Probá con una sola palabra o con otra forma de escribir el nombre: los subtítulos automáticos a veces escuchan mal los apellidos." })]));
  $("mas").hidden = res.length <= estado.ver;
}

/* ---------- Reproductor ---------- */
let actual, reproductor, reloj1, api, focos = [], foco = -1, renglonAhora = -1, segundo = 0;
const sala = $("sala");

const cargarApi = () => api ??= new Promise((ok, mal) => {
  if (window.YT?.Player) return ok();
  window.onYouTubeIframeAPIReady = ok;
  const s = el("script", { src: "https://www.youtube.com/iframe_api" });
  s.onerror = () => { api = undefined; mal(); };
  document.head.append(s);
});

const enlaceYT = () => { $("yt").href = `https://www.youtube.com/watch?v=${actual.id}&t=${Math.floor(segundo)}s`; };

async function abrir(v, s) {
  actual = v; segundo = s; renglonAhora = -1;
  $("s-titulo").textContent = v.titulo;
  $("q2").value = estado.q;
  $("lineas").replaceChildren(el("p", { textContent: "Abriendo la transcripción…" }));
  if (!sala.open) sala.showModal();
  enlaceYT(); guardar();
  ver(v, s);
  await cargar(v);
  if (actual !== v) return;
  renglones();
  ubicar(s);
}

async function ver(v, s) {
  const hueco = el("div");
  $("marco").replaceChildren(hueco);
  try { await cargarApi(); } catch { return sinVideo(); }
  if (actual !== v) return;
  reproductor = new YT.Player(hueco, {
    videoId: v.id, host: "https://www.youtube-nocookie.com",
    playerVars: { start: Math.floor(s), autoplay: 1, rel: 0, playsinline: 1 },
    events: { onError: sinVideo }
  });
  clearInterval(reloj1);
  reloj1 = setInterval(() => {
    const t = reproductor?.getCurrentTime?.();
    if (!t) return;
    segundo = t; enlaceYT(); seguir(t);
  }, 500);
}

function sinVideo() {
  $("marco").replaceChildren(el("p", { textContent: "El video no se puede ver acá. Usá “Abrir en YouTube”.", style: "color:#fff;padding:24px;margin:0" }));
}

function renglones() {
  const v = actual, us = utiles($("q2").value), ts = us.map(x => x.t);
  foco = -1; focos = [];
  if (!v.r) {
    $("cuenta").textContent = "";
    $("lineas").replaceChildren(el("p", { textContent: v.fallo ? "No se pudo abrir la transcripción."
      : "Este video todavía no tiene transcripción en el archivo." }));
    return;
  }
  focos = mencionesEn(v, us).map(x => x.r);
  $("lineas").replaceChildren(...v.r.map(([s, t], i) => {
    const b = el("button", {}, el("time", { textContent: reloj(s) }), el("span", {}, marcado(t, ts)));
    b.onclick = () => ir(i);
    return b;
  }));
  renglonAhora = -1;
  contar();
}

const contar = () => { $("cuenta").textContent = utiles($("q2").value).length && actual?.r ? `${foco + 1}/${focos.length}` : ""; };

function ir(i) {
  segundo = actual.r[i][0];
  reproductor?.seekTo?.(segundo, true);
  reproductor?.playVideo?.();
  enlaceYT(); marcarRenglon(i, true);
}

function marcarRenglon(i, centrar) {
  const c = $("lineas"), n = c.children[i];
  if (!n) return;
  c.children[renglonAhora]?.classList.remove("ahora");
  n.classList.add("ahora");
  renglonAhora = i;
  if (centrar) c.scrollTop = n.offsetTop - c.clientHeight / 3;
}

const renglonEn = s => {
  let i = 0;
  while (i + 1 < actual.r.length && actual.r[i + 1][0] <= s) i++;
  return i;
};
function ubicar(s) {
  if (!actual.r) return;
  const i = renglonEn(s);
  marcarRenglon(i, true);
  foco = focos.indexOf(i);
  contar();
}
function seguir(s) {
  if (!actual?.r || !$("lineas").children.length) return;
  const i = renglonEn(s);
  if (i === renglonAhora) return;
  // Acompaña el video solo si la persona no se fue a leer otra parte.
  const c = $("lineas"), n = c.children[renglonAhora];
  const visible = !n || (n.offsetTop + n.offsetHeight > c.scrollTop && n.offsetTop < c.scrollTop + c.clientHeight);
  marcarRenglon(i, visible && !c.contains(document.activeElement));
}
function saltar(d) {
  if (!focos.length) return;
  foco = foco < 0 && d < 0 ? focos.length - 1 : (foco + d + focos.length) % focos.length;
  ir(focos[foco]); contar();
}

/* ---------- Enlaces compartibles ---------- */
function direccion(conMinuto) {
  const p = new URLSearchParams();
  if (estado.q) p.set("q", estado.q);
  if (estado.tipo) p.set("tipo", estado.tipo);
  if (actual) { p.set("v", actual.id); if (conMinuto) p.set("t", Math.floor(segundo)); }
  return location.href.split("#")[0] + (p.size ? "#" + p : "");
}
const guardar = () => history.replaceState(null, "", direccion(true));

function leer() {
  const p = new URLSearchParams(location.hash.slice(1));
  estado.q = (p.get("q") || "").trim();
  estado.tipo = TIPOS.includes(p.get("tipo")) ? p.get("tipo") : "";
  estado.ver = PAGINA;
  $("q").value = estado.q;
  mostrar();
  const v = porId.get(p.get("v"));
  if (v) abrir(v, Math.max(0, parseInt(p.get("t"), 10) || 0));
  else if (sala.open) sala.close();
}

/* ---------- Eventos ---------- */
function buscar(q) {
  estado.q = q.trim(); estado.ver = PAGINA;
  $("q").value = estado.q;
  guardar(); mostrar();
}
$("buscar").onsubmit = e => {
  e.preventDefault(); buscar($("q").value);
  if (estado.q) $("filtros").scrollIntoView({ block: "start" });
};
$("q").oninput = () => { if (!$("q").value) buscar(""); };
for (const s of ["Salgán", "Piazzolla", "milonga", "marcato", "arreglador"]) {
  const b = el("button", { type: "button", textContent: s });
  b.onclick = () => { buscar(s); $("filtros").scrollIntoView({ block: "start" }); };
  $("probar").append(b);
}
for (const t of ["", ...TIPOS]) {
  const b = el("button", { value: t, textContent: t || "Todo" });
  b.onclick = () => { estado.tipo = t; estado.ver = PAGINA; guardar(); mostrar(); };
  $("filtros").append(b);
}
$("mas").onclick = () => { estado.ver += PAGINA; mostrar(); };
$("dentro").onsubmit = e => { e.preventDefault(); saltar(1); };
$("ant").onclick = () => saltar(-1);
$("q2").oninput = () => { if (actual) { renglones(); if (focos.length) marcarRenglon(renglonEn(segundo), false); } };
$("cerrar").onclick = () => sala.close();
sala.onclick = e => { if (e.target === sala) sala.close(); };
sala.onclose = () => {
  clearInterval(reloj1);
  try { reproductor?.destroy?.(); } catch { /* ya no estaba */ }
  reproductor = actual = undefined;
  $("marco").replaceChildren();
  guardar();
};
$("copiar").onclick = async () => {
  const b = $("copiar"), url = direccion(true);
  try { await navigator.clipboard.writeText(url); b.textContent = "Enlace copiado"; }
  catch { prompt("Copiá este enlace:", url); }
  setTimeout(() => { b.textContent = "Copiar enlace a este minuto"; }, 2000);
};
window.onhashchange = leer;

const conTexto = videos.filter(v => v.texto).length;
$("nota").textContent = `El archivo reúne ${videos.length} videos del canal. En ${conTexto} se puede buscar todo lo que se dijo; en el resto, por ahora, solo el título. Las transcripciones son los subtítulos automáticos de YouTube y pueden tener errores.`;
leer();
