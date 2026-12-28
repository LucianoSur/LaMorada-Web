{
const $=i=>document.getElementById(i), $$=s=>[...document.querySelectorAll(s)], rnd=a=>a[Math.random()*a.length|0], clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* Cada dibujo se baja una sola vez y queda en memoria, así los que aparecen durante el juego salen al instante */
const src={},pic=(n,c='')=>`<img src="${src[n]||`img/${n}.webp`}" data-n="${n}" alt="" class="${c}" draggable="false">`;
const guardados=[];
async function bajar(n,intentos=3){
  for(let i=0;i<intentos;i++)try{
    const r=await fetch(`img/${n}.webp`);if(!r.ok)throw 0;
    const u=URL.createObjectURL(await r.blob()),m=new Image();m.src=u;await m.decode();
    guardados.push(m);src[n]=u;for(const e of document.querySelectorAll(`img[data-n="${n}"]`))if(!e.naturalWidth)e.src=u;return;
  }catch{await new Promise(f=>setTimeout(f,400*(i+1)))}
}
const COLA=['plato','cubiertos','botella','birra0','servilleta','hueso','vaso','partitura','tacho','pileta','cajon','estuche','cho0','cho1','fernet','mrr0','mrr1','mor0','mor1','pro0','pro1','tir0','tir1','vac0','vac1','perro','fisura','brindis'];
const listo=Promise.all([0,1,2,3].map(async()=>{while(COLA.length)await bajar(COLA.shift())}));
const put=(e,t)=>{if(e.textContent!==t)e.textContent=t};
const GENTE=[['luz','Luz'],['ishtar','Ishtar'],['federico','Federico'],['dante','Dante'],['camila','Cami']],CAMI=4;
const ESTADOS=['feliz','toca','cansado','susto','birra'];
const face=(el,s)=>{if(el.dataset.s!==s)el.dataset.s=s};
const elenco=()=>GENTE.slice(0,2).map(g=>`<div class="m">${pic(g[0])}</div>`).join('')+`<div class="al">${ESTADOS.map(s=>pic(s,s)).join('')}</div>`+GENTE.slice(2).map(g=>`<div class="m">${pic(g[0])}</div>`).join('');
const tocando=()=>GENTE.map(g=>`<div class="m ${g[0]}">${pic(g[0]+'_a','a')}${pic(g[0]+'_b','b')}</div>`).join('')+`<div class="al">${ESTADOS.map(s=>pic(s,s)).join('')}</div>`;
const picks=n=>`<span class="picks" role="img" aria-label="${n} de 3 púas">${[1,2,3].map(i=>pic('pua2',i<=n?'':'off')).join('')}</span>`;

const LV=[
 {n:'El asado',d:'Cociná para los Gorriones',how:['Tenés un minuto y medio. Tocá las brasas para arrimar fuego.','Elegí un corte y tocá un lugar libre de la parrilla.','En la zona dorada, tocá la carne: primero se da vuelta, después se sirve.','Sin birra Alonso no labura: mantené apretado el vaso y soltá casi lleno.','Si aparece un fernet, tocalo y queda imparable: la carne se da vuelta sola y nadie se arrima.','Frená al perro con un toque y al fisura con dos.']},
 {n:'Peña Hero',d:'Alonso agarra la viola',how:['Las púas bajan por cuatro carriles.','Tocá el carril justo cuando la púa llega a la línea.','En teclado: D, F, J y K.','Cuantas más seguidas, más aplausos.']},
 {n:'A ordenar',d:'Llueven cosas, que no toquen el suelo',how:['Las cosas caen del cielo: guardalas antes de que toquen el suelo.','Arrastrá cada una a su lugar, o tocá la cosa y después el lugar.','Basura al tacho, vajilla a la pileta, botellas al cajón y partituras al estuche.','Ojo con el perro: si no lo sacás, revolea más basura.']}];
let best=[0,0,0];try{best=JSON.parse(localStorage.getItem('asado-noches'))||best}catch{}
let lvl=0,run=false,S=null;

/* ---------- Sonido ---------- */
let ac,master,siz,on=true,step=0,nextT=0;const cache={};
const STEP=.2,hz=m=>440*2**((m-69)/12);
function audio(){
  if(ac){ac.resume();return}
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{} // iPhone: suena aunque esté en silencio
  try{ac=new AudioContext()}catch{return}
  master=ac.createGain();master.gain.value=on?.9:0;const lim=ac.createDynamicsCompressor();lim.threshold.value=-6;lim.ratio.value=12;lim.knee.value=6;lim.attack.value=.003;lim.release.value=.2;master.connect(lim).connect(ac.destination); // el limitador evita que sature
  const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(Math.random()<.02?1:.25);
  const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=b;s.loop=true;f.type='highpass';f.frequency.value=3500;siz=ac.createGain();siz.gain.value=0;s.connect(f).connect(siz).connect(master);s.start();
}
function pluck(m,t=0,g=.3){
  if(!ac)return;
  if(!cache[m]){const r=ac.sampleRate,n=Math.round(r/hz(m)),b=cache[m]=ac.createBuffer(1,r*1.4|0,r),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=i<n?Math.random()*2-1:.497*(d[i-n]+d[i-n+1])}
  const s=ac.createBufferSource(),v=ac.createGain();s.buffer=cache[m];v.gain.value=g;s.connect(v).connect(master);s.start(t||ac.currentTime);
}
/* Temas de Gorriones: Tanguera en Peña Hero, Cuartito Azul en el asado y Uno al ordenar */
const bytes=n=>fetch(`audio/${n}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()});
const bajada={},traer=n=>{if(!bajada[n]){bajada[n]=bytes(n);bajada[n].catch(()=>{})}return bajada[n]};
const TEMA=['cuartito','tanguera','uno'];let quiere=0;
const pedir=i=>{quiere=i;listo.then(()=>{if(quiere===i)traer(TEMA[i])})}; // cada tema se baja al elegir su noche, y después de los dibujos
const tracks={};
function track(n){ // audio ya decodificado, o null si no se pudo cargar
  return tracks[n]??=(async()=>{try{return await ac.decodeAudioData(await traer(n))}catch{try{return await ac.decodeAudioData(await bytes(n))}catch{return null}}})();
}
let bg=null,sinBg=false;const VOL={cuartito:1.3,tanguera:1.15,uno:1.4};
async function playBg(n){
  if(!ac)return;const me=bg={v:VOL[n]};const b=await track(n);
  if(bg!==me)return;if(!b){sinBg=true;return}
  me.s=ac.createBufferSource();me.g=ac.createGain();me.s.buffer=b;me.s.loop=true;me.g.gain.value=me.v;me.s.connect(me.g).connect(master);me.s.start();
}
function stopBg(){if(bg&&bg.s){const t=ac.currentTime;bg.g.gain.setValueAtTime(bg.v,t);bg.g.gain.linearRampToValueAtTime(0,t+.6);bg.s.stop(t+.65)}bg=null}
/* Aplausos: muchas personas, cada una con su palma, su ritmo y su lugar, en un patio con algo de eco */
function palma(r){ // un golpe: ruido corto que resuena en el hueco de las manos
  const n=r*.07|0,o=new Float32Array(n),f=800+Math.random()*1300,q=1.1+Math.random()*1.2,w=2*Math.PI*f/r,al=Math.sin(w)/(2*q),a0=1+al,tau=.005+Math.random()*.008;let x1=0,x2=0,y1=0,y2=0,pk=0;
  for(let i=0;i<n;i++){const t=i/r,x=(Math.random()*2-1)*Math.min(1,t/.0006)*(Math.exp(-t/tau)+.12*Math.exp(-t/.02)),y=(al*x-al*x2+2*Math.cos(w)*y1-(1-al)*y2)/a0;x2=x1;x1=x;y2=y1;y1=y;o[i]=y;pk=Math.max(pk,Math.abs(y))}
  for(let i=0;i<n;i++)o[i]*=Math.min(1,(n-i)/(r*.01))/pk;
  return o;
}
function mezclaAplauso(r,sec){
  const N=r*sec|0,L=new Float32Array(N),R=new Float32Array(N),ps=Array.from({length:24},()=>palma(r));
  for(let c=0;c<40;c++){
    const cerca=.25+.75*Math.random()**2,pan=Math.random(),gl=cerca*Math.cos(pan*1.57),gr=cerca*Math.sin(pan*1.57),paso=.19+Math.random()*.13,mia=[0,1,2].map(()=>rnd(ps)),fin=sec*(.6+.36*Math.random());
    for(let t=Math.random()*.7;t<fin;t+=paso*(.9+Math.random()*.2)){const p=rnd(mia),at=t*r|0,g=(.7+.3*Math.random())*Math.min(1,(fin-t)/.8+.25);for(let i=0;i<p.length&&at+i<N;i++){L[at+i]+=p[i]*g*gl;R[at+i]+=p[i]*g*gr}}
  }
  let m=0;for(let i=0;i<N;i++)m=Math.max(m,Math.abs(L[i]),Math.abs(R[i]));
  for(let i=0;i<N;i++){L[i]*=.8/m;R[i]*=.8/m}
  return [L,R];
}
let eco=null;
function applause(sec=5){
  if(!ac)return;const r=ac.sampleRate,m=mezclaAplauso(r,sec),b=ac.createBuffer(2,m[0].length,r);m.forEach((d,c)=>b.getChannelData(c).set(d));
  if(!eco){const n=r*.8|0,e=ac.createBuffer(2,n,r);for(let c=0;c<2;c++){const d=e.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/r/.16)}eco=ac.createConvolver();eco.buffer=e;const g=ac.createGain();g.gain.value=.35;eco.connect(g).connect(master)}
  const s=ac.createBufferSource(),g=ac.createGain();g.gain.value=.75;s.buffer=b;s.connect(g);g.connect(master);g.connect(eco);s.start();
}
/* Milonga original del juego: bajo 3-3-2 y melodía en La menor */
const CH=[[45,60,64,69],[45,60,64,72],[50,62,65,69],[50,62,65,74],[40,59,62,68],[40,56,62,71],[45,60,64,69],[45,64,60,57]];
const MEL=[76,0,77,76,0,74,72,0,71,72,0,76,0,81,0,0,77,0,76,74,0,72,74,0,77,0,81,0,79,77,76,74,80,0,77,76,0,74,71,0,68,71,0,74,0,77,76,0,76,72,0,69,0,71,72,74,76,0,75,76,81,0,0,0];
function comp(st,t,g){const c=CH[(st>>3)%8],i=st%8;if(i==0||i==3||i==6)pluck(c[0]+(i==3?7:0),t,g*1.4);else pluck(c[1+i%3],t,g*.7)}
function music(){if(!sinBg||!ac||ac.state!=='running')return;if(nextT<ac.currentTime)nextT=ac.currentTime+.05;while(nextT<ac.currentTime+.15){comp(step,nextT,.11);step++;nextT+=STEP}}
const sfx={flip:()=>{pluck(57);pluck(64,ac&&ac.currentTime+.05)},good:()=>[69,73,76,81].forEach((m,i)=>pluck(m,ac&&ac.currentTime+i*.05)),bad:()=>{pluck(41);pluck(42)},tap:()=>pluck(52,0,.2),star:()=>[57,64,69,73,76,81,76,81,85,88].forEach((m,i)=>pluck(m,ac&&ac.currentTime+i*.075,.5))};

/* ---------- Comunes ---------- */
const say=(t,d=2.6)=>{S.msg=t;S.msgT=d};
function fly(el,t){const r=el.getBoundingClientRect(),f=document.createElement('div');f.className='fly';f.textContent=t;f.style.left=clamp(r.left+r.width/2,80,innerWidth-80)+'px';f.style.top=r.top+r.height/2+'px';document.body.append(f);setTimeout(()=>f.remove(),1100)}
function pulse(el,c,ms){el.classList.remove(c);void el.offsetWidth;el.classList.add(c);setTimeout(()=>el.classList.remove(c),ms)}
function show(id){for(const s of $$('.screen'))s.hidden=s.id!==id}
const hush=()=>{if(siz)siz.gain.value=0};
function stopSong(){if(H&&H.src){try{H.src.stop()}catch{}H.src=null}}

/* ================= NOCHE 1: EL ASADO ================= */
const CUTS={cho:{n:'Chorizo',t:9,fat:1},mor:{n:'Morcilla',t:7},pro:{n:'Provoleta',t:6},tir:{n:'Tira',t:12,fat:1},vac:{n:'Vacío',t:14,fat:1},mrr:{n:'Morrón',t:8}},KS=Object.keys(CUTS),ESTRELLA=8;
const MAX=1.6,LO=.74,HI=1.3,DURA=90,META=[2,5,8];
const HUELGA=['Sin birra no laburo, papá.','¿Y la birra? Así no se puede trabajar.','Me planto. Primero una fresca y después el asado.','El asador está seco. ¡Una birra!'];
const reloj=t=>{t=Math.max(0,Math.ceil(t));return (t/60|0)+':'+String(t%60).padStart(2,'0')};
$('guests').innerHTML=GENTE.map(g=>`<div class="g"><div class="order" hidden></div>${pic(g[0])}<div class="nm">${g[1]}</div></div>`).join('');
$('bars').innerHTML='<button class="slot"></button>'.repeat(6);
$('bed').innerHTML='<button class="coal"><b></b></button>'.repeat(3);
$('sup').innerHTML='Brasas listas '+'<i></i>'.repeat(6);
$('tray').innerHTML=KS.map(k=>`<button class="cut" data-k="${k}">${pic(k+'0')}${CUTS[k].n}</button>`).join('');
for(const i of ['al','al3','alMenu'])$(i).innerHTML=ESTADOS.map(s=>pic(s,s)).join('');
$('band').innerHTML=tocando();$('endBand').innerHTML=elenco()+`<div class="mesa">${['chopp','cho1','plato','vac1','botella','pro1','mor1','chopp'].map(n=>pic(n)).join('')}</div>`;const mEl=$$('#band .m');
face($('alMenu'),'toca');
const gEl=$$('.g'),sEl=$$('.slot'),cEl=$$('.coal'),sup=$$('#sup i');

function start1(){
  S={pts:0,q:0,perfect:0,streak:0,burnt:0,lost:0,born:0,done:0,served:0,t:DURA,gap:[0,0,0,0,0],g:GENTE.map(()=>null),s:Array(6).fill(null),heat:[45,20,0],fl:[0,0,0],sup:4,supT:0,sel:'cho',msg:'',msgT:0,mood:0,bolsa:[],
    en:100,star:0,fer:0,ferNext:16,queja:0,pour:0,pouring:false,drink:0,strum:0,ev:null,evT:0,evHits:0,evNext:20,evLast:'dog'};
  sEl.forEach(e=>e.innerHTML='');gEl.forEach(e=>{e.classList.remove('late','happy');e.firstChild.hidden=false});
  GENTE.forEach((_,i)=>pide(i));select('cho');say('¡Llegaron los Gorriones!');
}
/* Cada músico tiene siempre un globo: su pedido, o una palabra mientras elige el próximo */
function pide(i){
  if(i!==CAMI&&!S.bolsa.length){S.bolsa=[...KS].sort(()=>Math.random()-.5);if(!S.born)S.bolsa.sort((a,b)=>(a==='tir'||a==='mrr')-(b==='tir'||b==='mrr'))} // salen todos antes de repetir; la tira y el morrón, desde el arranque
  const k=i===CAMI?rnd(['pro','mrr']):S.bolsa.pop() /* Cami no come carne */,mx=CUTS[k].t*3+60+(S.born<5?i*7:0);
  S.born++;S.g[i]={k,p:mx,max:mx};
  const e=gEl[i].firstChild;e.innerHTML=pic(k+'1')+`<span>${CUTS[k].n}</span><div class="pat"><i></i></div>`;e.setAttribute('aria-label',GENTE[i][1]+' pide '+CUTS[k].n);
}
function espera(i,t){S.g[i]=null;S.gap[i]=1.6;gEl[i].classList.remove('late');const e=gEl[i].firstChild;e.innerHTML=`<em>${t}</em>`;e.setAttribute('aria-label',GENTE[i][1]+': '+t)}
function select(k){S.sel=k;for(const b of $('tray').children)b.setAttribute('aria-pressed',b.dataset.k===k)}
const agotado=()=>{if(S.en>0)return false;S.queja=(S.queja+1)%HUELGA.length;pulse($('huelga'),'no',460);pulse($('beer'),'ojo',900);sfx.bad();return true};
function coal(c){
  if(S.fl[c]>0){S.fl[c]=0;S.heat[c]=60;say('Un poco de salmuera y listo.');sfx.flip();return}
  if(agotado())return;
  if(S.sup<1){say('Esperá que el brasero haga más brasas.');sfx.bad();return}
  if(S.heat[c]>=98){say('Ahí ya hay brasas de sobra.');return}
  S.sup--;S.heat[c]=Math.min(100,S.heat[c]+35);sfx.tap();
}
function draw(i){const m=S.s[i],e=sEl[i];if(!m){e.innerHTML='';return}
  const d=m.side?m.d[0]:0;
  e.innerHTML=`<span class="tag"></span><span class="food" style="--c:${clamp(d,0,1)}${d>HI?';filter:brightness(.45)':''}">${pic(m.k+'0')}${pic(m.k+'1')}</span><span class="meter"><i></i></span>`}
function tapSlot(i){
  if(agotado())return;const m=S.s[i],e=sEl[i];
  if(!m){S.s[i]={k:S.sel,side:0,d:[0,0],lock:.3};draw(i);sfx.tap();return}
  if(m.lock>0)return;const d=m.d[m.side];
  if(d>=1.5)return trash(i);
  if(d<.5){pulse(e,'no',460);say('¡Todavía está crudo!');return}
  if(!m.side){m.side=1;m.lock=.4;draw(i);pulse(e,'flip',300);sfx.flip();return}
  serve(i);
}
function trash(i){S.s[i]=null;draw(i);S.burnt++;S.streak=0;S.mood=2.5;fly(sEl[i],'Carbón');say(rnd(['Eso ya es carbón para el próximo asado.','Acá no pasó nada.','Le puse mucho sentimiento.']));sfx.bad()}
function serve(i){
  const m=S.s[i];let t=-1;
  S.g.forEach((o,j)=>{if(o&&o.k===m.k&&(t<0||o.p/o.max<S.g[t].p/S.g[t].max))t=j});
  if(t<0){m.lock=.4;pulse(sEl[i],'no',460);say(`Nadie pidió ${CUTS[m.k].n.toLowerCase()} ahora.`);return}
  const sc=d=>d<LO?.6:d<=HI?1:.5,q=(sc(m.d[0])+sc(m.d[1]))/2,o=S.g[t],p=Math.round(100*q+50*o.p/o.max);
  S.pts+=p;S.q+=q;S.done++;S.served++;S.s[i]=null;draw(i);espera(t,q===1?'¡Qué rico!':'Gracias');pulse(gEl[t],'happy',1200);
  if(q===1){S.perfect++;S.streak++;fly(gEl[t],'¡A punto! +'+p);say(rnd(['Ese salió afinado.','Mejor que un bis.','En su punto, en su tono.']));sfx.good();if(S.streak%3===0){S.strum=3;say('¡Tres al hilo! Esto merece un acorde.')}}
  else{S.streak=0;fly(gEl[t],(m.d[0]>HI||m.d[1]>HI?'Pasado +':'Jugoso +')+p);sfx.flip()}
}
/* La birra: mantener apretado y soltar con el vaso casi lleno */
function pourOn(){if(!run||lvl!==0||S.pouring)return;if(S.en>70){say('Todavía no tengo sed.');return}S.pouring=true}
function pourOff(){if(!run||lvl!==0||!S.pouring)return;S.pouring=false;
  if(S.pour>=.75){S.pour=0;S.en=100;S.drink=2.6;S.pts+=30;fly($('beer'),'¡Salud! +30');say('¡Ahhh! Ahora sí.');sfx.good()}else say('Le falta, seguí sirviendo.')}
/* El fernet: aparece cada tanto y, si lo tocás, Alonso queda imparable unos segundos */
function fernet(){if(!S.fer||S.star>0)return;S.fer=0;S.ferNext=26+Math.random()*8;S.star=ESTRELLA;S.en=Math.max(S.en,40);S.pts+=30;fly($('fernet'),'¡Fernet! +30');sfx.star();if(S.ev)endEv(true);S.evNext=Math.min(S.evNext,2);say('¡Fernet! ¡Estoy imparable!',3)}
/* Ladrido: dos golpes de voz ronca que bajan de tono */
function ladrido(){
  if(!ac)return;
  for(const at of [0,.24]){
    const t=ac.currentTime+at,o=ac.createOscillator(),o2=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();
    o.type='sawtooth';o2.type='square';f.type='bandpass';f.Q.value=1.6;
    for(const q of [o,o2]){q.frequency.setValueAtTime(q===o?250:187,t);q.frequency.linearRampToValueAtTime(q===o?430:320,t+.04);q.frequency.exponentialRampToValueAtTime(q===o?150:110,t+.17);q.connect(f);q.start(t);q.stop(t+.2)}
    f.frequency.setValueAtTime(500,t);f.frequency.linearRampToValueAtTime(1300,t+.05);f.frequency.exponentialRampToValueAtTime(420,t+.17);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1.1,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.19);f.connect(g).connect(master);
  }
}
/* Voz del dispositivo, si tiene una en español */
function gritar(t){
  if(!on||!window.speechSynthesis)return;
  try{const vs=speechSynthesis.getVoices(),v=vs.find(v=>/es[-_]AR/i.test(v.lang))||vs.find(v=>/es[-_](419|MX|US|UY)/i.test(v.lang))||vs.find(v=>/^es/i.test(v.lang)),u=new SpeechSynthesisUtterance(t);
    u.lang=v?v.lang:'es-AR';if(v)u.voice=v;u.rate=1.15;u.pitch=.8;speechSynthesis.cancel();speechSynthesis.speak(u)}catch{}
}
const guau=e=>{e.hidden=false;fly(e,'¡Guau, guau!');ladrido()};
const fuira=e=>{fly(e,'¡Fuera, bicho!');gritar('¡Fuera, bicho!');sfx.flip()};
function endEv(ok){
  const w=S.ev;S.ev=null;S.evLast=w;S.evNext=14+Math.random()*8;
  if(ok){S.pts+=20;if(w==='dog')fuira($('dog'));say(w==='dog'?'¡Fuera, bicho!':'Aguantá, fiera, que ya sale.');sfx.flip();return}
  const a=S.s.map((m,i)=>m?i:-1).filter(i=>i>=0);
  if(!a.length){say(w==='dog'?'Se fue con hambre.':'Se fue con las manos vacías.');return}
  const i=w==='dog'?rnd(a):a.sort((x,y)=>S.s[y].side*2+S.s[y].d[S.s[y].side]-S.s[x].side*2-S.s[x].d[S.s[x].side])[0];
  S.s[i]=null;draw(i);S.mood=2.5;S.streak=0;fly(sEl[i],w==='dog'?'¡Se lo llevó!':'¡Manotazo!');say(w==='dog'?'¡Perro ladrón!':'¡El fisura me tocó el asado!');sfx.bad();
}
function hitEv(w){if(S.ev!==w)return;S.evHits++;if(w==='fis'&&S.evHits<2){S.evT+=.6;say('Dale, amigo, una puntita nomás…');sfx.tap();return}endEv(true)}
function tick1(dt){
  S.t-=dt;
  S.gap.forEach((v,i)=>{if(!S.g[i]&&(S.gap[i]-=dt)<=0)pide(i)});
  S.g.forEach((o,i)=>{if(!o)return;o.p-=dt;gEl[i].querySelector('.pat i').style.transform=`scaleX(${clamp(o.p/o.max,0,1)})`;gEl[i].classList.toggle('late',o.p/o.max<.28);
    if(o.p<=0){S.lost++;S.done++;S.streak=0;S.mood=2.5;espera(i,'Ya fue');fly(gEl[i],'Se cansó');say(GENTE[i][1]+' se llenó con pan.');sfx.bad()}});
  S.supT+=dt;if(S.supT>3){S.supT=0;S.sup=Math.min(6,S.sup+1)}
  const star=S.star>0;if(star){S.star-=dt;if(S.star<=0)say('Se me pasó el efecto. ¡Qué fernet!')}
  else if(S.fer>0)S.fer=Math.max(0,S.fer-dt);else if((S.ferNext-=dt)<=0&&!S.ev){S.fer=7;S.ferNext=22+Math.random()*8;say('¿Eso es un fernet? ¡Tocalo!');sfx.flip()}
  $('fernet').hidden=!S.fer;
  $('l0').classList.toggle('star',S.star>0);$('estrella').hidden=S.star<=0;$('estrella').lastChild.style.transform=`scaleX(${clamp(S.star/ESTRELLA,0,1)})`;
  const enB=S.en;if(!star)S.en=Math.max(0,S.en-dt*1.7);if(enB>=28&&S.en<28)say('Uf, qué calor. Me vendría bien una birra.');if(enB>0&&S.en<=0){S.queja=Math.random()*HUELGA.length|0;sfx.bad()}
  if(S.pouring){S.pour+=dt/1.3;if(S.pour>1.12){S.pour=0;S.pouring=false;S.mood=1.5;fly($('beer'),'¡Se derramó!');say('¡Eso es un crimen! Serví otra.');sfx.bad()}}
  let sz=0;
  for(let c=0;c<3;c++){
    S.heat[c]=Math.max(0,S.heat[c]-dt*2.6);
    const fat=[c,c+3].some(i=>S.s[i]&&CUTS[S.s[i].k].fat);
    if(S.fl[c]>0)S.fl[c]-=dt;else if(fat&&S.heat[c]>82&&Math.random()<dt*.09){S.fl[c]=6;S.mood=1.5;say('¡Llamarada! Tocá esas brasas.')}
    const h=S.heat[c],txt=S.fl[c]>0?'¡Apagar!':h<12?'Sin fuego':h<40?'Suave':h<75?'Parejo':'Fuerte';
    cEl[c].classList.toggle('fl',S.fl[c]>0);cEl[c].style.setProperty('--o',(.85-h/118).toFixed(2));put(cEl[c].lastChild,txt);cEl[c].setAttribute('aria-label','Arrimar brasas, zona '+(c+1)+': '+txt);
    for(const i of [c,c+3]){
      const m=S.s[i],e=sEl[i];e.style.setProperty('--h',(S.fl[c]>0?.75:h/210).toFixed(2));e.classList.toggle('can',!m);e.setAttribute('aria-label',m?CUTS[m.k].n+' en la parrilla':'Lugar libre '+(i+1));
      if(!m)continue;
      m.lock-=dt;m.d[m.side]+=dt/CUTS[m.k].t*(h/55)*(S.fl[c]>0?1.9:1);sz+=h/100;
      if(star&&!m.side&&m.d[0]>=.85&&m.lock<=0){m.side=1;m.lock=.4;draw(i);pulse(e,'flip',300);sfx.flip()} // con el fernet se da vuelta sola
      const d=m.d[m.side];if(d>=MAX+.35){trash(i);continue}
      e.querySelector('.meter i').style.left=clamp(d/MAX*100,0,100)+'%';
      const tg=e.querySelector('.tag');put(tg,d>=1.5?'Quemado':d>HI?'¡Se pasa!':d>=LO?(m.side?'Servir':'Dar vuelta'):'');tg.classList.toggle('bad',d>HI);
    }
  }
  if(S.ev){S.evT-=dt;if(star&&S.evMax-S.evT>.7)endEv(true);else if(S.evT<=0)endEv(false)}
  else if(!S.fer&&(S.evNext-=dt)<=0){if(S.s.some(m=>m)){S.ev=S.evLast==='dog'?'fis':'dog';S.evHits=0;S.evT=S.evMax=S.ev==='dog'?6:7;if(S.ev==='dog')guau($('dog'));say(S.ev==='dog'?'¡Ojo con el perro!':'Eh, maestro, ¿sale un chori?')}else S.evNext=3}
  $('dog').hidden=S.ev!=='dog';$('fis').hidden=S.ev!=='fis';if(S.ev==='fis')$('fis').style.setProperty('--p',clamp((1-S.evT/S.evMax)*1.6,0,1).toFixed(3));
  sup.forEach((e,i)=>e.classList.toggle('on',i<S.sup));
  S.mood-=dt;S.msgT-=dt;S.drink-=dt;S.strum-=dt;
  let msg=S.msgT>0?S.msg:'';
  if(!msg&&S.done<3){const w=S.g.find(o=>o&&!S.s.some(m=>m&&m.k===o.k)),r=S.s.find(m=>m&&m.d[m.side]>=LO);
    msg=r?(r.side?'¡Ya está! Tocalo para servir.':'¡Dorado! Tocalo para darlo vuelta.'):Math.max(...S.heat)<15?'Tocá abajo de la parrilla para arrimar brasas.':w?(S.sel===w.k?`Tocá un lugar con fuego para poner ${CUTS[w.k].n.toLowerCase()}.`:`Piden ${CUTS[w.k].n.toLowerCase()}. Elegilo abajo.`):''}
  put($('say'),msg);
  const need=S.en<28;$('beer').classList.toggle('need',need&&!S.pouring);$('beer').style.setProperty('--f',clamp(S.pour,0,1).toFixed(2));$('beer').querySelector('.en i').style.transform=`scaleX(${S.en/100})`;
  const seco=S.en<=0;$('huelga').hidden=!seco;$('l0').classList.toggle('seco',seco);if(seco)put($('huelgaT'),HUELGA[S.queja]);
  put($('beerT'),S.pouring?(S.pour>=.75?'¡Soltá!':'Sirviendo'):need?'Mantené':'Energía');
  face($('al'),S.drink>0?'birra':S.mood>0||S.ev?'susto':need?'cansado':S.strum>0||S.star>0?'toca':'feliz');
  put($('pts'),String(S.pts));put($('left'),reloj(S.t)+' · '+S.served+(S.served===1?' servido':' servidos'));$('left').classList.toggle('poco',S.t<=15);
  if(ac)siz.gain.value=Math.min(.05,sz*.015);
  music();
  if(S.t<=0){finish(S.q>=META[2]?3:S.q>=META[1]?2:S.q>=META[0]?1:0,`Serviste ${S.served}: ${S.perfect} a punto. ${S.burnt} ${S.burnt===1?'terminó':'terminaron'} en carbón y ${S.lost} ${S.lost===1?'pedido quedó':'pedidos quedaron'} sin salir.`)}
}

/* ================= NOCHE 2: PEÑA HERO ================= */
let H=null,hero=null,sinHero=false;const cv=$('cv'),cx=cv.getContext('2d'),AHEAD=1.9,WIN=.18;
const pua=[0,1,2,3].map(i=>{const m=new Image();m.src=`img/pua${i}.webp`;return m}),wood=new Image();wood.src='img/madera.webp';
function carta(){ // milonga del juego, por si no carga la grabación
  const n=[];let last=-9;
  for(let s=0;s<224;s++){const m=MEL[s%64];if(!m)continue;const t=s*STEP,gap=s<64?.58:s<128?.38:.3;
    if(t-last>=gap-.001){n.push({t,l:m<72?0:m<75?1:m<78?2:3,m});last=t}}
  return {n,dur:224*STEP+1.5};
}
function analizar(b){ // busca los ataques del tema y arma una púa para cada uno
  const r=b.sampleRate,d=b.getChannelData(0),dur=b.duration,h=1024,F=Math.floor(dur*r/h),e=new Float32Array(F),z=new Float32Array(F);
  for(let f=0;f<F;f++){let s=0,c=0;for(let i=1;i<h;i++){const a=d[f*h+i],p=d[f*h+i-1];s+=(a-p)**2*4+a*a;c+=(a>=0)!==(p>=0)?1:0}e[f]=Math.log(1e-6+s/h);z[f]=c}
  const fl=e.map((v,f)=>f?Math.max(0,v-e[f-1]):0),pk=[];let last=-9;const w=Math.round(.7*r/h);
  for(let f=2;f<F-2;f++){let m=0,k=0;for(let j=Math.max(0,f-w);j<Math.min(F,f+w);j++){m+=fl[j];k++}m/=k;const t=f*h/r;
    if(fl[f]>m*1.7+.05&&fl[f]>=fl[f-1]&&fl[f]>=fl[f+1]&&t>1&&t-last>=(t<15?.6:.42)){pk.push({t,z:z[f]});last=t}}
  // fuera las púas que caen donde el tema ya no suena (silencios y cola del final)
  const vol=new Float32Array(F);for(let f=0;f<F;f++){let s=0;for(let i=0;i<h;i++)s+=d[f*h+i]**2;vol[f]=Math.sqrt(s/h)}
  const piso=[...vol].sort((a,b)=>a-b)[F*.8|0]*.25,suena=t=>{const f=t*r/h|0;let m=0,k=0;for(let j=f;j<Math.min(F,f+14);j++){m+=vol[j];k++}return k>0&&m/k>piso};
  for(let i=pk.length-1;i>=0;i--)if(!suena(pk[i].t))pk.splice(i,1);
  const o=pk.map(p=>p.z).sort((a,b)=>a-b),q=i=>o[o.length*i>>2]??0;
  return {n:pk.map(p=>({t:p.t,l:p.z<q(1)?0:p.z<q(2)?1:p.z<q(3)?2:3})),dur:Math.min(dur+.5,pk[pk.length-1].t+1.6),b};
}
function start2(){const c=hero||carta();S={pts:0,msg:'',msgT:0};
  H={n:c.n.map(x=>({...x,s:0})),dur:c.dur,b:c.b,t:-3,start:null,st:0,combo:0,max:0,hit:0,down:[0,0,0,0],fx:[],src:null,g:null,golpe:0,paso:0};size()}
function size(){const r=Math.min(2,devicePixelRatio||1),b=cv.getBoundingClientRect();if(!b.width)return;cv.width=b.width*r;cv.height=b.height*r;cx.setTransform(r,0,0,r,0,0);cv.w=b.width;cv.h=b.height}
addEventListener('resize',()=>{if(lvl===1&&H)size()});
const geo=()=>{const w=cv.w,h=cv.h,lw=Math.min(w*.225,125);return{w,h,lw,c:w/2,y0:h*.4,yh:h-Math.max(64,lw*.62)}},SM=1/3.1;
const at=(G,p)=>{const s=1/(1+2.1*p);return{s,y:G.y0+(G.yh-G.y0)*(s-SM)/(1-SM)}};
function lane(l){
  if(!run||lvl!==1||!H)return;H.down[l]=.14;
  const x=H.n.find(n=>!n.s&&n.l===l&&Math.abs(n.t-H.t)<WIN);
  if(!x){H.combo=0;return}
  const d=Math.abs(x.t-H.t);x.s=1;H.hit++;H.combo++;H.max=Math.max(H.max,H.combo);
  const mult=Math.min(4,1+(H.combo/10|0));S.pts+=(d<.065?100:60)*mult;H.fx.push({l,t:.35,p:d<.065});
  if(x.m){pluck(x.m,0,.5);pluck(x.m-12,0,.22)}if(H.g)H.g.gain.value=VOL.tanguera;
}
function tick2(dt){
  const live=ac&&ac.state==='running';
  if(ac&&!live&&H.start!==null)return; // esperando que vuelva el audio tras la pausa
  if(live&&H.start===null)H.start=ac.currentTime-H.t;
  H.t=live?ac.currentTime-H.start-(H.b?(ac.outputLatency||0):0):H.t+dt;if(!live)H.start=null;
  if(live){
    if(H.b&&!H.src&&H.t<0){H.src=ac.createBufferSource();H.src.buffer=H.b;H.g=ac.createGain();H.g.gain.value=VOL.tanguera;H.src.connect(H.g).connect(master);H.src.start(H.start,0,H.dur)}
    if(!H.b)while(H.st*STEP<Math.min(H.t+.2,H.dur-1.5)){const t=H.start+H.st*STEP;if(H.st*STEP>=H.t)comp(H.st,t,.24);H.st++}
  }
  for(const n of H.n)if(!n.s&&n.t<H.t-WIN){n.s=2;H.combo=0;pulse($('band').querySelector('.al'),'no',300);if(H.g)H.g.gain.value=VOL.tanguera*.7}
  while(H.golpe<H.n.length&&H.n[H.golpe].t<=H.t){H.golpe++;H.paso++;mEl.forEach((e,i)=>e.classList.toggle('dos',(H.paso+i)%2===1))} // cada nota mueve a la banda
  H.down=H.down.map(v=>v-dt);H.fx=H.fx.filter(f=>(f.t-=dt)>0);
  face($('band').querySelector('.al'),'toca');
  put($('pts'),String(S.pts));put($('left'),'Quedan '+reloj(H.dur-Math.max(0,H.t)));
  put($('combo'),H.t<0?String(Math.ceil(-H.t)):H.combo>4?H.combo+' seguidas'+(H.combo>9?' ×'+Math.min(4,1+(H.combo/10|0)):''):'');
  pista();
  if(H.t>H.dur){const r=H.hit/Math.max(1,H.n.length);stopSong();finish(r>=.82?3:r>=.62?2:r>=.38?1:0,`Tocaste ${H.hit} de ${H.n.length} notas. La racha más larga fue de ${H.max}.`)}
}
function pista(){
  if(!cv.w)return;const G=geo(),{w,h,lw,c}=G;cx.clearRect(0,0,w,h);
  const A=at(G,1),s2=1+(h-G.yh)/(G.yh-G.y0)*(1-SM),edge=(k,s)=>c+(k-2)*lw*s;
  cx.save();cx.beginPath();cx.moveTo(edge(0,A.s),A.y);cx.lineTo(edge(4,A.s),A.y);cx.lineTo(edge(4,s2),h);cx.lineTo(edge(0,s2),h);cx.closePath();cx.globalAlpha=.93;cx.fillStyle='#4a2c19';cx.fill();cx.clip();
  if(wood.complete&&wood.naturalWidth){cx.globalAlpha=.35;cx.drawImage(wood,edge(0,s2),A.y,lw*4*s2,h-A.y)}
  cx.globalAlpha=1;
  for(let l=0;l<4;l++)if(H.down[l]>0){cx.fillStyle='rgba(255,226,140,.4)';cx.beginPath();cx.moveTo(edge(l,A.s),A.y);cx.lineTo(edge(l+1,A.s),A.y);cx.lineTo(edge(l+1,s2),h);cx.lineTo(edge(l,s2),h);cx.fill()}
  cx.strokeStyle='#d9b36a';for(let b=Math.ceil(H.t/.8)*.8;b<H.t+AHEAD;b+=.8){const q=at(G,(b-H.t)/AHEAD);cx.lineWidth=2*q.s;cx.beginPath();cx.moveTo(edge(0,q.s),q.y);cx.lineTo(edge(4,q.s),q.y);cx.stroke()}
  cx.strokeStyle='#f3e4c0';cx.lineWidth=2;for(let l=0;l<=4;l++){cx.beginPath();cx.moveTo(edge(l,A.s),A.y);cx.lineTo(edge(l,s2),h);cx.stroke()}
  cx.restore();
  const put=(l,s,y,a)=>{const z=lw*.74*s;cx.globalAlpha=a;if(pua[l].complete&&pua[l].naturalWidth)cx.drawImage(pua[l],c+(l-1.5)*lw*s-z/2,y-z*.57,z,z*1.15);cx.globalAlpha=1};
  cx.fillStyle='#fff7e3';cx.fillRect(edge(0,1),G.yh-2,lw*4,4);
  for(let l=0;l<4;l++){put(l,H.down[l]>0?1.12:1,G.yh,.45)}
  for(let i=H.n.length-1;i>=0;i--){const n=H.n[i];if(n.s===1)continue;const p=(n.t-H.t)/AHEAD;if(p>1||p<-.12)continue;const q=at(G,p);put(n.l,q.s,q.y,n.s===2?.3:1)}
  cx.textAlign='center';
  for(const f of H.fx){const x=c+(f.l-1.5)*lw,k=1-f.t/.35;cx.globalAlpha=1-k;cx.strokeStyle='#ffe27a';cx.lineWidth=6;cx.beginPath();cx.arc(x,G.yh,lw*(.35+.4*k),0,7);cx.stroke();cx.font='700 17px Asap,sans-serif';cx.lineWidth=4;cx.strokeStyle='#33241a';cx.fillStyle='#fff';const s=f.p?'¡Justo!':'Bien',y=G.yh-lw*(.6+.3*k);cx.strokeText(s,x,y);cx.fillText(s,x,y);cx.globalAlpha=1}
  if(matchMedia('(hover:hover)').matches){cx.font='700 16px Asap,sans-serif';cx.fillStyle='#fff';cx.strokeStyle='#33241a';cx.lineWidth=4;'DFJK'.split('').forEach((k,l)=>{cx.strokeText(k,c+(l-1.5)*lw,h-8);cx.fillText(k,c+(l-1.5)*lw,h-8)})}
}
cv.addEventListener('pointerdown',e=>{const G=geo(),r=cv.getBoundingClientRect();lane(clamp(Math.floor((e.clientX-r.left-G.c)/G.lw+2),0,3))});

/* ================= NOCHE 3: A ORDENAR ================= */
const BINS=[['tacho','Basura'],['pileta','Vajilla'],['cajon','Botellas'],['estuche','Partituras']];
const COSAS={plato:[1,'Plato sucio'],cubiertos:[1,'Cubiertos'],botella:[2,'Botella verde'],birra0:[2,'Botella marrón'],servilleta:[0,'Servilleta'],hueso:[0,'Hueso'],vaso:[0,'Vaso de papel'],partitura:[3,'Partituras']};
const LLUEVE=60,PISO=93;
$('bins').innerHTML=BINS.map((b,i)=>`<button class="bin" data-b="${i}">${pic(b[0])}${b[1]}</button>`).join('');
const bEl=$$('.bin');
function start3(){$$('.it').forEach(e=>e.remove());S={pts:0,msg:'',msgT:0,t:LLUEVE,it:[],sel:null,ok:0,caidas:0,bad:0,combo:0,mood:0,dogT:15,dog:0,spawn:.4,joy:0,x:50};
  say('¡Ojo, que llueven cosas! Que no toquen el suelo.',3.5)}
const cae=()=>8.6-2.8*(1-Math.max(0,S.t)/LLUEVE); // segundos que tarda en llegar al suelo
function nuevo(k=rnd(Object.keys(COSAS))){
  let x;do x=12+Math.random()*78;while(Math.abs(x-S.x)<20);S.x=x;
  const e=document.createElement('button');e.className='it';e.innerHTML=pic(k);e.setAttribute('aria-label',COSAS[k][1]);
  const o={k,e,x,y:-8,v:(PISO+8)/cae()};home(o);$('field').append(e);S.it.push(o);
  let sx,sy,mv;
  e.onpointerdown=v=>{if(!run)return;try{e.setPointerCapture(v.pointerId)}catch{}sx=v.clientX;sy=v.clientY;mv=false;o.on=true};
  e.onpointermove=v=>{if(!o.on)return;const dx=v.clientX-sx,dy=v.clientY-sy;if(!mv&&Math.hypot(dx,dy)<8)return;mv=true;e.classList.add('drag');e.style.left=`calc(${o.x}% + ${dx}px)`;e.style.top=`calc(${o.y}% + ${dy}px)`;const b=under(v);bEl.forEach((q,i)=>q.classList.toggle('over',i===b))};
  e.onpointerup=v=>{if(!o.on)return;o.on=false;e.classList.remove('drag');bEl.forEach(q=>q.classList.remove('over'));if(mv){const b=under(v),f=$('field').getBoundingClientRect();o.x=clamp(o.x+(v.clientX-sx)/f.width*100,6,94);o.y=clamp(o.y+(v.clientY-sy)/f.height*100,0,PISO-6);home(o);if(b>=0)drop(o,b)}else pick(o)};
  e.onpointercancel=()=>{o.on=false;e.classList.remove('drag');bEl.forEach(q=>q.classList.remove('over'));home(o)};
  e.onclick=v=>{if(v.detail===0&&run)pick(o)};
}
const home=o=>{o.e.style.left=o.x+'%';o.e.style.top=o.y+'%'};
const under=v=>bEl.findIndex(b=>{const r=b.getBoundingClientRect();return v.clientX>r.left&&v.clientX<r.right&&v.clientY>r.top-14&&v.clientY<r.bottom+14});
function pick(o){S.sel=S.sel===o?null:o;S.it.forEach(q=>q.e.classList.toggle('sel',q===S.sel));sfx.tap()}
function drop(o,b){
  if(COSAS[o.k][0]!==b){S.bad++;S.combo=0;S.mood=1.5;o.y=Math.min(o.y,55);home(o);fly(bEl[b],'Ahí no va');say(`${COSAS[o.k][1]}: va en ${BINS[COSAS[o.k][0]][1].toLowerCase()}.`);sfx.bad();return}
  S.it.splice(S.it.indexOf(o),1);o.e.remove();if(S.sel===o)S.sel=null;S.ok++;S.combo++;const p=50+Math.min(50,S.combo*5);S.pts+=p;pulse(bEl[b],'ok',300);fly(bEl[b],'+'+p);sfx.flip();if(S.combo%6===0){S.joy=2.5;say('¡Qué equipo hacemos!')}
}
function tick3(dt){
  S.t-=dt;S.msgT-=dt;S.mood-=dt;S.joy-=dt;
  if(S.t>0&&(S.spawn-=dt)<=0){nuevo();S.spawn=1.3+1.1*S.t/LLUEVE}
  for(const o of [...S.it]){ // lo que tenés en la mano no cae
    if(o.on)continue;o.y+=o.v*dt;home(o);
    if(o.y>=PISO){S.it.splice(S.it.indexOf(o),1);if(S.sel===o)S.sel=null;S.caidas++;S.combo=0;S.mood=1.2;fly(o.e,'¡Al suelo!');o.e.className='it roto';setTimeout(()=>o.e.remove(),900);sfx.bad()}
  }
  if(S.dog>0){S.dog-=dt;if(S.dog<=0){S.dogT=15;for(const k of ['hueso','servilleta'])nuevo(k);S.mood=2;say('¡El perro revoleó más basura!');sfx.bad()}}
  else if(S.t>5&&(S.dogT-=dt)<=0){S.dog=4;guau($('dog3'));say('¡Volvió el perro!')}
  $('dog3').hidden=!(S.dog>0);
  face($('al3'),S.mood>0||S.dog>0?'susto':S.joy>0||S.combo>=3?'feliz':'cansado');
  put($('say3'),S.msgT>0?S.msg:S.sel?'Ahora tocá dónde va.':'');put($('pts'),String(S.pts));put($('left'),`${reloj(S.t)} · al suelo ${S.caidas}`);$('left').classList.toggle('poco',S.t<=15);
  music();
  if(S.t<=0&&!S.it.length){const r=S.ok/Math.max(1,S.ok+S.caidas);
    finish(r>=.85?3:r>=.65?2:r>=.42?1:0,`Guardaste ${S.ok} ${S.ok===1?'cosa':'cosas'} y ${S.caidas===1?'se cayó 1':'se cayeron '+S.caidas}.`)}
}

/* ---------- El disco ---------- */
/* Oro y Gris, en orden. Con archivo suena entero acá; sin archivo, abre el tema en Spotify */
const DISCO=[['En Esta Tarde Gris',237,'6sjKzEMt46K1LcK752GtYp'],['A Quién Le Puede Importar',212,'7nOyCvjoTHO15qGnyelQbU'],['Gricel',242,'6y3wq3MMsUoV8gG33Dl3Mu'],['Adiós Pampa Mía',180,'6Q2ScYu8p8o4H3msQYu3iv'],['Cuartito Azul',204,'2SnyI2fWzi5bozVmgymgvw','cuartito-entero'],['Tanguera',113,'7IydDedReFov7liPCNqDwu','tanguera'],['La Calesita',227,'1nIKSlTB21faVtlYzOqTSF'],['El Estrellero',234,'58huth9jbrctJLbKZy4X16'],['Cristal',235,'7EQSMqDCd6ho9ROlL4Pahl'],['Una Lágrima Tuya',199,'5lcTmQvYQkOOyFw90kGTeY'],['Oro y Gris',182,'6ERoPo3D3Pmx2L2GaD79BF'],['Uno',281,'45LMgaelAVHNtsRbB9NfRr','uno-entero']];
const aud=$('aud'),spoti=$('spoti');let tema=-1; // spoti: el reproductor de Spotify, solo en la web de La Morada
$('temas').innerHTML=DISCO.map((t,i)=>spoti&&!t[3]?'':`<li>${t[3]?`<button class="tema" data-i="${i}"><i class="pl"></i><span>${t[0]}</span><em>${reloj(t[1])}</em><u></u></button>`:`<a class="tema" href="https://open.spotify.com/track/${t[2]}" target="_blank" rel="noopener"><i></i><span>${t[0]}</span><em>Spotify</em></a>`}</li>`).join('');
const enteros=DISCO.filter(t=>t[3]).length;put($('discoS'),spoti?'Estos temas suenan enteros acá. Abajo está el disco completo.':enteros===DISCO.length?'Tocá un tema y suena entero acá.':`${enteros} temas suenan enteros acá; los demás se abren en Spotify.`);
function pinta(){for(const b of $$('button.tema')){const yo=+b.dataset.i===tema,s=yo&&!aud.paused;b.classList.toggle('son',s);b.setAttribute('aria-label',(s?'Pausar ':'Escuchar ')+DISCO[b.dataset.i][0]);b.lastChild.style.transform=`scaleX(${yo&&aud.duration?aud.currentTime/aud.duration:0})`}}
function poner(i){stopBg();if(i===tema&&aud.src){if(aud.paused)aud.play().catch(()=>{});else aud.pause();return}
  tema=i;aud.src=`audio/${DISCO[i][3]}.mp3`;aud.play().catch(()=>{});pinta()}
$('temas').onclick=e=>{const b=e.target.closest('button.tema');if(b)poner(+b.dataset.i)};
for(const n of ['play','pause','timeupdate'])aud.addEventListener(n,pinta);
aud.addEventListener('error',()=>{if(tema<0)return;put($('discoS'),'No se pudo cargar el tema. Probá de nuevo o escuchalo en Spotify.');tema=-1;pinta()});
aud.addEventListener('ended',()=>{const n=DISCO.findIndex((t,i)=>i>tema&&t[3]);if(n>=0)poner(n);else{tema=-1;pinta()}});
const callar=()=>{if(!aud.paused)aud.pause();if(spoti&&spoti.src)spoti.src=spoti.dataset.src};
const abreSpoti=()=>{if(spoti&&!spoti.src)spoti.src=spoti.dataset.src};
addEventListener('blur',()=>setTimeout(()=>{if(spoti&&document.activeElement===spoti){stopBg();if(!aud.paused)aud.pause()}},0)); // al tocar Spotify se calla lo demás
$('verDisco').onclick=()=>{$('discoAca').append($('links'));$('links').hidden=false;abreSpoti();show('disco')};$('discoMenu').onclick=()=>menu();

/* ---------- Pantallas y reloj ---------- */
const STARTS=[start1,start2,start3],TICKS=[tick1,tick2,tick3];
function menu(){run=false;stopSong();stopBg();if(ac)ac.resume();hush();show('menu');
  $('levels').innerHTML=LV.map((l,i)=>{const lock=i&&!best[i-1];return `<button class="lv" data-l="${i}" ${lock?'disabled':''}><span>${l.n}<small>${lock?'Ganá una púa en el anterior':l.d}</small></span>${picks(best[i])}</button>`}).join('')}
function intro(i){lvl=i;pedir(i);put($('inT'),LV[i].n);$('inL').innerHTML=LV[i].how.filter(t=>!/teclado/.test(t)||matchMedia('(hover:hover)').matches).map(t=>`<li>${t}</li>`).join('');put($('song'),['Suena Cuartito Azul, por Gorriones.','Tocás Tanguera, por Gorriones.','Suena Uno, por Gorriones.'][i]);show('intro');$('play').focus()}
async function cargarHero(){
  $('play').disabled=true;put($('play'),'Cargando el tema…');
  const b=ac&&await track('tanguera');if(b)hero=analizar(b);else{sinHero=true}
  $('play').disabled=false;put($('play'),'Empezar');if(lvl===1&&!$('intro').hidden)start(1);
}
function start(i){audio();callar();if(i===1&&!hero&&!sinHero){cargarHero();return}stopSong();stopBg();if(i!==1)playBg(i?'uno':'cuartito');$('left').classList.remove('poco');lvl=i;step=0;$('game').dataset.l=i;for(let k=0;k<3;k++)$('l'+k).hidden=k!==i;show('');STARTS[i]();run=true}
const chin=()=>{for(const t of [.15,.5,.6])for(const m of [96,103,108])pluck(m,ac&&ac.currentTime+t+Math.random()*.03,.25)};
function finish(n,txt){
  run=false;hush(); // la música sigue en el festejo
  if(lvl===1)setTimeout(()=>{if(!run&&!bg&&aud.paused&&!$('end').hidden&&lvl===1)playBg('cuartito')},2800);
  best[lvl]=Math.max(best[lvl],n);try{localStorage.setItem('asado-noches',JSON.stringify(best))}catch{}
  const tot=best.reduce((a,b)=>a+b,0),fin=lvl===2&&n>1&&tot>=5;
  $('end').dataset.l=lvl;const mesa=lvl===1&&!!src.brindis;$('endBand').hidden=mesa;$('brindis').hidden=!mesa;if(lvl===1){setTimeout(()=>{const b=mesa?$('brindis'):$('endBand');if(b.offsetWidth)fly(b,'¡Salud!')},350);chin()}
  put($('endT'),fin?'¡Un aplauso para el asador!':[['Pidieron empanadas','Zafó el asado','¡Buen asado!','¡Asado de campeonato!'],['Se cortó la cuerda','Sonó finito','¡Qué bien sonó!','¡Otra, otra!'],['Mañana seguimos','Medio ordenado','¡Patio limpito!','¡Quedó un chiche!']][lvl][n]);
  $('endP').innerHTML=picks(n);
  put($('endS'),`${S.pts} aplausos. ${txt}`+(lvl===2&&!fin?n<2?' Que se te caigan menos cosas y te hacen el aplauso.':` Juntá ${5-tot} ${5-tot===1?'púa más':'púas más'} entre los tres niveles para que te hagan el aplauso.`:''));
  face($('endBand').querySelector('.al'),fin||lvl===1?'birra':n?'feliz':'cansado');
  put($('sono'),`Sonó ${['Cuartito Azul','Tanguera','Uno'][lvl]}, por Gorriones. Está en el disco Oro y Gris.`);$('next').hidden=lvl===2||!best[lvl];$('end').firstElementChild.append($('links'));$('links').hidden=lvl!==2;if(lvl===2)abreSpoti();show('end');$('end').scrollTop=0;
  if(fin){applause(6);for(let i=0;i<40;i++){const p=document.createElement('img');p.src=`img/pua${i%4}.webp`;p.alt='';p.className='pk';p.style.left=Math.random()*96+'%';p.style.animationDelay=Math.random()*2.5+'s';document.body.append(p);setTimeout(()=>p.remove(),6500)}}
  else if(n){sfx.good();if(n>1)applause(2.5)}
}
let prev=0;
function frame(t){const dt=Math.min(.05,(t-prev)/1000);prev=t;if(run)TICKS[lvl](dt);requestAnimationFrame(frame)}
requestAnimationFrame(frame);

addEventListener('pointerdown',()=>{if(run&&ac&&ac.state!=='running')ac.resume()}); // vuelve el sonido tras una llamada
const act=(l,f)=>()=>{if(run&&lvl===l)f()};
sEl.forEach((e,i)=>e.onclick=act(0,()=>tapSlot(i)));cEl.forEach((e,i)=>e.onclick=act(0,()=>coal(i)));
$('tray').onclick=e=>{const b=e.target.closest('.cut');if(b&&run)select(b.dataset.k)};
$('dog').onclick=act(0,()=>hitEv('dog'));$('fis').onclick=act(0,()=>hitEv('fis'));$('fernet').onclick=act(0,fernet);
$('beer').onpointerdown=e=>{e.preventDefault();pourOn()};addEventListener('pointerup',pourOff);addEventListener('pointercancel',pourOff);$('beer').oncontextmenu=e=>e.preventDefault();
$('beer').onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();pourOn()}};$('beer').onkeyup=e=>{if(e.key===' '||e.key==='Enter')pourOff()};
$('dog3').onclick=act(2,()=>{S.dog=0;S.dogT=15;S.pts+=20;fuira($('dog3'));say('¡Fuera, bicho!')});
bEl.forEach((b,i)=>b.onclick=act(2,()=>{if(S.sel)drop(S.sel,i);else say('Primero tocá algo de lo que cae.')}));
$('levels').onclick=e=>{const b=e.target.closest('.lv');if(b)intro(+b.dataset.l)};
$('play').onclick=()=>start(lvl);$('inBack').onclick=$('toMenu').onclick=$('quit').onclick=menu;
$('again').onclick=()=>start(lvl);$('next').onclick=()=>intro(lvl+1);
const pause=()=>{if(!run)return;run=false;S.pouring=false;hush();if(ac)ac.suspend();show('paused')},resume=()=>{if(ac)ac.resume();show('');run=true};
$('pause').onclick=pause;$('resume').onclick=resume;
$('snd').onclick=()=>{on=!on;if(master)master.gain.value=on?.9:0;put($('snd'),'Sonido: '+(on?'sí':'no'))};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(run)pause();else if(ac)ac.suspend()}else if(ac&&$('paused').hidden)ac.resume()});
addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
  if(k==='p'){if(run)pause();else if(!$('paused').hidden)resume();return}
  if(!run)return;
  if(lvl===1){const l='dfjk'.indexOf(k);if(l>=0)lane(l)}
  if(lvl===0){const s='qweasd'.indexOf(k),c='zxc'.indexOf(k);if(s>=0)tapSlot(s);else if(c>=0)coal(c);else if(k==='b')pourOn();else if(k==='f')hitEv(S.ev);else if(k>='1'&&k<='5')select(KS[k-1])}
});
addEventListener('keyup',e=>{if(e.key.toLowerCase()==='b')pourOff()});
menu();
/* Para probar el juego desde la consola */
window.asado={get S(){return S},get H(){return H},get hero(){return hero},get bg(){return bg},get ac(){return ac},TICKS,COSAS,start,menu,tapSlot,coal,select,pourOn,pourOff,hitEv,fernet,lane,drop,analizar,get run(){return run},set run(v){run=v}};
}
