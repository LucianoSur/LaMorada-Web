{
// Cada texto con dos idiomas va como [español, inglés].
const $ = id => document.getElementById(id);
let en = false;
const t = x => Array.isArray(x) ? x[en ? 1 : 0] : x;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CDN = 'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02';

// Discos, del más nuevo al más viejo según la fecha de salida en Spotify.
// foto = fondo donde aparece Ishtar; est = encuadre, definido en estilo.css.
const DISCOS = [
  { n: 'Milonga del Ángel', d: ['Cuarteto Extraordinario. Sencillo, 2026', 'Cuarteto Extraordinario. Single, 2026'], img: 'img/d-angel.webp', id: '7u36YJLWEHooc3busLzfJ7', foto: 'g-byn',
    frag: [['Milonga del Ángel', 'milonga-del-angel']], temas: ['Milonga del Ángel'] },
  { n: 'Oro y Gris', d: ['Gorriones. Álbum, 2026', 'Gorriones. Album, 2026'], img: CDN + '6baa7975b8a16e3a44f61a9a', id: '3uef8kBhKjtAXTWxg8C7d6', foto: 'g-gorriones',
    temas: ['En Esta Tarde Gris', 'A Quién Le Puede Importar', 'Gricel', 'Adiós Pampa Mía', 'Cuartito Azul', 'Tanguera', 'La Calesita', 'El Estrellero', 'Cristal', 'Una Lágrima Tuya', 'Oro y Gris', 'Uno'] },
  { n: 'Tema Otoñal', d: ['Cuarteto Extraordinario. Sencillo, 2025', 'Cuarteto Extraordinario. Single, 2025'], img: 'img/d-otonal.webp', id: '68cAdjZEBv0UUzGRycq2fm', foto: 'g-boina', est: 'foto boina',
    frag: [['Tema Otoñal', 'tema-otonal']], temas: ['Tema Otoñal'] },
  { n: 'Maleducado & Milonguero', d: ['Cuarteto Extraordinario. EP, 2024', 'Cuarteto Extraordinario. EP, 2024'], img: 'img/d-maleducado.webp', id: '5hxvl0EibG2kEtQdyH11KJ', foto: 'cuarteto', est: 'foto cuarteto',
    frag: [['Milonguero viejo', 'milonguero-viejo'], ['Canaro en París', 'canaro-en-paris']], temas: ['Canaro en París', 'Chuzas', 'Recuerdo Malevo', 'Milonguero viejo'] },
  { n: 'Last Tango in Paris', d: ['Romántica Milonguera. EP, 2024', 'Romántica Milonguera. EP, 2024'], img: CDN + '72a29f5032f661d5959516d0', id: '3yXQLcjScGjAu1UuQtVCwl', foto: 'e-perfil', est: 'retrato bajo',
    temas: ['Last Tango in Paris', 'Buscándote', 'Fuimos', 'Maipo', 'Sangre de mi sangre', 'Todo'] },
  { n: 'Jazz Caliente', d: ['Sentimental Syncopators. Álbum, 2023', 'Sentimental Syncopators. Album, 2023'], img: CDN + 'cce87c3a452c429ff2c273d5', id: '5uetp5dTKgACLGToqbDmDy', foto: 'hero', est: 'foto humo',
    temas: ['St. James Infirmary', 'How Big Can You Get?', 'Kickin’ The Gong Around', 'My Daddy Rocks Me', 'Do Your Duty', 'Superdixieland', 'Tain’t What You Do'] },
  { n: 'Bahía Blanca', d: ['Cuarteto Extraordinario. Sencillo, 2023', 'Cuarteto Extraordinario. Single, 2023'], img: 'img/d-bahia.webp', id: '4J2r8C4YT7Y7pVuXJBeUcW', foto: 'g-baile', temas: ['Bahía Blanca'] },
  { n: 'Cuarteto Extraordinario', d: ['Cuarteto Extraordinario. EP, 2023', 'Cuarteto Extraordinario. EP, 2023'], img: 'img/d-ep.webp', id: '45ciFEw97TLFfEI51f02E7', foto: 'contacto', est: 'foto solo',
    frag: [['Responso', 'responso']], temas: ['Felicia', 'Pavadita', 'A la gran muñeca', 'Milonga Milonguera', 'Responso'] },
  { n: 'Alma Vieja', d: ['Los Tangueros del Oeste. Álbum, 2021. Nominado al Latin Grammy', 'Los Tangueros del Oeste. Album, 2021. Latin Grammy nominee'], img: CDN + '20b9d4985052b6d4ab676625', id: '4U9jAgAWaDVagzytaJ2oVn', foto: 'g-dorado', est: 'foto dorado',
    temas: ['Reflexión', 'Alma Vieja', 'Bordoneo y 2020', 'El Rumbo de Mi Corazón', 'La Máscara', 'Milonga de los Muertos', 'La Historia de Zola Lapiz', 'Carreta Antigua', 'A Pampa Cortés', 'Un Bajo de Magia', 'El Bombero', 'El Torbellino', 'Zamba Zefardim'] },
];

// [título, datos, id de YouTube]
const VIDEOS = [
  [['En vivo en el CCK, con El Gauche', 'Live at the CCK, with El Gauche'], '2023', 'RFhWe5IDb0w'],
  ['A la gran muñeca, San Telmo', '2023', 'WG9mdhfJmWI'],
  [['Tema Otoñal, video oficial', 'Tema Otoñal, official video'], '2025', 'WH7RSXBL6tE'],
];

// Cada renglón suma una foto ancha y una angosta. Las de saco azul van salteadas.
const FOTOS = [
  ['hero', 'ancha der', ['Ishtar toca de perfil, entre humo y luz azul', 'Ishtar playing in profile, amid smoke and blue light']],
  ['e-violin', '', ['Ishtar de pie, con el violín en los brazos', 'Ishtar standing, holding his violin across his chest']],
  ['g-violin', '', ['Retrato de Ishtar con camisa turquesa y el violín en la mano', 'Portrait of Ishtar in a teal shirt, holding his violin']],
  ['g-contraluz', 'ancha', ['El cuarteto toca a contraluz en una calle empedrada', 'The quartet playing on a cobbled street, backlit']],
  ['e-tocando', '', ['Ishtar toca el violín, de saco azul a cuadros', 'Ishtar playing the violin in a blue checked jacket']],
  ['g-byn', 'ancha', ['Ishtar toca de pie bajo un foco, en blanco y negro', 'Ishtar standing under a spotlight, in black and white']],
  ['g-baile', 'ancha', ['Una pareja baila tango delante del cuarteto', 'A couple dancing tango in front of the quartet']],
  ['g-estudio', '', ['Ishtar en un estudio, agachado, con el violín apoyado delante', 'Ishtar crouching in a studio with his violin in front of him']],
  ['g-poncho', '', ['Ishtar, de poncho verde, toca junto al contrabajista', 'Ishtar in a green poncho, playing beside the double bassist']],
  ['g-gorriones-byn', 'ancha', ['Gorriones, en blanco y negro', 'Gorriones, in black and white']],
  ['e-perfil', '', ['Ishtar de costado, con el violín y el arco en la mano', 'Ishtar side-on, violin and bow in hand']],
  ['g-calle', 'ancha', ['Violín y contrabajo en una calle con banderines', 'Violin and double bass on a street with bunting']],
  ['g-ish', '', ['Retrato de Ishtar con el violín, en la calle', 'Portrait of Ishtar with his violin, outdoors']],
  ['g-gorriones', 'ancha', ['Los seis integrantes de Gorriones, de pie en un estudio', 'The six members of Gorriones standing in a studio']],
];


// Trofeos: [nombre, detalle, desde, hasta (0 = hoy, -1 = sin año de cierre confirmado)]
const TROFEOS = [
  { c: 'platino', n: ['Platino', 'Platinum'], g: ['Latin Grammy', 'Latin Grammy'], filas: [
    [['Nominado al Latin Grammy', 'Latin Grammy nominee'], ['Mejor álbum de tango por Alma Vieja, como violinista de Los Tangueros del Oeste', 'Best tango album for Alma Vieja, as violinist with Los Tangueros del Oeste'], 2022, 2022],
  ] },
  { c: 'oro', n: ['Oro', 'Gold'], g: ['Premios y becas', 'Awards and fellowships'], filas: [
    [['Primer premio, concurso de concierto', 'First prize, Concerto Competition'], ['Western Michigan University. Concierto para violín de Sibelius', 'Western Michigan University. Sibelius Violin Concerto'], 2012, 2012],
    [['Tercer premio, concurso de concierto', 'Third prize, Concerto Competition'], 'Western Michigan University', 2009, 2009],
    [['Beca Artist Scholar', 'Artist Scholar Fellowship'], 'Kalamazoo Symphony Orchestra', 2008, 2012],
    [['Becas Honors String Quartet y Music Alumni & Friends', 'Honors String Quartet and Music Alumni & Friends scholarships'], 'Western Michigan University', 2008, 2010],
    [['Tercer premio, concurso de concierto', 'Third prize, Concerto Competition'], 'Stetson University', 2006, 2006],
    [['Beca académica Sigma Nu', 'Sigma Nu Academic Scholarship'], '', 2006, 2008],
    [['Beca orquestal William E. Buckwitz', 'William E. Buckwitz Orchestral Scholarship'], 'Stetson University', 2004, 2008],
  ] },
  { c: 'plata', n: ['Plata', 'Silver'], g: ['Grupos, orquestas y festivales', 'Groups, orchestras and festivals'], filas: [
    ['Gorriones', ['Concertino del sexteto', 'Concertmaster of the sextet'], 2025, 0],
    ['Astillero', ['Violinista', 'Violinist'], 2024, 0],
    ['Cuarteto Extraordinario', ['Violinista y miembro fundador', 'Founding violinist'], 2022, 0],
    ['Alejandro Ziegler Tango Quartet', ['Violinista en las giras por Norteamérica', 'Violinist on North American tours'], 2018, -1],
    ['Redwood Tango Ensemble', ['Integrante', 'Ensemble member'], 2018, 2020],
    ['Monterey Symphony Orchestra', ['Violín de fila, California', 'Section violinist, California'], 2014, 2017],
    ['Who Hit John?', ['Banda acústica de folk y jazz, Kalamazoo. Cuatro discos', 'Acoustic folk and jazz band, Kalamazoo. Four albums'], 2011, 2014],
    ['Southwest Michigan Symphony Orchestra', ['Violín de fila', 'Section violinist'], 2009, 2013],
    ['Battle Creek Symphony Orchestra', ['Violín de fila, Michigan', 'Section violinist, Michigan'], 2009, 2013],
    ['Kalamazoo Symphony Orchestra', ['Violín de fila y Artist Scholar, Michigan', 'Section violinist and Artist Scholar, Michigan'], 2008, 2013],
    ['University Symphony Orchestra, WMU', ['Concertino, Michigan', 'Concertmaster, Michigan'], 2008, 2011],
    ['Schlern / Orfeo International Music Festival', ['Participante y asistente de oficina', 'Participant and office assistant'], 2004, 2012],
    ['Stetson University Symphony & Chamber Orchestra', ['Concertino. Giras por Italia, Alemania e Inglaterra, con una residencia en la finca del compositor William Walton', 'Concertmaster. Toured Italy, Germany and England, with a residency at the estate of composer Sir William Walton'], 2004, 2008],
  ] },
  { c: 'bronce', n: ['Bronce', 'Bronze'], g: ['Docencia y formación', 'Teaching and education'], filas: [
    [['Talleres internacionales de tango', 'International tango workshops'], ['Docente de violín, en Turquía, Países Bajos y Estados Unidos', 'Violin teacher, in Turkey, the Netherlands and the United States'], 2026, 2026],
    [['Orquesta Escuela de Tango Emilio Balcarce', 'Emilio Balcarce Tango School Orchestra'], ['Formación, Buenos Aires', 'Education, Buenos Aires'], 2022, 2022],
    ['Reeder Music Academy', ['Docente de violín y viola, Danville, California. 50 alumnos por semana', 'Violin and viola teacher, Danville, California. 50 students per week'], 2014, 2020],
    ['New Mozart School of Music', ['Docente de violín, Palo Alto, California', 'Violin teacher, Palo Alto, California'], 2015, 2017],
    ['VIBO Music Center', ['Docente de violín, San Francisco y San Bruno, California', 'Violin teacher, San Francisco and San Bruno, California'], 2014, 2016],
    ['Russo Music', ['Docente de violín, San Francisco, California', 'Violin teacher, San Francisco, California'], 2014, 2014],
    [['Maestría en interpretación de violín', 'Master of Music in Violin Performance'], 'Western Michigan University', 2008, 2012],
    [['Licenciatura en música', 'Bachelor of Music'], 'Stetson University, Florida', 2004, 2008],
    ['Stetson University Community School of the Arts', ['Docente de violín, Florida', 'Violin teacher, Florida'], 2004, 2008],
  ] },
];

// Íconos de las secciones, en una grilla de 24 x 24.
const ICONOS = {
  mas: '<g class="lleno"><rect x="2" y="2.500" width="5.200" height="5.200" rx="1.200"/><rect x="8.600" y="2.500" width="5.200" height="5.200" rx="1.200"/><rect x="15.200" y="2.500" width="5.200" height="5.200" rx="1.200"/><rect x="2" y="9.100" width="5.200" height="5.200" rx="1.200"/><rect x="2" y="15.700" width="5.200" height="5.200" rx="1.200"/></g><g class="violin" transform="translate(14.300 17) rotate(38)"><path d="M0-4.800C2.500-4.800 3.200-2.900 2.300-1.500 1.700-.6 1.900.1 2.700.9 4.400 2.700 3.400 6 0 6S-4.400 2.700-2.700.9C-1.900.1-1.700-.6-2.300-1.500-3.200-2.900-2.500-4.800 0-4.800z"/><path class="mango" d="M0 2.800V-10.600M-1.500-9.300H1.500M-1.500-7.900H1.500"/><circle cx="0" cy="-11" r=".9"/></g>',
  bio: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.5-4.500 3.500-6.500 7.500-6.500s7 2 7.500 6.500"/>',
  cuarteto: '<path d="M9 18V5.500l11-2V16"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>',
  clases: '<path d="M2.500 9.500L12 5l9.500 4.500L12 14zM6.500 11.500V16c1.500 1.500 3.500 2 5.500 2s4-.5 5.500-2v-4.500M21.500 9.500V15"/>',
  videos: '<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M10.500 9v6l5-3z"/>',
  fotos: '<path d="M3 8h4.500L9 5.500h6L16.500 8H21v11.500H3z"/><circle cx="12" cy="13.500" r="3.500"/>',
  trayectoria: '<path d="M7.500 4h9v6a4.500 4.500 0 0 1-9 0zM7.500 5.500h-4c0 4 1.500 5.500 4.500 5.500M16.500 5.500h4c0 4-1.500 5.500-4.500 5.500M12 14.500V18M8 20.500h8M9.500 20.500c0-1.500 1-2.500 2.500-2.500s2.500 1 2.500 2.500"/>',
  contacto: '<path d="M3 5.500h18v13H3zM3.500 6l8.500 7 8.500-7"/>',
};
const COPA = ICONOS.trayectoria;

// La fila del menú: portada, discos y secciones. fondo = [imagen, estilo].
const ITEMS = [
  { k: 'portada', n: ['Dos décadas de escenario', 'Two decades on stage'], img: 'img/t-ishtar.webp', fondo: ['img/portada.webp', 'retrato'] },
  ...DISCOS.map((d, i) => ({ k: 'disco-' + i, disco: d, n: d.n, img: d.img, fondo: [`img/${d.foto}.webp`, d.est || 'foto'] })),
  { k: 'cuarteto', n: ['Cuarteto', 'Quartet'], fondo: ['img/cuarteto.webp', 'foto cuarteto'] },
  { k: 'videos', n: 'Videos' },
  { k: 'fotos', n: ['Fotos', 'Photos'] },
  { k: 'mas', n: 'Ishtar', fondo: ['img/e-perfil.webp', 'retrato bajo entero tras'] },
  // Páginas agrupadas en la tarjeta del violín: no tienen tarjeta propia en la fila.
  { k: 'bio', sub: true, n: ['Biografía', 'Biography'], d: ['De lo sinfónico al tango', 'From the symphony to tango'], fondo: ['img/e-tocando.webp', 'retrato bajo sub'] },
  { k: 'clases', sub: true, n: ['Clases', 'Lessons'], d: ['Violín, presencial y online', 'Violin, in person and online'], fondo: ['img/e-violin.webp', 'retrato bajo sub entero'] },
  { k: 'trayectoria', sub: true, n: ['Trofeos', 'Trophies'], d: ['Trayectoria, premios y formación', 'Career, awards and education'] },
  { k: 'contacto', sub: true, n: ['Contacto', 'Contact'], d: ['Correo, WhatsApp e Instagram', 'Email, WhatsApp and Instagram'], fondo: ['img/contacto.webp', 'foto solo sub'] },
];
const MAS = ITEMS.findIndex(x => x.k === 'mas');
const tarjeta = i => ITEMS[i].sub ? MAS : i;
const lugar = k => k === 'discos' ? 1 : ITEMS.findIndex(x => x.k === k);

const TOCAR = '<path d="M19 15v18l15-9z"/>', PAUSA = '<path d="M17 15h5v18h-5zM26 15h5v18h-5z"/>';
const audio = new Audio();
audio.preload = 'none';
let actual = -1, sonando = '';

function pintarTemas() {
  for (const b of document.querySelectorAll('#d-temas button')) {
    const mio = b.dataset.f === sonando, suena = mio && !audio.paused;
    b.classList.toggle('sonando', suena);
    b.querySelector('svg').innerHTML = suena ? PAUSA : TOCAR;
    b.setAttribute('aria-label', (suena ? t(['Pausar ', 'Pause ']) : t(['Reproducir ', 'Play '])) + b.textContent.trim());
    b.style.setProperty('--p', mio && audio.duration ? audio.currentTime / audio.duration * 100 + '%' : '0%');
  }
}
for (const e of ['play', 'pause', 'timeupdate', 'ended']) audio.addEventListener(e, pintarTemas);
$('d-temas').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.f === sonando && !audio.paused) return audio.pause();
  if (b.dataset.f !== sonando) { sonando = b.dataset.f; audio.src = `audio/${sonando}.mp3`; }
  audio.play().catch(pintarTemas);
});

function reproductor(id, titulo) {
  // Cada reproductor se crea la primera vez que se elige su disco y después se conserva.
  let f = $('d-embed').querySelector(`[data-id="${id}"]`);
  if (!f) {
    f = document.createElement('iframe');
    f.dataset.id = id;
    f.title = `${titulo}, Spotify`;
    f.height = 354; // el alto en pantalla lo define estilo.css
    f.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    f.src = `https://open.spotify.com/embed/album/${id}?theme=0`;
    $('d-embed').append(f);
  }
  f.hidden = false;
}

function ponerFondo([src, estilo] = []) {
  for (const v of $('fondo').querySelectorAll('img')) {
    v.classList.remove('activo');
    setTimeout(() => v.remove(), 600);
  }
  if (!src) return;
  const im = new Image();
  im.alt = '';
  im.className = estilo;
  im.onload = () => im.classList.add('activo');
  $('fondo').prepend(im);
  im.src = src;
}

// Si una imagen no carga, se intenta dos veces más antes de sacarla.
document.addEventListener('error', e => {
  const im = e.target;
  if (im.tagName !== 'IMG' || !im.getAttribute('src')) return;
  const veces = +(im.dataset.veces || 0) + 1, src = im.src;
  im.dataset.veces = veces;
  if (veces > 2) return im.remove();
  setTimeout(() => { im.removeAttribute('src'); im.src = src; }, 500 * veces);
}, true);

const PANELES = [...document.querySelectorAll('.panel')];
let carga = 0;
function pintarDisco({ n, d, id, frag = [] }, espera) {
  $('d-titulo').textContent = n;
  $('d-datos').textContent = t(d);
  $('d-link').href = `https://open.spotify.com/album/${id}`;
  $('d-temas').innerHTML = frag.length ? `<small>${t(['Fragmentos de 45 segundos', '45-second excerpts'])}</small>` + frag.map(([x, f]) =>
    `<button type="button" data-f="${f}"><svg viewBox="0 0 48 48" aria-hidden="true"></svg><span>${esc(x)}</span></button>`).join('') : '';
  for (const x of $('d-embed').children) x.hidden = x.dataset.id !== id;
  // Al pasar el mouse, el reproductor espera un momento para no cargar todos los discos.
  if (espera) carga = setTimeout(() => reproductor(id, n), espera);
  else reproductor(id, n);
  pintarTemas();
}
function elegir(i, espera = 0) {
  const cambia = i !== actual, x = ITEMS[i], panel = $(x.disco ? 'disco' : x.k);
  actual = i;
  clearTimeout(carga);
  [...$('fila').children].forEach((b, k) => b.setAttribute('aria-pressed', k === tarjeta(i)));
  $('sub').hidden = !x.sub;
  for (const a of $('sub').children) a.toggleAttribute('data-activo', +a.dataset.i === i);
  const activa = $('sub').querySelector('[data-activo]');
  if (activa) $('sub').scrollLeft = activa.offsetLeft - $('sub').clientWidth / 2 + activa.offsetWidth / 2;
  for (const a of document.querySelectorAll('header nav a')) a.toggleAttribute('data-activo', i > 0 && (a.dataset.grupo === 'discos') === !!x.disco);
  if (x.disco) pintarDisco(x.disco, cambia ? espera : 0);
  if (!cambia) return;
  for (const p of PANELES) p.hidden = p !== panel;
  ponerFondo(x.fondo);
  panel.classList.remove('entra');
  void panel.offsetWidth;
  panel.classList.add('entra');
}
// Elegir y además centrar la tarjeta en la fila.
function ir(i, foco) {
  elegir(i);
  const fila = $('fila'), b = fila.children[tarjeta(i)];
  if (foco) b.focus({ preventScroll: true });
  fila.scrollTo({ left: b.offsetLeft - fila.clientWidth / 2 + 56, behavior: quieto ? 'auto' : 'smooth' });
}

$('fila').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) ir(+b.dataset.i);
});
// Las flechas recorren el menú, salvo que se esté usando otro control.
addEventListener('keydown', e => {
  const paso = { ArrowRight: 1, ArrowLeft: -1 }[e.key], a = document.activeElement;
  if (!paso || e.altKey || e.ctrlKey || e.metaKey || $('sitio').inert || document.querySelector('dialog[open]')) return;
  if (a !== document.body && !$('fila').contains(a)) return;
  e.preventDefault();
  ir((tarjeta(actual) + paso + MAS + 1) % (MAS + 1), true);
});
// Los enlaces internos (#bio, #discos) eligen la tarjeta en lugar de desplazar la página.
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.classList.contains('marca')) return;
  const i = lugar(a.hash.slice(1));
  if (i < 0) return;
  e.preventDefault();
  ir(i, true);
  scrollTo({ top: 0, behavior: 'instant' });
});
addEventListener('hashchange', () => { const i = lugar(location.hash.slice(1)); if (i >= 0) ir(i); });

// Con el mouse alcanza con pasar por encima. La pausa evita cambios al cruzar la fila.
function alPasar(fila, accion) {
  let reloj = 0, ultimo = null;
  fila.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const b = e.target.closest('button');
    if (b === ultimo) return;
    ultimo = b;
    clearTimeout(reloj);
    if (b && b.getAttribute('aria-pressed') !== 'true') reloj = setTimeout(() => accion(+b.dataset.i), 110);
  });
  fila.addEventListener('pointerleave', () => { clearTimeout(reloj); ultimo = null; });
}
alPasar($('fila'), i => elegir(i, 450));

// Videos: se reproducen en la misma página. Si se abre el archivo suelto o no se
// permiten reproductores, el botón lleva a YouTube.
let video = 0, sinVideo = !location.protocol.startsWith('http');
const poster = id => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
function elegirVideo(i) {
  video = i;
  const [titulo, anio, id] = VIDEOS[i];
  document.querySelectorAll('#v-lista button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  $('v-pantalla').innerHTML = `<a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener"><img src="${poster(id)}" alt="">
    <svg viewBox="0 0 48 48" aria-hidden="true">${TOCAR}</svg><span><b>${t(titulo)}</b><small>${t(['Reproducir video', 'Play video'])}, ${anio}</small></span></a>`;
}
$('v-pantalla').addEventListener('click', e => {
  if (sinVideo || !e.target.closest('a')) return;
  e.preventDefault();
  audio.pause();
  const [titulo, , id] = VIDEOS[video], f = document.createElement('iframe');
  f.title = t(titulo);
  f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
  f.allowFullscreen = true;
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&hl=${en ? 'en' : 'es'}`;
  $('v-pantalla').replaceChildren(f);
  f.focus();
});
$('v-lista').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) elegirVideo(+b.dataset.i);
});
// Un video en marcha no se corta por pasar el mouse: para cambiarlo hay que hacer clic.
alPasar($('v-lista'), i => { if (!$('v-pantalla').querySelector('iframe')) elegirVideo(i); });

// Donde la página no permite insertar otros sitios, quedan los botones a Spotify y YouTube.
document.addEventListener('securitypolicyviolation', e => {
  if (!/frame|child/.test(e.effectiveDirective)) return;
  $('disco').classList.add('sin-embed');
  sinVideo = true;
  if ($('v-pantalla').querySelector('iframe')) elegirVideo(video);
});

// Trofeos
let tipo = '';
const anios = (a, b) => b < 0 ? t(['Comenzó en ', 'Began in ']) + a : a === b ? a : `${a}–${b || t(['hoy', 'now'])}`;
function filtrar(c) {
  tipo = c;
  for (const b of $('tipos').children) b.setAttribute('aria-pressed', b.dataset.c === c);
  for (const g of $('trofeos').children) g.hidden = !!c && g.dataset.c !== c;
}
function pintarTrofeos() {
  const copa = '<svg viewBox="0 0 24 24" aria-hidden="true">' + COPA + '</svg>';
  $('nivel').textContent = new Date().getFullYear() - 2004;
  $('tipos').innerHTML = `<button type="button" data-c="">${t(['Todos', 'All'])} <b>${TROFEOS.reduce((s, g) => s + g.filas.length, 0)}</b></button>` +
    TROFEOS.map(g => `<button type="button" class="${g.c}" data-c="${g.c}">${copa}${t(g.n)} <b>${g.filas.length}</b></button>`).join('');
  $('trofeos').innerHTML = TROFEOS.map((g, k) => `<div class="grupo ${g.c}" data-c="${g.c}"><h3>${t(g.g)}</h3><ul>${g.filas.map(([n, d, a, b], i) =>
    `<li id="trofeo-${k}-${i}" tabindex="-1">${copa}<div><b>${esc(t(n))}</b>${d ? `<small>${esc(t(d))}</small>` : ''}</div><span>${anios(a, b)}</span></li>`).join('')}</ul></div>`).join('');
  filtrar(tipo);
}
$('tipos').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) filtrar(b.dataset.c);
});

// Buscador: ignora mayúsculas y acentos.
const llano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/’/g, "'").toLowerCase();
let hallados = [];
function indice() {
  const todo = [];
  ITEMS.forEach((x, i) => {
    if (!i || i === MAS) return;
    todo.push({ n: t(x.n), d: x.disco ? t(x.disco.d) : t(x.d || ['Sección', 'Section']), ir: () => ir(i, true) });
  });
  DISCOS.forEach((d, i) => d.temas.forEach(n => todo.push({ n, d: t(['Tema de ', 'Track on ']) + d.n, ir: () => ir(i + 1, true) })));
  VIDEOS.forEach(([n, a], i) => todo.push({ n: t(n), d: `Video, ${a}`, ir: () => { ir(lugar('videos')); elegirVideo(i); $('v-pantalla').querySelector('a').focus(); } }));
  TROFEOS.forEach((g, k) => g.filas.forEach(([n, d, a, b], i) => todo.push({ n: t(n), d: [t(d), anios(a, b)].filter(Boolean).join(', '), ir: () => {
    ir(lugar('trayectoria'));
    filtrar('');
    const f = $(`trofeo-${k}-${i}`);
    f.focus({ preventScroll: true });
    f.scrollIntoView({ block: 'center', behavior: 'instant' });
  } })));
  return todo;
}
function buscar() {
  const partes = llano($('consulta').value).split(/\s+/).filter(Boolean);
  hallados = partes.length
    ? indice().map(x => [x, partes.every(p => llano(x.n).includes(p)) ? 0 : partes.every(p => llano(x.n + ' ' + x.d).includes(p)) ? 1 : 2])
      .filter(x => x[1] < 2).sort((a, b) => a[1] - b[1]).map(x => x[0]).slice(0, 12)
    : indice().slice(DISCOS.length, ITEMS.length - 2);
  $('hallazgos').innerHTML = hallados.length
    ? `<ul>${hallados.map((x, i) => `<li><button type="button" data-i="${i}"><b>${esc(x.n)}</b><small>${esc(x.d)}</small></button></li>`).join('')}</ul>`
    : `<p>${t(['No hay resultados. Probá con otro disco, tema o grupo.', 'No results. Try another record, track or group.'])}</p>`;
}
function abrirHallazgo(i) {
  if (!hallados[i]) return;
  $('buscar').close();
  scrollTo({ top: 0, behavior: 'instant' });
  hallados[i].ir();
}
$('ir-buscar').onclick = () => { $('consulta').value = ''; buscar(); $('buscar').showModal(); $('consulta').focus(); };
$('consulta').oninput = buscar;
$('consulta').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); abrirHallazgo(0); } };
$('hallazgos').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) abrirHallazgo(+b.dataset.i);
});

// Ajustes. La tuerca se dibuja con ocho dientes.
$('tuerca').setAttribute('d', Array.from({ length: 32 }, (_, i) => {
  const a = (i - .5) * Math.PI / 16, r = i % 4 < 2 ? 9.6 : 7.2;
  return (i ? 'L' : 'M') + (12 + r * Math.cos(a)).toFixed(2) + ' ' + (12 + r * Math.sin(a)).toFixed(2);
}).join('') + 'z');
$('ir-ajustes').onclick = () => $('ajustes').showModal();
for (const d of document.querySelectorAll('.hoja')) d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-cerrar]')) d.close(); });

function hora() {
  const h = new Date();
  $('hora').textContent = String(h.getHours()).padStart(2, '0') + ':' + String(h.getMinutes()).padStart(2, '0');
}
hora();
setInterval(hora, 5000);

function dibujar() {
  $('fila').innerHTML = ITEMS.slice(0, MAS + 1).map((x, i) => x.img
    ? `<button type="button" data-i="${i}" aria-label="${esc(t(x.n))}"><span>${esc(t(x.n))}</span><img src="${x.img}" alt="" draggable="false"></button>`
    : `<button type="button" class="seccion" ${i === MAS ? "data-violin" : ""} data-i="${i}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONOS[x.k]}</svg><small>${t(x.n)}</small></button>`).join('');
  const subs = ITEMS.map((x, i) => [x, i]).filter(([x]) => x.sub);
  $('sub').innerHTML = subs.map(([x, i]) => `<a href="#${x.k}" data-i="${i}">${t(x.n)}</a>`).join('');
  $('paginas').innerHTML = subs.map(([x]) => `<a href="#${x.k}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONOS[x.k]}</svg><b>${t(x.n)}</b><small>${t(x.d)}</small></a>`).join('');
  $('v-lista').innerHTML = VIDEOS.map(([n, a, id], i) => `<button type="button" data-i="${i}">
    <i><img src="${poster(id)}" alt=""></i><span><b>${t(n)}</b><small>YouTube, ${a}</small></span></button>`).join('');
  if (!$('v-pantalla').querySelector('iframe')) elegirVideo(video);
  else [...$('v-lista').children].forEach((b, k) => b.setAttribute('aria-pressed', k === video));
  $('galeria').innerHTML = FOTOS.map(([f, c, alt], i) =>
    `<button type="button" class="${c}" data-i="${i}"><img src="img/${f}.webp" loading="lazy" alt="${t(alt)}"></button>`).join('');
  if (centro) { centro.disconnect(); for (const b of $('galeria').children) centro.observe(b); }
  pintarTrofeos();
  elegir(Math.max(actual, 0));
}

// Entrada: se abre deslizando hacia arriba, con la rueda, el teclado o el botón.
const inicio = $('inicio'), raiz = document.documentElement;
let desde = null, cerrando = 0;
// Al entrar, el polvo dorado pasa de la pantalla de inicio al fondo del menú.
function ocultarInicio() {
  inicio.hidden = true;
  $('fondo').append(lienzo);
}
function bloquear() {
  clearTimeout(cerrando);
  scrollTo({ top: 0, behavior: 'instant' });
  inicio.hidden = false;
  inicio.append(lienzo);
  inicio.style.transform = '';
  $('sitio').inert = true;
  raiz.classList.add('entrada');
  $('entrar').focus({ preventScroll: true });
}
function abrir() {
  if (!raiz.classList.contains('entrada')) return;
  raiz.classList.remove('entrada', 'asoma');
  $('sitio').inert = false;
  inicio.classList.add('suelta');
  inicio.style.transform = 'translateY(-102%)';
  cerrando = setTimeout(ocultarInicio, quieto ? 0 : 520);
  $('fila').children[tarjeta(actual)].focus({ preventScroll: true, focusVisible: false });
}
inicio.addEventListener('pointerdown', e => {
  if (e.button) return;
  desde = { y: e.clientY, ms: e.timeStamp, mueve: false };
});
addEventListener('pointermove', e => {
  if (!desde) return;
  const dy = Math.min(0, e.clientY - desde.y);
  if (!desde.mueve && dy > -6) return;
  desde.mueve = true;
  raiz.classList.toggle('asoma', raiz.classList.contains('entrada'));
  inicio.classList.remove('suelta');
  inicio.style.transform = `translateY(${dy}px)`;
});
function soltar(e) {
  if (!desde) return;
  const dy = e.clientY - desde.y, vel = dy / Math.max(1, e.timeStamp - desde.ms);
  const { mueve } = desde;
  desde = null;
  if (!mueve) return;
  if (dy < -innerHeight * .16 || vel < -.45) return abrir();
  inicio.classList.add('suelta');
  inicio.style.transform = '';
  raiz.classList.remove('asoma');
}
addEventListener('pointerup', soltar);
addEventListener('pointercancel', soltar);
inicio.addEventListener('wheel', e => { if (e.deltaY > 0) abrir(); }, { passive: true });
$('entrar').onclick = abrir;
addEventListener('keydown', e => {
  if (raiz.classList.contains('entrada') && /^(ArrowUp|ArrowDown|PageDown|Enter| )$/.test(e.key)) { e.preventDefault(); abrir(); }
});
document.querySelector('.marca').onclick = e => { e.preventDefault(); bloquear(); };

// Arriba de todo, la barra es transparente.
const alto = () => raiz.classList.toggle('arriba', scrollY < 24);
addEventListener('scroll', alto, { passive: true });
alto();

// Polvo dorado de la portada: se detiene fuera de pantalla y no corre con movimiento reducido.
// La galería está en blanco y negro y toma color con el mouse. En pantallas táctiles,
// toma color la foto que pasa por el centro.
const centro = matchMedia('(hover: none)').matches && new IntersectionObserver(v => {
  for (const x of v) x.target.classList.toggle('color', x.isIntersecting);
}, { rootMargin: '-42% 0px -42% 0px' });

const lienzo = $('polvo'), c2 = lienzo.getContext('2d');
let motas = [], visible = false, cuadro = 0;
function medir() {
  const k = Math.min(devicePixelRatio || 1, 2);
  lienzo.width = lienzo.clientWidth * k;
  lienzo.height = lienzo.clientHeight * k;
  motas = Array.from({ length: lienzo.clientWidth < 760 ? 36 : 80 }, () => ({
    x: Math.random(), y: Math.random(), r: (.5 + Math.random() ** 3 * 2.4) * k,
    v: .00012 + Math.random() * .00035, f: Math.random() * 6.28,
  }));
  polvo(0);
}
function polvo(ms) {
  c2.clearRect(0, 0, lienzo.width, lienzo.height);
  c2.fillStyle = '#ecd08f';
  for (const m of motas) {
    m.y -= m.v;
    if (m.y < -.02) m.y = 1.02;
    c2.globalAlpha = .18 + .4 * (1 + Math.sin(ms / 1400 + m.f)) / 2;
    c2.beginPath();
    c2.arc((m.x + Math.sin(ms / 5200 + m.f) * .012) * lienzo.width, m.y * lienzo.height, m.r, 0, 6.29);
    c2.fill();
  }
}
function girar(ms) { polvo(ms); cuadro = visible ? requestAnimationFrame(girar) : 0; }
const tam = new ResizeObserver(medir);
tam.observe(lienzo);
if (!quieto) {
  const ojo = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !cuadro) cuadro = requestAnimationFrame(girar);
  });
  ojo.observe(lienzo);
}


let foto = 0;
const visor = $('visor');
function ver(i) {
  foto = (i + FOTOS.length) % FOTOS.length;
  $('visor-foto').src = `img/${FOTOS[foto][0]}.webp`;
  $('visor-foto').alt = t(FOTOS[foto][2]);
}
$('galeria').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) { ver(+b.dataset.i); visor.showModal(); }
});
$('ant').onclick = () => ver(foto - 1);
$('sig').onclick = () => ver(foto + 1);
$('cerrar').onclick = () => visor.close();
visor.addEventListener('click', e => { if (e.target === visor) visor.close(); });
visor.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') ver(foto - 1);
  if (e.key === 'ArrowRight') ver(foto + 1);
});


// Idioma: el español está en el HTML y el inglés en data-en, data-en-alt y data-en-aria-label.
const TRAD = [];
for (const el of document.querySelectorAll('[data-en]')) TRAD.push([v => el.textContent = v, el.textContent, el.dataset.en]);
for (const a of ['alt', 'aria-label'])
  for (const el of document.querySelectorAll(`[data-en-${a}]`)) TRAD.push([v => el.setAttribute(a, v), el.getAttribute(a), el.getAttribute('data-en-' + a)]);
for (const el of document.querySelectorAll('[data-en-href]')) TRAD.push([v => el.href = v, el.href, el.dataset.enHref]);
function idioma(ingles) {
  en = ingles;
  raiz.lang = en ? 'en' : 'es';
  for (const [poner, es, ing] of TRAD) poner(en ? ing : es);
  for (const b of $('idiomas').children) b.setAttribute('aria-pressed', (b.dataset.l === 'en') === en);
  dibujar();
}
$('idiomas').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  idioma(b.dataset.l === 'en');
  try { localStorage.setItem('idioma', b.dataset.l); } catch {}
});
let guardado = null;
try { guardado = localStorage.getItem('idioma'); } catch {}
// Sin elección previa, el idioma del navegador (español para los buscadores).
if (!guardado) guardado = /bot|crawl|spider|slurp/i.test(navigator.userAgent) || /^es/i.test(navigator.language) ? 'es' : 'en';
idioma(guardado === 'en');
// Un enlace directo a una sección (#contacto) entra sin pasar por la pantalla de inicio.
if (lugar(location.hash.slice(1)) > 0) { ocultarInicio(); ir(lugar(location.hash.slice(1))); scrollTo(0, 0); }
else bloquear();

$('copiar').onclick = async () => {
  const b = $('copiar');
  try {
    await navigator.clipboard.writeText('ishtar.d.hernandez@gmail.com');
    b.textContent = t(['Correo copiado', 'Email copied']);
  } catch {
    getSelection().selectAllChildren($('correo'));
    b.textContent = t(['Correo seleccionado', 'Email selected']);
  }
  setTimeout(() => b.textContent = t(['Copiar correo', 'Copy email']), 2500);
};
}

