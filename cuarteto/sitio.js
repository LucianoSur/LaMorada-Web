// Copia de la primera lámina al final, para que la portada dé la vuelta sin rebobinar.
// Va antes de juntar los textos, así también se traduce.
const pista = document.querySelector('.pista');
const laminas = pista.children.length;
const copia = pista.firstElementChild.cloneNode(true);
copia.setAttribute('aria-hidden', 'true');
copia.inert = true;
pista.append(copia);
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;

// Idioma: el español está en el HTML, el inglés en data-en y los demás en idiomas.js.
const IDIOMAS = ['es', 'en', 'de', 'it', 'fr'];
const selector = document.querySelector('.idioma select');
const sigla = document.querySelector('.idioma-sigla');
const traducir = (es, en, idioma) => idioma === 'es' ? es : TRADUCCIONES[en]?.[IDIOMAS.indexOf(idioma) - 2] ?? en;
const textos = [...document.querySelectorAll('[data-en]')].map(el => ({ el, es: el.textContent, en: el.dataset.en }));
const atributos = ['alt', 'aria-label', 'title'].flatMap(a =>
  [...document.querySelectorAll(`[data-en-${a}]`)].map(el => ({ el, a, es: el.getAttribute(a), en: el.getAttribute(`data-en-${a}`) })));
const tituloEs = document.title;

// Títulos con letra de sello.
function cortarTitulos() {
  document.querySelectorAll('h1 > span, h2, .titular, .nombre-disco > span').forEach(el => {
    if (el.querySelector('.recorte')) return;
    const texto = el.textContent;
    const dibujo = document.createElement('span');
    dibujo.className = 'recorte';
    texto.split(' ').forEach((palabra, i) => {
      if (i) dibujo.append(' ');
      const p = document.createElement('span');
      p.className = 'palabra';
      p.textContent = palabra;
      dibujo.append(p);
    });
    el.replaceChildren(dibujo);
  });
  ajustarPapeles();
}

// Si un título ocupa varios renglones, el papel se ajusta al más largo.
function ajustarPapeles() {
  document.querySelectorAll('h2').forEach(el => {
    el.style.width = '';
    const palabras = [...el.querySelectorAll('.palabra')];
    if (!palabras.length) return;
    const fin = Math.max(...palabras.map(p => p.offsetLeft + p.offsetWidth));
    el.style.width = Math.ceil(fin + parseFloat(getComputedStyle(el).paddingRight) + 1) + 'px';
  });
}
addEventListener('resize', ajustarPapeles);
document.fonts.ready.then(ajustarPapeles);

function ponerIdioma(idioma) {
  document.documentElement.lang = idioma;
  document.title = traducir(tituloEs, 'Cuarteto Extraordinario | Tango quartet from Buenos Aires', idioma);
  textos.forEach(t => { t.el.textContent = traducir(t.es, t.en, idioma); });
  cortarTitulos();
  atributos.forEach(t => t.el.setAttribute(t.a, traducir(t.es, t.en, idioma)));
  selector.value = idioma;
  sigla.textContent = idioma.toUpperCase();
}
selector.addEventListener('change', () => {
  ponerIdioma(selector.value);
  try { localStorage.setItem('idioma', selector.value); } catch {}
});
// ?lang=de (o es, en, it, fr) permite mandar el link directo en ese idioma.
let guardado = null;
try { guardado = localStorage.getItem('idioma'); } catch {}
const preferidos = [new URLSearchParams(location.search).get('lang'), guardado, /bot|crawl|spider|slurp/i.test(navigator.userAgent) ? 'es' : 0, ...navigator.languages.map(l => l.slice(0, 2).toLowerCase())];
ponerIdioma(preferidos.find(l => IDIOMAS.includes(l)) || 'en');

// Galería ampliada
const visor = document.querySelector('.visor');
document.querySelectorAll('.galeria a').forEach(a => a.addEventListener('click', e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  const foto = visor.querySelector('img');
  foto.src = a.href;
  foto.alt = a.querySelector('img').alt;
  visor.showModal();
}));
visor.addEventListener('click', e => { if (e.target.tagName !== 'IMG') visor.close(); });

// Portada: pasa sola cada 6 segundos; también con dedo, mouse, flechas y teclado
const ESPERA = 6000;
const flechas = [...document.querySelectorAll('.flecha[data-paso]')];
const pausa = document.querySelector('.pausa');
let cuadro = 0, reloj = 0, pausada = quieto, encima = false, visible = true, arrastre = null;
const actual = () => Math.round(pista.scrollLeft / pista.clientWidth);
const saltar = n => pista.scrollTo({ left: n * pista.clientWidth, behavior: 'instant' });

function frenar() {
  cancelAnimationFrame(cuadro);
  cuadro = 0;
  pista.classList.remove('anima');
}
function irA(n) {
  frenar();
  if (quieto) { saltar((n + laminas) % laminas); return; }
  const desde = pista.scrollLeft, hasta = n * pista.clientWidth, inicio = performance.now();
  pista.classList.add('anima');
  const paso = ahora => {
    const t = Math.min(1, Math.max(0, (ahora - inicio) / 950));
    const curva = t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
    pista.scrollTo({ left: desde + (hasta - desde) * curva, behavior: 'instant' });
    if (t < 1) { cuadro = requestAnimationFrame(paso); return; }
    if (n === laminas) saltar(0);
    frenar();
  };
  cuadro = requestAnimationFrame(paso);
}
function mover(d) {
  let n = actual();
  if (n === laminas) { saltar(0); n = 0; }
  if (n === 0 && d < 0) { frenar(); saltar(laminas); n = laminas; }
  irA(n + d);
}
function programar() {
  clearTimeout(reloj);
  if (pausada || encima || !visible || document.hidden || arrastre) return;
  reloj = setTimeout(() => { mover(1); programar(); }, ESPERA);
}
let asentar = 0;
pista.addEventListener('scroll', () => {
  const texto = `${actual() % laminas + 1} / ${laminas}`;
  const cuenta = document.querySelector('.cuenta');
  if (cuenta.textContent !== texto) cuenta.textContent = texto;
  clearTimeout(asentar);
  asentar = setTimeout(() => { if (!cuadro && !arrastre && actual() === laminas) saltar(0); }, 150);
}, { passive: true });
flechas.forEach(f => f.addEventListener('click', () => { mover(Number(f.dataset.paso)); programar(); }));
pista.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); mover(e.key === 'ArrowRight' ? 1 : -1); programar(); }
});

function mostrarPausa() {
  pausa.classList.toggle('parada', pausada);
  const [es, en] = pausada ? ['Reanudar', 'Play'] : ['Pausar', 'Pause'];
  pausa.setAttribute('aria-label', traducir(es, en, document.documentElement.lang));
}
pausa.hidden = quieto;
pausa.addEventListener('click', () => { pausada = !pausada; mostrarPausa(); programar(); });
selector.addEventListener('change', mostrarPausa);
mostrarPausa();

// Espera mientras alguien usa los botones con el teclado, toca la pantalla o mira otra parte de la página.
const portada = document.querySelector('.portada');
portada.addEventListener('focusin', e => { encima = e.target.matches(':focus-visible'); programar(); });
portada.addEventListener('focusout', () => { encima = false; programar(); });
pista.addEventListener('touchstart', () => { frenar(); encima = true; programar(); }, { passive: true });
['touchend', 'touchcancel'].forEach(t => pista.addEventListener(t, () => { encima = false; programar(); }, { passive: true }));
pista.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { frenar(); programar(); } }, { passive: true });
document.addEventListener('visibilitychange', programar);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; programar(); }, { threshold: .4 }).observe(portada);
addEventListener('resize', () => { const n = actual() % laminas; frenar(); saltar(n); });

pista.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('a')) return;
  frenar();
  arrastre = { x: e.clientX, desde: pista.scrollLeft, n: actual() };
  pista.classList.add('arrastra');
  programar();
});
addEventListener('pointermove', e => {
  if (arrastre) pista.scrollTo({ left: arrastre.desde - (e.clientX - arrastre.x), behavior: 'instant' });
});
function soltar(e) {
  if (!arrastre) return;
  const d = e.clientX - arrastre.x, n = arrastre.n;
  arrastre = null;
  irA(Math.abs(d) > 60 ? Math.max(0, Math.min(laminas, n - Math.sign(d))) : n);
  pista.classList.remove('arrastra');
  programar();
}
addEventListener('pointerup', soltar);
addEventListener('pointercancel', soltar);

// Aparición suave de cada bloque al bajar
if (!quieto && 'IntersectionObserver' in window) {
  const ojo = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
    e.target.classList.add('visible');
    ojo.unobserve(e.target);
  }), { rootMargin: '0px 0px 5% 0px' });
  document.querySelectorAll('section:not(.portada) > h2, .bio-texto > p, .destacado > *, .discos > *, .grilla-videos > *, .integrantes > li, .galeria > a, .mapa > div, .contratar > div').forEach(el => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('revela');
    el.style.setProperty('--demora', `${[...el.parentElement.children].indexOf(el) % 4 * 70}ms`);
    ojo.observe(el);
  });
}

// Videos: se cargan al tocarlos. Con el archivo abierto sin servidor, YouTube no permite embeber y se abre su página.
document.querySelectorAll('.video').forEach(v => v.addEventListener('click', e => {
  if (location.protocol === 'file:' || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  const marco = document.createElement('iframe');
  marco.src = `https://www.youtube-nocookie.com/embed/${new URL(v.href).searchParams.get('v')}?autoplay=1&rel=0`;
  marco.title = v.querySelector('strong').textContent;
  marco.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
  marco.referrerPolicy = 'strict-origin-when-cross-origin';
  const caja = document.createElement('div');
  caja.className = 'video abierto';
  caja.append(marco, v.querySelector('strong'));
  v.replaceWith(caja);
  marco.focus();
}));

// La pintura chorrea al llegar a cada sección.
if (!quieto && 'IntersectionObserver' in window) {
  const gotea = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.remove('seca');
    gotea.unobserve(e.target);
  }), { rootMargin: '0px 0px -18% 0px' });
  document.querySelectorAll('section:not(.portada), footer').forEach(el => { el.classList.add('seca'); gotea.observe(el); });
}

// En pantallas táctiles no hay mouse: la foto toma color al llegar al medio de la pantalla.
if (matchMedia('(hover: none)').matches && 'IntersectionObserver' in window) {
  const color = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('a-color', e.isIntersecting)), { rootMargin: '-35% 0px -35% 0px' });
  document.querySelectorAll('.galeria a').forEach(a => color.observe(a));
}

// Instagram pesa mucho: se carga recién al acercarse a las publicaciones.
const publicaciones = document.querySelector('.publicaciones');
if (publicaciones) new IntersectionObserver((vistas, o) => {
  if (!vistas.some(v => v.isIntersecting)) return;
  o.disconnect();
  const s = document.createElement('script');
  s.src = 'https://www.instagram.com/embed.js';
  document.body.append(s);
}, { rootMargin: '1200px' }).observe(publicaciones);
