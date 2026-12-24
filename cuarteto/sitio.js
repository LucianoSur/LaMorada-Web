// Copia de la primera lámina al final, para que la portada dé la vuelta sin rebobinar.
// Va antes de juntar los textos, así también se traduce.
const pista = document.querySelector('.pista');
const laminas = pista.children.length;
const copia = pista.firstElementChild.cloneNode(true);
copia.setAttribute('aria-hidden', 'true');
copia.inert = true;
pista.append(copia);
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;

// Idioma: el español está en el HTML y el inglés en los atributos data-en.
const boton = document.querySelector('.idioma');
const textos = [...document.querySelectorAll('[data-en]')].map(el => ({ el, es: el.textContent, en: el.dataset.en }));
const atributos = ['alt', 'aria-label', 'title'].flatMap(a =>
  [...document.querySelectorAll(`[data-en-${a}]`)].map(el => ({ el, a, es: el.getAttribute(a), en: el.getAttribute(`data-en-${a}`) })));
const titulos = { es: document.title, en: 'Cuarteto Extraordinario | Tango from Buenos Aires' };

function ponerIdioma(idioma) {
  document.documentElement.lang = idioma;
  document.title = titulos[idioma];
  textos.forEach(t => { t.el.textContent = t[idioma]; });
  atributos.forEach(t => t.el.setAttribute(t.a, t[idioma]));
  boton.textContent = idioma === 'es' ? 'English' : 'Español';
  boton.lang = idioma === 'es' ? 'en' : 'es';
}
boton.addEventListener('click', () => {
  const nuevo = document.documentElement.lang === 'es' ? 'en' : 'es';
  ponerIdioma(nuevo);
  try { localStorage.setItem('idioma', nuevo); } catch {}
});
// ?lang=en permite mandar el link directo en inglés.
let guardado = null;
try { guardado = localStorage.getItem('idioma'); } catch {}
const pedido = new URLSearchParams(location.search).get('lang') || guardado || (/^es/i.test(navigator.language) ? 'es' : 'en');
if (pedido === 'en') ponerIdioma('en');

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
  const en = document.documentElement.lang === 'en';
  pausa.setAttribute('aria-label', pausada ? (en ? 'Play' : 'Reanudar') : (en ? 'Pause' : 'Pausar'));
}
pausa.hidden = quieto;
pausa.addEventListener('click', () => { pausada = !pausada; mostrarPausa(); programar(); });
boton.addEventListener('click', mostrarPausa);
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
