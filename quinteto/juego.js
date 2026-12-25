(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const cuerpo = document.body, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const ALTO = { pieza: 844, musica: 844, fotos: 844, nosotros: 717, contacto: 844, balcon: 844 };
let escena = 'pieza', noche = false, sonando = false;

/* ---------- Sonido: todo sintetizado, no hay archivos de audio ---------- */
let ac, salida, ambiente, ruidoBuf, conSonido = true;
function audio() {
  if (ac) return;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ac = new AC(); salida = ac.createGain(); salida.connect(ac.destination);
  ambiente = ac.createGain(); ambiente.gain.value = 0; ambiente.connect(salida);
  ruidoBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const aire = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  aire.buffer = ruidoBuf; aire.loop = true; f.type = 'lowpass'; f.frequency.value = 330; g.gain.value = .07;
  aire.connect(f).connect(g).connect(ambiente); aire.start();
  setInterval(bichos, 1500); nivelar();
}
function nivelar() { if (ac) ambiente.gain.setTargetAtTime(sonando ? 0 : 1, ac.currentTime, .5); }
function tono(f0, f1, dur, vol, tipo = 'sine', cuando = 0, destino = salida) {
  if (!ac) return; const t = ac.currentTime + cuando, o = ac.createOscillator(), g = ac.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.02, dur / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(destino); o.start(t); o.stop(t + dur + .05);
}
function ruido(frec, dur, vol, tipo = 'bandpass', cuando = 0, q = 1) {
  if (!ac) return; const t = ac.currentTime + cuando, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = ruidoBuf; f.type = tipo; f.frequency.value = frec; f.Q.value = q;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f).connect(g).connect(salida); s.start(t, Math.random()); s.stop(t + dur + .05);
}
function cuerda(frec, cuando = 0, vol = .3) {
  if (!ac) return; const sr = ac.sampleRate, n = Math.round(sr / frec), b = ac.createBuffer(1, sr * 2, sr), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  for (let i = n; i < d.length; i++) d[i] = .4975 * (d[i - n] + d[i - n + 1]);
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g).connect(salida); s.start(ac.currentTime + cuando);
}
function bichos() {
  if (document.hidden || sonando || !conSonido) return;
  if (noche) { for (let i = 0; i < 4; i++) tono(4300, 4200, .05, .012, 'sine', i * .075, ambiente); }
  else if (Math.random() < .3) { const f = 2300 + Math.random() * 1300; for (let i = 0; i < 3; i++) tono(f, f * 1.25, .09, .02, 'sine', i * .14, ambiente); }
}
const son = {
  clic: () => ruido(1700, .05, .25), paso: () => { ruido(150, .16, .5, 'lowpass'); ruido(140, .16, .45, 'lowpass', .24); },
  puaa: () => { ruido(900, .12, .3); for (let i = 0; i < 9; i++) ruido(3500, .02, .12, 'bandpass', .15 + Math.random()); },
  guitarra: () => [110, 164.8, 220, 261.6, 329.6, 440].forEach((f, i) => cuerda(f, i * .045, .22)),
  gato: () => { tono(480, 760, .2, .12, 'sawtooth'); tono(760, 420, .42, .1, 'sawtooth', .18); },
  ronroneo: () => { for (let i = 0; i < 34; i++) ruido(110, .035, .5, 'lowpass', i * .042); },
  mate: () => { for (let i = 0; i < 9; i++) ruido(500 + i * 90, .07, .22, 'bandpass', i * .06, 5); },
  copa: () => { tono(1900, 1880, 1.1, .1); tono(2870, 2850, .8, .05); },
  golpe: () => { tono(130, 45, .2, .6); ruido(700, .07, .4); tono(130, 45, .2, .5, 'sine', .22); ruido(700, .07, .35, 'bandpass', .22); },
  tela: () => ruido(2400, .28, .12), heladera: () => { tono(90, 60, .12, .4); tono(58, 57, 1.6, .16, 'triangle', .1); },
  cafe: () => ruido(4200, 1.1, .1, 'highpass'), chapa: () => { tono(820, 800, .5, .12, 'triangle'); tono(1370, 1340, .35, .07, 'triangle'); },
  campana: () => [0, 1.1].forEach(c => { tono(392, 390, 2.4, .16, 'sine', c); tono(938, 934, 1.6, .07, 'sine', c); tono(1176, 1170, 1, .04, 'sine', c); }),
  bocina: () => { [0, .22].forEach(c => { tono(392, 390, .14, .05, 'square', c); tono(494, 492, .14, .04, 'square', c); }); },
  puerta: () => tono(310, 520, .5, .035, 'sawtooth'), llave: () => { ruido(2600, .03, .5); ruido(1500, .03, .4, 'bandpass', .06); },
  cama: () => { ruido(400, .3, .35, 'lowpass'); tono(210, 160, .22, .04, 'sawtooth', .05); },
  premio: () => [220, 261.6, 329.6, 440, 523.3, 659.3].forEach((f, i) => cuerda(f, i * .11, .28)),
};
const suena = n => { if (conSonido && ac && son[n]) son[n](); };

/* ---------- Cartel de diálogo ---------- */
const dialogo = $('.dialogo'); let relojDialogo;
function decir(t, ms) {
  clearTimeout(relojDialogo); dialogo.textContent = t; dialogo.classList.add('on');
  relojDialogo = setTimeout(() => dialogo.classList.remove('on'), ms || 2200 + t.length * 45);
}

/* ---------- Secretos ---------- */
const FRASES = {
  gato: { son: ['ronroneo', 'gato'], dia: ['Ronronea en dos por cuatro.', 'No lo despiertes: anoche volvió tarde.'], noche: ['Se fue a la baranda a escuchar qué suena en la cuadra.', 'Desde ahí vigila las dos veredas.'] },
  mate: { son: ['mate', 'copa'], dia: ['Todavía está caliente. Un cebador atento nunca lo deja lavar.', 'Agua a ochenta grados y sin apuro.'], noche: ['De noche el mate le deja el lugar al tinto.', 'Hay dos copas servidas. Una es tuya.'] },
  guitarra: { son: ['guitarra'], dia: ['Un la menor, para empezar.', 'En el quinteto hay dos guitarras: Alonso Ortiz y Guido Arce.'], noche: ['Bajito, que los vecinos duermen.'] },
  guantes: { son: ['golpe'], dia: ['Uno, dos. El compás también se entrena.', 'Rojos, como corresponde.'], noche: ['A esta hora ya no pelea nadie.'] },
  percha: { son: ['tela'], dia: ['La campera de cuero: lista para la milonga o para el colectivo.'], noche: ['Si vas a salir, llevate el abrigo.'] },
  heladera: { son: ['heladera'], dia: ['Medio limón, soda y un frasco sin etiqueta.', 'El frasco sigue sin etiqueta.'], noche: ['La única luz de la madrugada.'] },
  cafetera: { son: ['cafe'], dia: ['Café para el ensayo de la tarde.'], noche: ['¿Café a esta hora? Entonces hay milonga.'] },
  campanario: { son: ['campana'], dia: ['Da la hora cuando se acuerda.'], noche: ['A esta hora las campanas también descansan. Bueno, casi.'] },
  pegatina: { son: ['tela'], dia: ['A la mañana la pared amanece empapelada.'], noche: ['Engrudo, escoba y a la próxima esquina.', 'Así se avisa que hay tango: pared por pared.'] },
  malvones: { son: ['mate'], dia: ['Los malvones se riegan a la mañana, antes del ensayo.'], noche: ['De noche no se riegan. Pero se les puede cantar.'] },
  balcon: { son: ['bocina'], dia: ['Entra el ruido de la calle. Algún vecino está cantando.'], noche: ['La ciudad afina bajito.'] },
  cartel: { son: ['chapa'], dia: ['Otro. Quinteto. De tango. No hay mucho más que explicar.'], noche: ['El fileteado se lee hasta con la luz apagada.'] },
};
const TOTAL = Object.keys(FRASES).length, vueltas = {};
let hallados; try { hallados = new Set(JSON.parse(localStorage.o5dt || '[]').filter(k => FRASES[k])); } catch { hallados = new Set(); }
const contar = () => { $('#cuenta').textContent = `${hallados.size}/${TOTAL}`; };
function secreto(k) {
  // En los primeros planos el gato y el mate siguen en su lugar aunque sea de noche
  const f = FRASES[k], esNoche = (k === 'gato' && escena === 'balcon') || (noche && (escena === 'pieza' || !['gato', 'mate'].includes(k))), l = esNoche ? f.noche : f.dia; vueltas[k] = (vueltas[k] ?? -1) + 1;
  suena(esNoche && f.son[1] ? f.son[1] : f.son[0]); decir(l[vueltas[k] % l.length]);
  if (hallados.has(k)) return;
  hallados.add(k); contar(); try { localStorage.o5dt = JSON.stringify([...hallados]); } catch {}
  if (hallados.size === TOTAL) setTimeout(() => { cuerpo.classList.add('es-milonga'); suena('premio'); decir('Encontraste todo. Se corrieron los muebles: esto ya es una milonga.', 7000); }, 2600);
}

/* ---------- Mapa de objetos. Coordenadas sobre una imagen de 1500 px de ancho ---------- */
const cuarteto = () => { suena('tela'); window.open('../cuarteto/', '_blank', 'noopener'); };
const caja = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
const MAPA = {
  pieza: [
    { n: 'Música', a: () => ir('musica'), b: 'p-musica', id: 'musica', t: 'Música', en: [400, 330], p: [[290, 440], [300, 375], [350, 385], [380, 350], [425, 350], [450, 340], [495, 345], [515, 390], [572, 478], [565, 510], [520, 522], [345, 556], [293, 520]] },
    { n: 'Discos del estante: música', a: () => ir('musica'), b: 'p-estante', t: 'Música', p: [[300, 268], [425, 232], [436, 330], [304, 372]] },
    { n: 'Fotos', a: () => ir('fotos'), b: 'p-fotos', id: 'fotos', t: 'Fotos', p: [[518, 192], [553, 172], [612, 160], [656, 158], [668, 250], [612, 268], [548, 285], [524, 288]] },
    { n: 'Almanaque: agenda', a: agenda, b: 'p-agenda', t: 'Agenda', p: [[476, 242], [513, 230], [517, 306], [482, 320]] },
    { n: 'Contacto', a: () => ir('contacto'), b: 'p-contacto', id: 'contacto', t: 'Contacto', en: [625, 250], p: [[498, 375], [540, 300], [636, 270], [658, 262], [715, 278], [748, 322], [748, 475], [665, 475], [588, 425], [588, 478], [530, 462], [515, 400]] },
    { n: 'Sobre nosotros', a: () => ir('nosotros'), b: 'p-nosotros', id: 'nosotros', t: 'Sobre nosotros', en: [640, 512], p: [[482, 575], [505, 540], [592, 538], [668, 545], [715, 525], [824, 562], [806, 628], [790, 708], [712, 742], [492, 645]] },
    { n: 'Cama', a: dormir, cama: 1, b: 'p-cama', id: 'cama', t: 'Dormir', en: [1040, 335], p: [[862, 485], [905, 425], [1000, 395], [1045, 350], [1168, 385], [1182, 485], [1052, 566], [985, 545], [885, 508]] },
    { n: 'Balcón', a: () => { suena('puerta'); ir('balcon'); }, b: 'p-balcon', id: 'balcon', t: 'Balcón', en: [918, 112], p: [[846, 188], [890, 135], [996, 150], [985, 340], [950, 390], [888, 375], [848, 386]] },
    { k: 'gato', b: 'p-gato', n: 'Gato', de: 'dia', p: caja(802, 402, 874, 442) },
    { k: 'gato', b: 'n-gato', n: 'Gato en la baranda', de: 'noche', p: caja(918, 216, 955, 262) },
    { k: 'mate', b: 'p-mate', n: 'Mate', de: 'dia', p: caja(743, 512, 800, 574) },
    { k: 'mate', b: 'n-vino', n: 'Vino', de: 'noche', p: caja(724, 498, 796, 580) },
    { k: 'guitarra', b: 'p-guitarra', n: 'Guitarra', p: [[948, 450], [970, 458], [952, 545], [935, 592], [895, 580], [905, 525], [930, 515]] },
    { k: 'guantes', b: 'p-guantes', n: 'Guantes de box', p: caja(1000, 224, 1044, 320) },
    { k: 'percha', b: 'p-percha', n: 'Perchero', p: [[1205, 284], [1250, 286], [1254, 430], [1215, 524], [1172, 505], [1168, 350]] },
    { k: 'heladera', b: 'p-heladera', n: 'Heladera', p: [[768, 286], [812, 268], [842, 284], [840, 368], [792, 384]] },
    { k: 'cafetera', b: 'p-cafetera', n: 'Cafetera', p: caja(764, 228, 812, 278) },
    { k: 'cartel', b: 'p-cartel', n: 'Cartel', p: [[812, 133], [861, 146], [861, 186], [812, 175]] },
    { n: 'Cajón de discos: web del Cuarteto Extraordinario', a: cuarteto, b: 'p-cajon', t: 'Cuarteto Extraordinario', en: [535, 540], p: [[498, 475], [501, 466], [531, 453], [557, 462], [570, 477], [572, 507], [537, 520], [499, 505]] },
    { n: 'Discos del mueble: web del Cuarteto Extraordinario', a: cuarteto, b: 'p-abajo', t: 'Cuarteto Extraordinario', en: [421, 520], p: [[392, 458], [450, 440], [451, 482], [397, 502]] },
  ],
  musica: [
    { n: 'Tocadiscos: poner o parar el disco', a: tocar, b: 'm-tocadiscos', t: 'Poner o parar el disco', p: [[528, 440], [568, 295], [810, 270], [825, 300], [790, 425], [875, 470], [872, 500], [628, 545], [538, 480]] },
    { n: 'Disco Felicidad', a: () => poner('felicidad'), b: 'm-felicidad', t: 'Felicidad', en: [432, 288], p: [[345, 126], [506, 111], [518, 255], [360, 274]] },
    { n: 'Disco Milongueras pretensiones', a: () => poner('milongueras'), b: 'm-milongueras', t: 'Milongueras pretensiones', en: [618, 266], p: [[530, 110], [598, 104], [612, 138], [688, 140], [692, 235], [543, 253]] },
    { n: 'Computadora: contacto', a: () => ir('contacto'), b: 'm-pc', t: 'Contacto', en: [1420, 392], p: [[1350, 176], [1500, 155], [1500, 375], [1352, 355]] },
    { n: 'Cajón de discos: web del Cuarteto Extraordinario', a: cuarteto, b: 'm-cajon', t: 'Cuarteto Extraordinario', en: [1180, 790], p: [[1042, 730], [1060, 700], [1190, 672], [1316, 770], [1310, 844], [1045, 844]] },
    { n: 'Discos del mueble: web del Cuarteto Extraordinario', a: cuarteto, b: 'm-abajo', t: 'Cuarteto Extraordinario', en: [755, 700], p: [[628, 638], [690, 622], [765, 610], [880, 590], [882, 726], [640, 784]] },
  ],
  fotos: [{ n: 'Discos: música', a: () => ir('musica'), b: 'f-equipo', t: 'Música', p: caja(525, 742, 925, 844) }],
  nosotros: [
    { n: 'Sillón: leer la reseña', a: () => abrir('nosotros'), b: 's-sillon', t: 'Leer la reseña', p: [[150, 390], [195, 305], [425, 315], [540, 415], [690, 480], [870, 495], [880, 545], [850, 690], [600, 717], [440, 717], [190, 535]] },
    { n: 'Revista: descargar el dossier', a: () => { suena('tela'); $('#p-nosotros a[download]').click(); decir('El dossier del quinteto. Llevátelo.'); }, b: 's-revista', t: 'Dossier', p: [[632, 340], [668, 306], [718, 318], [690, 352]] },
    { k: 'mate', b: 's-mate', n: 'Mate', p: caja(750, 260, 866, 382) },
    { k: 'guitarra', b: 's-guitarra', n: 'Guitarra', p: [[1222, 110], [1252, 118], [1205, 285], [1222, 300], [1205, 425], [1150, 432], [1093, 395], [1125, 270], [1160, 265]] },
    { k: 'gato', b: 's-gato', n: 'Gato', p: caja(858, 124, 964, 170) },
    { n: 'Tocadiscos: música', a: () => ir('musica'), b: 's-toca', t: 'Música', en: [215, 135], p: [[133, 85], [155, 12], [256, 0], [240, 70], [292, 85], [288, 105], [172, 120]] },
    { n: 'Computadora: contacto', a: () => ir('contacto'), b: 's-pc', t: 'Contacto', en: [440, 100], p: [[492, 0], [700, 0], [700, 40], [660, 72], [540, 62], [495, 45]] },
    { n: 'Cama', a: dormir, cama: 1, b: 's-cama', t: 'Dormir', en: [1330, 190], p: [[985, 230], [1060, 145], [1230, 115], [1285, 32], [1500, 60], [1500, 270], [1360, 382], [1275, 330], [1300, 262], [1240, 250], [1215, 150], [1180, 270], [1020, 250]] },
  ],
  contacto: [
    { n: 'Computadora: escribir al quinteto', a: () => { suena('clic'); abrir('contacto'); }, b: 'c-pc', t: 'Escribirles', en: [708, 238], p: [[572, 290], [843, 258], [843, 440], [576, 480]] },
    { n: 'Teléfono: abrir WhatsApp', a: () => $('#p-contacto .boton').click(), b: 'c-tel', t: 'WhatsApp', p: [[485, 602], [515, 594], [554, 610], [525, 622]] },
    { n: 'Almanaque: agenda', a: agenda, b: 'c-agenda', t: 'Agenda', en: [340, 362], p: [[264, 76], [404, 64], [416, 320], [280, 340]] },
    { k: 'heladera', b: 'c-heladera', n: 'Heladera', p: [[1348, 380], [1420, 342], [1500, 365], [1495, 640], [1322, 672]] },
    { k: 'cafetera', b: 'c-cafetera', n: 'Cafetera', p: caja(1280, 204, 1410, 360) },
    { k: 'gato', b: 'c-gato', n: 'Gato', p: caja(1382, 752, 1500, 844) },
    { n: 'Cuadros: fotos', a: () => ir('fotos'), b: 'c-cuadro', t: 'Fotos', p: caja(442, 112, 542, 248) },
  ],
  balcon: [
    { k: 'balcon', b: 'b-calle', n: 'La calle', p: [[660, 555], [860, 545], [860, 660], [830, 700], [690, 700]] },
    { k: 'pegatina', b: 'b-pegatina', n: 'Pegando afiches', de: 'noche', p: caja(836, 546, 934, 670) },
    { k: 'gato', b: 'b-gato', n: 'Gato en la baranda', p: caja(620, 426, 690, 534) },
    { k: 'campanario', b: 'b-campanario', n: 'Campanario', p: caja(794, 280, 840, 420) },
    { k: 'malvones', b: 'b-malvones', n: 'Malvones', p: [[584, 606], [655, 610], [690, 660], [680, 738], [640, 745], [584, 752]] },
    { k: 'percha', b: 'b-percha', n: 'Campera en el perchero', p: caja(334, 294, 462, 582) },
  ],
};
// Halos con la silueta de cada objeto: posición y tamaño en % de la escena
const BRILLOS = {'b-pegatina': [54.17, 62.1, 9.71, 19.78], 'b-gato': [39.73, 47.82, 7.78, 18.45], 'b-percha': [19.16, 32.14, 13.21, 39.88], 'b-calle': [51.75, 61.44, 6.99, 13.36], 'b-campanario': [51.53, 30.29, 5.92, 18.85], 'b-malvones': [37.28, 68.72, 10.31, 23.35], 'p-cajon': [31.47, 50.73, 8.3, 13.82], 'p-abajo': [24.52, 49.21, 7.14, 13.16], 'p-musica': [17.49, 36.9, 18.56, 32.08], 'p-estante': [18.27, 24.6, 11.94, 21.96], 'p-fotos': [33.04, 15.87, 12.98, 20.9], 'p-agenda': [30.1, 24.47, 6.06, 16.27], 'p-contacto': [31.25, 28.11, 20.68, 31.81], 'p-nosotros': [30.28, 58.93, 26.34, 32.01], 'p-cama': [55.47, 38.16, 25.22, 32.14], 'p-balcon': [54.61, 12.83, 13.54, 36.64], 'p-gato': [51.93, 45.17, 7.74, 9.66], 'n-gato': [59.86, 23.08, 5.25, 10.12], 'p-mate': [47.95, 58.07, 6.77, 12.3], 'n-vino': [46.8, 56.55, 7.63, 13.82], 'p-guitarra': [58.18, 50.4, 7.85, 22.88], 'p-guantes': [64.96, 23.21, 6.32, 17.99], 'p-percha': [75.93, 30.69, 9.3, 34.33], 'p-heladera': [50.74, 29.17, 7.22, 19.71], 'p-cafetera': [49.14, 23.68, 6.81, 12.96], 'p-cartel': [52.42, 12.83, 6.7, 12.3], 'm-tocadiscos': [33.33, 28.7, 26.9, 39.29], 'm-felicidad': [21.28, 10.05, 14.99, 25.53], 'm-milongueras': [33.59, 9.33, 14.29, 23.74], 'm-pc': [88.32, 15.87, 11.68, 29.56], 'm-cajon': [67.6, 76.32, 21.95, 23.68], 'f-equipo': [33.26, 85.12, 30.25, 14.88], 's-sillon': [8.15, 38.55, 52.49, 61.45], 's-revista': [40.48, 39.25, 8.97, 13.24], 's-mate': [48.47, 32.63, 10.75, 23.68], 's-guitarra': [71.06, 11.45, 14.36, 52.41], 's-gato': [55.47, 13.94, 10.64, 13.32], 's-toca': [6.99, 0.0, 14.29, 20.56], 's-pc': [33.85, 0.16, 10.9, 11.92], 's-cama': [63.88, 0.55, 36.12, 56.62], 'c-pc': [36.27, 27.38, 21.76, 32.61], 'c-tel': [30.54, 67.33, 8.0, 9.26], 'c-agenda': [15.89, 4.5, 13.54, 38.69], 'c-heladera': [86.12, 37.83, 13.88, 45.04], 'c-cafetera': [83.52, 21.1, 12.31, 24.8], 'c-gato': [90.25, 85.58, 9.75, 14.42], 'c-cuadro': [27.68, 10.19, 10.16, 22.35], 'm-abajo': [40.14, 67.06, 20.2, 28.64]};
const ICONOS = { 'Música': 'musica', 'Fotos': 'fotos', 'Contacto': 'contacto', 'Sobre nosotros': 'nosotros', 'Dormir': 'cama', 'Balcón': 'balcon' };
for (const [e, lista] of Object.entries(MAPA)) {
  const capa = $(`#e-${e} .puntos`), H = ALTO[e], halos = document.createElement('div'), carteles = [];
  halos.className = 'halos'; capa.before(halos);
  for (const o of lista) {
    const xs = o.p.map(p => p[0]), ys = o.p.map(p => p[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
    const b = document.createElement('button'), accion = o.k ? () => secreto(o.k) : o.a;
    b.type = 'button'; b.className = 'punto'; b.setAttribute('aria-label', o.n); b.onclick = accion;
    if (o.de) b.dataset.de = o.de; if (o.cama) b.dataset.cama = ''; if (o.id) b.dataset.id = o.id;
    b.style.cssText = `left:${x / 15}%;top:${y / H * 100}%;width:${w / 15}%;height:${h / H * 100}%;clip-path:polygon(${o.p.map(([a, c]) => `${(a - x) / w * 100}% ${(c - y) / h * 100}%`).join(',')})`;
    capa.append(b);
    const [l, t, an, al] = BRILLOS[o.b], halo = document.createElement('i');
    halo.style.cssText = `left:${l}%;top:${t}%;width:${an}%;height:${al}%`; halo.dataset.fondo = `img/brillo/${o.b}.webp`;
    if (o.de) halo.dataset.de = o.de; halos.append(halo);
    // Cartel: aparece al pasar el mouse. En pantallas táctiles no hay mouse y los principales quedan a la vista.
    let c;
    if (o.t) {
      c = document.createElement('span'); c.className = 'rotulo chapa' + (o.id || o.b === 'm-cajon' ? ' fijo' : ''); c.setAttribute('aria-hidden', 'true'); c.onclick = accion;
      if (o.cama) c.dataset.camaTexto = '';
      const [cx, cy] = o.en || [x + w / 2, Math.max(y - 26, 30)]; c.style.left = cx / 15 + '%'; c.style.top = cy / H * 100 + '%';
      c.innerHTML = (ICONOS[o.t] ? `<svg><use href="#i-${ICONOS[o.t]}"/></svg>` : '') + `<span>${o.t}</span>`; carteles.push(c);
    }
    const ver = si => { halo.classList.toggle('on', si); if (c) c.classList.toggle('on', si); };
    b.addEventListener('pointerenter', ev => { if (o.id) cargar($('#e-' + o.id)); if (ev.pointerType === 'mouse') ver(true); });
    b.addEventListener('pointerleave', () => ver(false));
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) ver(true); });
    b.addEventListener('blur', () => ver(false));
  }
  capa.append(...carteles);
}

/* ---------- Encuadre: en pantallas angostas la escena se recorre arrastrando ---------- */
function encuadrar(centrar) {
  const W = innerWidth;
  $$('.lienzo').forEach(l => {
    const r = +l.dataset.r, pan = l.parentElement, pieza = pan.parentElement.id === 'e-pieza', H = pan.clientHeight;
    const w = pieza ? (W < H ? Math.min(W * 2.4, H * r) : Math.min(W * 1.3, H * r)) : Math.max(W, H * r);
    l.style.width = Math.ceil(w) + 'px'; l.style.height = Math.ceil(w / r) + 'px';
    if (centrar) { pan.scrollLeft = (w - W) * (pieza ? .42 : { 'e-musica': .42, 'e-contacto': .44, 'e-nosotros': .5, 'e-fotos': .5, 'e-balcon': .5 }[pan.parentElement.id]); pan.scrollTop = (w / r - H) * .3; }
  });
}
encuadrar(true); let ancho = innerWidth; addEventListener('resize', () => { encuadrar(ancho !== innerWidth); ancho = innerWidth; });
let arrastro = false;
$$('.pan').forEach(p => {
  let o; p.addEventListener('pointerdown', e => { arrastro = false; if (e.pointerType === 'mouse' && e.button === 0) o = [e.clientX, e.clientY, p.scrollLeft, p.scrollTop]; });
  addEventListener('pointermove', e => { if (!o) return; const x = e.clientX - o[0], y = e.clientY - o[1]; if (Math.hypot(x, y) > 6) arrastro = true; if (arrastro) { p.scrollLeft = o[2] - x; p.scrollTop = o[3] - y; } });
  addEventListener('pointerup', () => { o = null; });
  p.addEventListener('click', e => { if (arrastro && e.detail) { e.stopPropagation(); e.preventDefault(); arrastro = false; } }, true);
});

/* ---------- Navegación ---------- */
const volver = $('.volver'), CON_PANEL = ['musica', 'nosotros', 'contacto'];
function ir(e) { if (location.hash.slice(1) === e) mostrar(e); else location.hash = e; }
// Las imágenes de cada lugar se piden recién cuando hacen falta
function cargar(r) {
  if (!r) return;
  $$('[data-src]', r).forEach(i => { i.src = i.dataset.src; i.removeAttribute('data-src'); });
  $$('[data-fondo]', r).forEach(i => { i.style.backgroundImage = `url(${i.dataset.fondo})`; i.removeAttribute('data-fondo'); });
}
// Ya adentro, el resto se va bajando de a un lugar por vez para que al entrar esté listo
async function adelantar() {
  if (navigator.connection?.saveData) return;
  for (const e of ['pieza', 'musica', 'balcon', 'fotos', 'contacto', 'nosotros']) {
    const s = $('#e-' + e); cargar(s);
    await Promise.all($$('.arte > img', s).map(i => i.decode().catch(() => {})));
  }
}
function mostrar(e) {
  if (!Object.hasOwn(ALTO, e)) e = 'pieza';
  if (e === escena) return;
  const antes = escena; escena = e; suena('paso'); cerrarPaneles();
  const foco = $(`.punto[data-id="${e === 'pieza' ? antes : e}"]`), r = foco && foco.getBoundingClientRect();
  if (e !== 'pieza' && antes === 'pieza' && r) { const s = $('#e-pieza').style; s.setProperty('--ox', r.x + r.width / 2 + 'px'); s.setProperty('--oy', r.y + r.height / 2 + 'px'); }
  $$('.escena').forEach(s => { const si = s.id === 'e-' + e; s.classList.toggle('activa', si); s.inert = !si; });
  cargar($('#e-' + e));
  volver.hidden = e === 'pieza'; dialogo.classList.remove('on');
  if (CON_PANEL.includes(e)) abrir(e); if (e === 'musica') cargarSpotify();
  if (!cuerpo.classList.contains('intro')) (e === 'pieza' ? foco : volver)?.focus({ preventScroll: true });
}
addEventListener('hashchange', () => { if (cuerpo.classList.contains('intro') && location.hash) entrar(); else mostrar(location.hash.slice(1) || 'pieza'); });
volver.onclick = () => ir('pieza');
function abrir(k) { cerrarPaneles(); const p = $('#p-' + k); cargar(p); p.inert = false; p.classList.add('abierto'); }
function cerrarPaneles() { $$('.panel').forEach(p => { p.classList.remove('abierto'); p.inert = true; }); }
$$('.panel .cerrar').forEach(b => b.onclick = () => { cerrarPaneles(); suena('clic'); (escena === 'pieza' ? $('.punto') : volver).focus({ preventScroll: true }); });
addEventListener('keydown', e => {
  if (e.key !== 'Escape' || visor.open) return;
  if ($('.panel.abierto')) cerrarPaneles(); else if (escena !== 'pieza') ir('pieza');
});

/* ---------- La cama: modo nocturno ---------- */
function dormir() {
  noche = !noche; cuerpo.classList.toggle('es-noche', noche); suena('cama'); setTimeout(() => suena('llave'), 320);
  $$('[data-cama-texto] span').forEach(t => { t.textContent = noche ? 'Despertarse' : 'Dormir'; });
  $('meta[name=theme-color]').content = noche ? '#0b1224' : '#2b1a12';
  luces(); decir(noche ? 'Cinco minutitos, nada más.' : 'Arriba. Ya está el agua para el mate.');
}
function luces() {
  $$('[data-de]').forEach(b => { b.hidden = b.dataset.de !== (noche ? 'noche' : 'dia'); });
  $$('.punto[data-cama]').forEach(b => b.setAttribute('aria-label', noche ? 'Cama: despertarse, volver al día' : 'Cama: dormir, activar el modo nocturno'));
}
luces();

/* ---------- Tocadiscos ---------- */
const DISCOS = { milongueras: 'spotify:album:1Qbnxtxql6o1FPxSMqr9GZ', felicidad: 'spotify:album:6FCHtBhBF8kKAFRQQ5I1ku' };
let control, apiSpotify, disco = 'milongueras', pedido = false;
const embed = d => `https://open.spotify.com/embed/album/${DISCOS[d].split(':')[2]}?theme=0`;
function marco() { $('#spotify').innerHTML = `<iframe src="${embed(disco)}" title="Reproductor de Spotify" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>`; }
function cargarSpotify() {
  if (pedido) return; pedido = true;
  const plan = setTimeout(() => { if (!control) { control = 'simple'; marco(); } }, 7000);
  window.onSpotifyIframeApiReady = api => {
    clearTimeout(plan); if (control) return; apiSpotify = api; reproductor(false);
  };
  const s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true;
  s.onerror = () => { clearTimeout(plan); control = 'simple'; marco(); }; document.head.append(s);
}
// Cada disco arma un reproductor nuevo: loadUri() ensucia el historial y rompe el botón Atrás
function reproductor(arrancar) {
  if (control) control.destroy(); control = null; estado(false);
  const d = document.createElement('div'), pedidoDe = disco; $('#spotify').replaceChildren(d);
  apiSpotify.createController(d, { uri: DISCOS[disco], width: '100%', height: 152 }, c => {
    if (pedidoDe !== disco) return; control = c;
    c.addListener('playback_update', e => { if (control === c) estado(!e.data.isPaused); });
    if (arrancar) c.addListener('ready', () => c.play());
  });
}
function estado(si) { if (si === sonando) return; sonando = si; cuerpo.classList.toggle('suena', si); $('#sonando').hidden = !si; nivelar(); }
function poner(d) {
  disco = d; suena('puaa'); abrir('musica'); $$('[data-disco]').forEach(b => b.setAttribute('aria-pressed', b.dataset.disco === d));
  if (control === 'simple') marco(); else if (apiSpotify) reproductor(true);
}
function tocar() { if (!sonando) suena('puaa'); if (control && control !== 'simple') control.togglePlay(); else { abrir('musica'); decir('Dale play en el reproductor.'); } }
$$('[data-disco]').forEach(b => b.onclick = () => poner(b.dataset.disco));
$('#sonando').onclick = () => { if (control && control !== 'simple') control.togglePlay(); };

/* ---------- Cuadros ---------- */
const FOTOS = [ // archivo, texto, posición sobre la imagen de 2688 px
  ['9895', 'El quinteto en el patio, con el contrabajo y el bandoneón en el piso', 1180, 387, 1508, 873],
  ['9916', 'Los cinco integrantes frente al ventanal', 857, 413, 1003, 625],
  ['9931', 'El quinteto señalando a cámara', 873, 737, 1002, 912],
  ['9839', 'El quinteto con sus instrumentos contra una pared verde', 1662, 402, 1928, 602],
  ['9867', 'Los cinco integrantes sentados en un sillón', 1686, 742, 1970, 941],
  ['9842', 'El quinteto en blanco y negro con guitarras, bandoneón y contrabajo', 873, 1028, 1108, 1195],
  ['9927', 'El quinteto en el patio, a color', 1183, 1002, 1325, 1213],
  ['milongueras', 'Tapa del disco Milongueras pretensiones, Vol. I', 1397, 1006, 1553, 1212],
  ['felicidad', 'Tapa del single Felicidad', 2412, 360, 2556, 590],
];
const visor = $('#visor'); let cual = 0;
FOTOS.forEach(([f, t, a, b, c, d], i) => {
  const tapa = isNaN(f), q = document.createElement('button'); q.type = 'button'; q.className = 'cuadro' + (tapa ? ' entera' : ''); q.setAttribute('aria-label', 'Ampliar: ' + t);
  q.style.cssText = `left:${a / 26.88}%;top:${b / 15.12}%;width:${(c - a) / 26.88}%;height:${(d - b) / 15.12}%`;
  q.innerHTML = `<img data-src="fotos/${f}-mini.webp" alt="" draggable="false">`; q.onclick = () => { suena('clic'); ver(i); visor.showModal(); }; $('#cuadros').append(q);
});
function ver(i) { cual = (i + FOTOS.length) % FOTOS.length; const [f, t] = FOTOS[cual], m = $('img', visor); m.src = `fotos/${f}.webp`; m.alt = t; $('p', visor).textContent = isNaN(f) ? t : 'Foto: Alejandra Zapata'; }
$('.ant', visor).onclick = () => ver(cual - 1); $('.sig', visor).onclick = () => ver(cual + 1); $('.cerrar', visor).onclick = () => visor.close();
visor.addEventListener('click', e => { if (e.target === visor) visor.close(); });
visor.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') ver(cual - 1); if (e.key === 'ArrowRight') ver(cual + 1); });
let tx; visor.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
visor.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) ver(cual + (d < 0 ? 1 : -1)); });

/* ---------- Agenda y almanaque ---------- */
const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
const fechas = (window.AGENDA || []).map(f => ({ ...f, d: new Date(f.fecha + 'T00:00') })).filter(f => f.d >= hoy).sort((a, b) => a.d - b.d);
const caja2 = $('#fechas');
if (!fechas.length) caja2.innerHTML = '<p>Por ahora no hay fechas anunciadas.</p><p>¿Querés que toquen en tu milonga?</p><a class="boton" href="#contacto"><b>Escribirles</b>Contacto</a>';
fechas.forEach(f => {
  const n = document.createElement('div'); n.className = 'fecha'; const b = document.createElement('b'); b.textContent = f.d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }) + (f.hora ? `, ${f.hora}` : '');
  n.append(b, [f.lugar, f.ciudad].filter(Boolean).join(', '));
  if (/^https?:/.test(f.link || '')) { const a = document.createElement('a'); a.className = 'enlace'; a.href = f.link; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Entradas e información'; n.append(a); }
  caja2.append(n);
});
function agenda() { suena('tela'); abrir('agenda'); }
{
  const y = hoy.getFullYear(), m = hoy.getMonth(), a = $('#almanaque'), g = document.createElement('span'), t = document.createElement('b');
  t.textContent = hoy.toLocaleDateString('es-AR', { month: 'long' }).toUpperCase();
  for (let i = 0; i < new Date(y, m, 1).getDay(); i++) g.append(document.createElement('i'));
  for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
    const i = document.createElement('i'), f = new Date(y, m, d); i.textContent = d;
    if (!f.getDay()) i.classList.add('dom'); if (+f === +hoy) i.classList.add('hoy'); if (fechas.some(x => +x.d === +f)) i.classList.add('toca'); g.append(i);
  }
  a.append(t, g); a.onclick = agenda;
}

/* ---------- Barra y entrada ---------- */
let relojPista;
$('#pistas').onclick = () => { clearTimeout(relojPista); cuerpo.classList.remove('con-pistas'); void cuerpo.offsetWidth; cuerpo.classList.add('con-pistas'); relojPista = setTimeout(() => cuerpo.classList.remove('con-pistas'), 2400); suena('clic'); decir(hallados.size < TOTAL ? `Encontraste ${hallados.size} de ${TOTAL} objetos con algo para contar.` : 'Ya encontraste todos los objetos.'); };
$('#sonido').onclick = e => { conSonido = !conSonido; e.currentTarget.setAttribute('aria-pressed', conSonido); e.currentTarget.textContent = 'Sonido: ' + (conSonido ? 'sí' : 'no'); if (salida) salida.gain.value = conSonido ? 1 : 0; suena('clic'); };
document.addEventListener('visibilitychange', () => { if (ac && !sonando) document.hidden ? ac.suspend() : ac.resume(); });
contar(); $('#juego').inert = true; $('.barra').inert = true;
function entrar() {
  audio(); adelantar(); cuerpo.classList.remove('intro'); $('#juego').inert = false; $('.barra').inert = false; $('.portada').inert = true; suena('puerta');
  const e = location.hash.slice(1); if (ALTO[e] && e !== 'pieza') mostrar(e);
  else { $('.punto').focus({ preventScroll: true }); setTimeout(() => decir(matchMedia('(hover:none)').matches && innerWidth < innerHeight ? 'Deslizá para recorrer la pieza y tocá lo que te llame la atención.' : 'Tocá lo que te llame la atención. Hay más cosas de las que parecen.', 5200), 900); }
}
$('#entrar').onclick = entrar;
})();
