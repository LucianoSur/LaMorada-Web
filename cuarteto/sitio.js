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

// Portada deslizable: dedo o trackpad (nativo), mouse, flechas y teclado
const pista = document.querySelector('.pista');
const laminas = pista.children.length;
const flechas = [...document.querySelectorAll('.flecha')];
const suave = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
const actual = () => Math.round(pista.scrollLeft / pista.clientWidth);
const irA = n => pista.scrollTo({ left: Math.max(0, Math.min(laminas - 1, n)) * pista.clientWidth, behavior: suave });
function marcar() {
  const texto = `${actual() + 1} / ${laminas}`;
  const cuenta = document.querySelector('.cuenta');
  if (cuenta.textContent !== texto) cuenta.textContent = texto;
  flechas[0].disabled = actual() === 0;
  flechas[1].disabled = actual() === laminas - 1;
}
pista.addEventListener('scroll', marcar, { passive: true });
flechas.forEach(f => f.addEventListener('click', () => irA(actual() + Number(f.dataset.paso))));
pista.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); irA(actual() + (e.key === 'ArrowRight' ? 1 : -1)); }
});
let arrastre = null;
pista.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' && e.button === 0 && !e.target.closest('a')) arrastre = { x: e.clientX, desde: pista.scrollLeft, n: actual() };
});
addEventListener('pointermove', e => {
  if (!arrastre) return;
  pista.classList.add('arrastra');
  pista.scrollLeft = arrastre.desde - (e.clientX - arrastre.x);
});
function soltar(e) {
  if (!arrastre) return;
  const d = e.clientX - arrastre.x, n = arrastre.n;
  arrastre = null;
  irA(Math.abs(d) > 60 ? n - Math.sign(d) : n);
  setTimeout(() => pista.classList.remove('arrastra'), 500);
}
addEventListener('pointerup', soltar);
addEventListener('pointercancel', soltar);
marcar();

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
