'use strict';
const CATS={
 telepatia:{n:'Telepatía',c:'#a98bff',t:30,help:'Contad hasta tres y decid algo los dos a la vez. Tenéis que coincidir.'},
 mimica:{n:'Mímica',c:'#ff9448',t:45,help:'Solo gestos, sin hablar.'},
 nostalgia:{n:'Nostalgia',c:'#45c4f5',t:30,help:'Una sola respuesta por equipo.'},
 dibujo:{n:'Dibujo',c:'#6fd35f',t:60,help:'Ni hablar, ni gestos, ni letras o números.'},
 prohibido:{n:'Prohibido',c:'#ff6b86',t:45,help:'Descríbelo sin decir las palabras prohibidas.'},
 tararea:{n:'Tararea',c:'#ffd02e',t:40,help:'Tararea la canción sin letra.'}
};
const ESP={
 comodin:{n:'Comodín',txt:'Elegid categoría y jugad por su quesito.',go:'Elegir categoría'},
 retro:{n:'Marcha atrás',bad:1,txt:'Retrocedéis tres casillas y jugáis la que os toque.',go:'Retroceder 3'},
 prenda:{n:'Prenda',bad:1,txt:'Cumplid la prenda o perdéis un quesito.'},
 siesta:{n:'Siesta',bad:1,txt:'Os habéis quedado fritos: perdéis también el próximo turno.',go:'A dormir'},
 robo:{n:'Robo',txt:'Quitadle a un rival un quesito que os falte.'},
 raton:{n:'Ratón',bad:1,txt:'Un ratón se zampa uno de vuestros quesitos.',go:'Adiós, quesito'},
 crono:{n:'Contrarreloj',bad:1,txt:'Categoría al azar, la mitad de tiempo y sin quesito.',go:'Aceptar el reto'}
};
const KEYS=Object.keys(CATS), COL=['#e0314b','#2f6bff','#12924a','#c2570c'];
/* 42 casillas: 8 especiales, 12 con quesito (dos por categoría) y 22 normales */
const N=42, QUES=new Set(), SQ=(()=>{
 const q=Array(N).fill(null),ct={};
 [0,5,10,15,21,26,31,36].forEach((p,i)=>q[p]=['comodin','retro','prenda','siesta','robo','raton','retro','crono'][i]);
 [2,7,9,12,17,19].forEach((p,i)=>[[p,i],[p+21,(i+3)%6]].forEach(([x,c])=>{q[x]=KEYS[c];QUES.add(x)}));
 for(let i=0;i<N;i++)if(!q[i]){
  const near=[-2,-1,1,2].map(d=>q[(i+d+N)%N]),k=KEYS.filter(k=>!near.includes(k)).sort((a,b)=>(ct[a]||0)-(ct[b]||0))[0];
  q[i]=k;ct[k]=(ct[k]||0)+1;
 }
 return q})();
const nameSq=i=>QUES.has(i)?'Quesito de '+CATS[SQ[i]].n:info(SQ[i]).n;
/* Recorrido ondulado con casillas a la misma distancia */
const PATH=(()=>{const M=4000;let W=1,H=1;const pt=j=>{const a=j/M*2*Math.PI-Math.PI/2,r=1-.4*Math.cos(4*a);return{x:W*r*Math.cos(a),y:H*r*Math.sin(a)}};
 const all=Array.from({length:M},(_,j)=>pt(j));W=494/Math.max(...all.map(p=>p.x));H=414/Math.max(...all.map(p=>p.y));
 const L=[0];for(let j=1;j<=M;j++){const p=pt(j-1),q=pt(j);L.push(L[j-1]+Math.hypot(q.x-p.x,q.y-p.y))}
 let j=0;return Array.from({length:N},(_,i)=>{while(L[j]<L[M]*i/N)j++;return pt(j)})})();
const mod=i=>((i%N)+N)%N;
const EXTRA={mimica:['','','Sin manos','De rodillas','A cámara lenta'],dibujo:['','','Con la mano mala','Sin levantar el dedo','Con los ojos cerrados']};
const $=s=>document.querySelector(s), app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const rnd=n=>Math.floor(Math.random()*n), pickOf=a=>a[rnd(a.length)];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const qs=new URLSearchParams(location.search);
function peerOpts(){const s=qs.get('srv');if(!s)return{};const[h,p]=s.split(':');return{host:h,port:+p,path:'/',secure:false}}
let ac;function beep(f,d=.15,at=0){try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
const tune=(...n)=>n.forEach((f,i)=>beep(f,.22,i*.12));
const ic=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONOS[k]}</svg>`;
const info=k=>CATS[k]||ESP[k];
const tag=k=>`<span class="tag ${info(k).bad?'bad':''}" style="${CATS[k]?'--c:'+CATS[k].c:''}">${ic(k)}${info(k).n}</span>`;
function paint(cv,s){const x=cv.getContext('2d');x.lineWidth=6;x.lineCap='round';x.strokeStyle='#1d1747';x.beginPath();x.moveTo(s[0]*600,s[1]*600);x.lineTo(s[2]*600+.1,s[3]*600);x.stroke()}
function confetti(n){for(let i=0;i<n;i++){const d=document.createElement('i');d.className='conf';d.style.cssText=`left:${rnd(100)}vw;background:${CATS[pickOf(KEYS)].c};animation-delay:${Math.random()*1.2}s`;document.body.append(d);setTimeout(()=>d.remove(),4500)}}
function cardHTML(card){
 if(!card)return'';
 const a=card.text.split(';'),st=`style="--c:${CATS[card.cat].c}"`;
 if(card.cat==='prohibido')return`<div class="card" ${st}>${esc(a[0])}<p>${a[1].split(',').map(w=>`<s>${esc(w.trim())}</s>`).join('')}</p></div>`;
 if(card.cat==='nostalgia')return`<div class="card" ${st}>${esc(a[0])}<p>Respuesta: ${esc(a[1]||'')}</p></div>`;
 if(card.cat==='tararea')return`<div class="card" ${st}>${esc(a[0])}<p>${esc(a[1]||'')}</p></div>`;
 return`<div class="card" ${st}>${esc(a[0])}${card.extra?`<p>Reto: ${esc(card.extra)}</p>`:''}</div>`;
}
/* Quesera: seis porciones, una por categoría */
const P=(r,deg)=>[r*Math.cos(deg*Math.PI/180),r*Math.sin(deg*Math.PI/180)].map(v=>v.toFixed(1)).join(' ');
function pie(q,r,rim,isNew){
 return`<circle r="${r}" fill="${rim}" stroke="#1d1747" stroke-width="${r*.06}"/>`+KEYS.map((k,i)=>{
  const a=i*60-90,on=q.includes(k),R=r*.86,g=3;
  const holes=on&&r>60?[[.36,30,.05],[.76,11,.055],[.8,47,.04]].map(([d,o,s])=>{const[x,y]=P(R*d,a+o).split(' ');return`<circle cx="${x}" cy="${y}" r="${R*s}" fill="#1d1747" opacity=".2"/>`}).join(''):'';
  return`<g ${on&&isNew===k?'class="new"':''}><path d="M${P(R*.06,a+30)}L${P(R,a+g)}A${R} ${R} 0 0 1 ${P(R,a+60-g)}Z" fill="${on?CATS[k].c:'#1d1747'}" opacity="${on?1:.28}" ${on?`stroke="#1d1747" stroke-width="${r*.025}" stroke-linejoin="round"`:''}/>${holes}</g>`}).join('');
}
const pieSVG=(q,col,nw)=>`<svg viewBox="-104 -104 208 208" role="img" aria-label="${q.length} quesitos">${pie(q,100,col,nw)}</svg>`;

/* ───────── PANTALLA PRINCIPAL ───────── */
function host(){
 let S, peer, conns={}, strokes=[], tick, netOk=false, msg='', opened=false, fx=null, fxT=-1;
 let saved=store.get('gs-partida3');
 const fresh=()=>({code:Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ'[rnd(24)]).join(''),phase:'lobby',nt:4,need:4,players:{},names:['Equipo Rojo','Equipo Azul','Equipo Verde','Equipo Naranja'],pos:[0,0,0,0],q:[[],[],[],[]],nap:[0,0,0,0],turn:0,used:{},who:[0,0,0,0],die:0,note:''});
 S=fresh();
 const custom=()=>store.get('gs-cartas')||{};
 function draw1(k){
  const mineC=custom()[k]||[],d=CARTAS[k].split('|').concat(mineC);
  S.used[k]=S.used[k]||[];
  let free=d.filter(c=>!S.used[k].includes(c));
  if(!free.length){S.used[k]=[];free=d}
  const mine=free.filter(c=>mineC.includes(c));
  const c=mine.length&&Math.random()<.35?pickOf(mine):pickOf(free);
  S.used[k].push(c);
  return{cat:k,text:c,extra:EXTRA[k]?pickOf(EXTRA[k]):''};
 }
 const teamPlayers=t=>Object.entries(S.players).filter(([,p])=>p.team===t);
 const online=t=>teamPlayers(t).filter(([id])=>conns[id]&&conns[id].open);
 const stake=t=>S.final?'Prueba final':S.ques?(S.q[t].includes(S.card.cat)?'Este quesito ya lo tenéis':'Os jugáis el quesito'):S.half?'Contrarreloj, sin quesito':'Casilla normal, sin quesito';
 function performers(){
  const l=online(S.turn);if(!l.length||!S.card)return[];
  const i=S.who[S.turn]%l.length;
  return S.card.cat==='telepatia'&&l.length>1?[l[i][0],l[(i+1)%l.length][0]]:[l[i][0]];
 }
 const total=()=>Math.round(CATS[S.card.cat].t*(S.half?.5:1));
 const left=()=>S.endsAt?Math.max(0,Math.ceil((S.endsAt-Date.now())/1000)):total();
 const full=t=>S.q[t].length>=S.need;
 const robbable=()=>S.names.slice(0,S.nt).map((n,t)=>t).filter(t=>t!==S.turn&&S.q[t].some(k=>!S.q[S.turn].includes(k)));

 /* Botones que puede pulsar cada uno (pid nulo = la tele) */
 function options(pid){
  const tv=pid==null, mine=tv||S.players[pid].team===S.turn, rival=tv||!mine, perf=tv||performers().includes(pid), o=[];
  const add=(a,label,cls='',v)=>o.push({a,label,cls,v});
  const cats=()=>KEYS.forEach(k=>add('pick',CATS[k].n,'cat:'+k,k));
  if(S.phase==='turn'&&mine)add('roll',full(S.turn)?'Jugar la prueba final':'Tirar el dado');
  if(S.phase==='move'&&mine)[-1,1].forEach(d=>{const i=mod(S.pos[S.turn]+d*S.die),k=SQ[i];add('dir',nameSq(i)+(d<0?' ↺':' ↻'),CATS[k]?'cat:'+k:'sec',d)});
  if(S.phase==='choose'&&(S.final?rival:mine))cats();
  if(S.phase==='special'){
   if(S.sp==='prenda'){if(rival){add('dare','Cumplida','ok',1);add('dare','No la cumplen','ko',0)}}
   else if(S.sp==='robo'){if(mine){const r=robbable();r.forEach(t=>add('rob','Robar a '+S.names[t],'team:'+t,t));if(!r.length)add('rob','No hay nada que robar','sec',-1)}}
   else if(mine)add('go',ESP[S.sp].go);
  }
  if(S.phase==='ready'&&perf){add('start','Empezar');add('skip','Otra carta','sec')}
  if(S.phase==='timeup'&&rival){add('ko','Siguiente turno');add('ok','Sí lo habían acertado','sec')}
  if(S.phase==='play'){
   const k=S.card.cat;
   if(tv||(k==='nostalgia'&&rival)||(perf&&k!=='nostalgia'&&S.phase==='play'))add('ok','Acertado','ok');
   if(tv||(k==='nostalgia'&&rival))add('ko','Fallado','ko');
   else if(k==='prohibido'&&rival&&S.phase==='play')add('ko','¡Ha dicho una prohibida!','ko');
  }
  return o;
 }
 /* Correcciones del administrador (solo en la tele) */
 function snap(){const{undo,players,used,...x}=S;S.undo=JSON.stringify(x)}
 function undo(){
  if(!S.undo||S.phase==='moving')return;
  clearInterval(tick);const{players,used}=S;S={...JSON.parse(S.undo),players,used,undo:null};
  if(S.phase==='play'||S.phase==='timeup'){S.phase='timeup';S.redo=true}
  strokes=[];closeFix();render();
 }
 function toggle(t,k){
  const q=S.q[t],i=q.indexOf(k);i<0?q.push(k):q.splice(i,1);S.undo=null;
  if(S.final&&!full(S.turn)){clearInterval(tick);clearTurn();S.note='Quesitos corregidos.'}
  render();fixHTML();
 }
 function closeFix(){const d=$('#fix');if(d&&d.open)d.close()}
 function fixHTML(){
  $('#fix').innerHTML=`<h2>Corregir</h2><button data-a="undo" ${S.undo&&S.phase!=='moving'?'':'disabled'}>Deshacer la última jugada</button><p>Toca un quesito para ponerlo o quitarlo.</p>${S.names.slice(0,S.nt).map((n,t)=>`<div class="fixrow"><b style="color:${COL[t]}">${esc(n)}</b><div>${KEYS.map(k=>{const on=S.q[t].includes(k);return`<button data-a="toggle" data-t="${t}" data-k="${k}" aria-pressed="${on}" aria-label="${CATS[k].n}, ${esc(n)}" title="${CATS[k].n}" style="${on?'background:'+CATS[k].c:''}">${ic(k)}</button>`}).join('')}</div></div>`).join('')}<button class="sec" data-a="closefix">Cerrar</button>`;
 }
 function act(a,v,pid){
  if(!options(pid).some(o=>o.a===a&&(o.v===undefined||String(o.v)===String(v))))return;
  if(['ok','rob','dare','go'].includes(a)||(a==='ko'&&S.phase==='timeup'))snap();
  ({roll,dir:()=>move(+v),go:special,dare:()=>{if(+v)pass('Prenda cumplida.');else pass(lose('No cumplen la prenda'))},rob:()=>rob(+v),
   pick:()=>prepare(v,!S.final),start,skip:()=>{S.card=draw1(S.card.cat);render()},ok:()=>resolve(true),ko:()=>S.phase==='play'?reveal(false):resolve(false)})[a]();
 }

 function connect(){
  const p=peer=new Peer('gran-sobremesa-'+S.code,peerOpts());
  p.on('open',()=>{netOk=true;msg='';net()});
  p.on('disconnected',()=>{netOk=false;net();setTimeout(()=>!p.destroyed&&p.disconnected&&p.reconnect(),2000)});
  p.on('error',e=>{
   if(e.type==='unavailable-id'){setTimeout(()=>{if(p===peer){p.destroy();connect()}},3000);return}
   if(e.type!=='peer-unavailable'){msg='Los móviles no pueden conectarse. Revisa internet o jugad solo con esta pantalla.';net()}});
  p.on('connection',c=>{
   let pid;
   c.on('data',m=>{
    if(!m)return;
    if(m.t==='join'){
     pid=String(m.pid);conns[pid]=c;
     S.players[pid]={name:String(m.name).slice(0,16),team:Math.min(Math.max(0,m.team|0),S.nt-1)};
     render();if(S.phase==='play'&&S.card.cat==='dibujo'&&performers().includes(pid))c.send({t:'strokes',s:strokes});
    }else if(pid&&conns[pid]===c&&S.players[pid]){
     const pf=S.phase==='play'&&S.card.cat==='dibujo'&&performers().includes(pid);
     if(m.t==='draw'){if(pf&&Array.isArray(m.s)){strokes.push(m.s);const cv=$('#cv');if(cv)paint(cv,m.s)}}
     else if(m.t==='clear'){if(pf){strokes=[];ink()}}
     else if(m.t==='act')act(m.a,m.v,pid);
    }
   });
   c.on('close',()=>{if(conns[pid]===c){delete conns[pid];render()}});
  });
 }
 const net=()=>{if(S.phase==='lobby')render()};
 function sync(){
  for(const[id,c]of Object.entries(conns)){
   const p=S.players[id];if(!c.open||!p)continue;
   const isPerf=performers().includes(id), mine=p.team===S.turn, k=S.card&&S.card.cat, live=S.phase==='play';
   let card=null;
   if(S.card){
    if(isPerf&&['mimica','tararea','dibujo','prohibido'].includes(k))card=S.card;
    if(!mine&&(k==='prohibido'||(k==='nostalgia'&&live)))card=S.card;
    if((isPerf&&k==='telepatia'&&live)||S.phase==='timeup')card=S.card;
   }
   c.send({t:'state',phase:S.phase,team:p.team,teamName:S.names[p.team],turnName:S.names[S.turn],mine,isPerf,cat:k||null,card,left:S.phase==='play'?left():null,total:S.card?total():0,final:!!S.final,time:!!S.time,stake:S.card?stake(S.turn):'',
    sp:S.phase==='special'?S.sp:null,dare:S.dare||'',winner:S.phase==='end'?S.names[S.winner]:null,q:S.q[p.team],need:S.need,opts:S.phase==='lobby'||S.phase==='end'?[]:options(id)});
  }
 }

 /* Turnos */
 async function roll(){
  if(full(S.turn)){S.final=true;S.phase='choose';S.note='';render();return}
  S.phase='moving';S.note='';render();
  for(let i=0;i<11;i++){S.die=1+rnd(6);dice();beep(300+rnd(300),.05);await wait(80)}
  beep(780,.2);await wait(250);S.phase='move';render();
 }
 async function walk(d,n){for(let i=0;i<n;i++){S.pos[S.turn]=mod(S.pos[S.turn]+d);tokens();beep(d===S.dir?420+i*50:420-i*70,.09);await wait(230)}}
 async function move(d){
  S.dir=d;S.phase='moving';render();await walk(d,S.die);await wait(200);
  const k=SQ[S.pos[S.turn]];
  if(CATS[k]){prepare(k,QUES.has(S.pos[S.turn]));return}
  S.sp=k;S.dare=k==='prenda'?pickOf(PRENDAS.split('|')):'';S.phase='special';
  ESP[k].bad?tune(330,247,185):tune(523,784);render();
 }
 async function special(){
  if(S.sp==='comodin'){S.phase='choose';render()}
  else if(S.sp==='retro'){S.phase='moving';render();await walk(-S.dir,3);await wait(200);prepare(SQ[S.pos[S.turn]],QUES.has(S.pos[S.turn]))}
  else if(S.sp==='siesta'){S.nap[S.turn]=1;pass('')}
  else if(S.sp==='raton')pass(lose('El ratón ataca'));
  else if(S.sp==='crono'){S.half=true;prepare(pickOf(KEYS))}
 }
 function lose(why){
  const q=S.q[S.turn];if(!q.length)return why+', pero no tenían quesitos que perder.';
  const k=q.splice(rnd(q.length),1)[0];tune(300,200);return`${why}: ${S.names[S.turn]} pierde el quesito de ${CATS[k].n}.`;
 }
 function rob(t){
  if(t<0){pass('Nadie tenía un quesito que robar.');return}
  const k=pickOf(S.q[t].filter(x=>!S.q[S.turn].includes(x)));
  S.q[t].splice(S.q[t].indexOf(k),1);S.q[S.turn].push(k);fx=k;fxT=S.turn;tune(523,659,784);
  pass(`${S.names[S.turn]} roba el quesito de ${CATS[k].n} a ${S.names[t]}.`);
 }
 function pass(note){
  S.note=note;
  do{S.turn=(S.turn+1)%S.nt;if(!S.nap[S.turn])break;S.nap[S.turn]=0;S.note+=` ${S.names[S.turn]} está de siesta y no juega.`}while(true);
  clearTurn();render();
 }
 function clearTurn(){S.card=null;S.final=false;S.half=false;S.ques=false;S.redo=false;S.sp=null;S.phase='turn';S.endsAt=null}
 function prepare(k,ques){S.card=draw1(k);S.ques=!!ques;S.redo=false;S.sp=null;S.phase='ready';S.endsAt=null;strokes=[];render()}
 function start(){S.phase='play';S.endsAt=Date.now()+total()*1000;strokes=[];run();tune(660,880);render()}
 function run(){
  clearInterval(tick);let last;
  tick=setInterval(()=>{
   const s=left(),el=$('.clock');
   if(el){el.textContent=s;el.style.setProperty('--p',Math.max(0,(S.endsAt-Date.now())/1000/total()));el.classList.toggle('low',s<=10)}
   if(s!==last&&s<=5&&s>0)beep(600,.08);last=s;
   if(!s)reveal(true)
  },100);
 }
 /* Fallo o fin del tiempo: la respuesta ocupa toda la pantalla */
 function reveal(time){clearInterval(tick);S.phase='timeup';S.time=time;time?beep(150,.9):tune(300,220);render()}
 function revealHTML(){
  const k=S.card.cat,a=S.card.text.split(';'),big=k==='nostalgia'?a[1]:a[0];
  const pre=k==='telepatia'?'Había que coincidir en':'La respuesta era',sub=k==='nostalgia'?a[0]:k==='tararea'?a[1]:'';
  return`<p class="why">${ic(k)} ${S.redo?'Corregid el resultado.':S.time?'¡Tiempo!':'¡Fallo!'} ${pre}</p><p class="ans ${big.length>26?'long':''}">${esc(big)}</p>${sub?`<p class="sub">${esc(sub)}</p>`:''}<div class="btns">${options(null).map(btn).join('')}</div>`;
 }
 function resolve(ok){
  clearInterval(tick);const t=S.turn,k=S.card.cat,a=S.card.text.split(';');
  const sol=k==='telepatia'?'':k==='nostalgia'?` Era: ${a[1]}.`:` Era «${a[0]}».`;
  S.who[t]++;
  if(ok&&S.final){S.winner=t;S.card=null;S.phase='end';tune(523,659,784,1047,1319);confetti(90);render();return}
  if(!ok){pass('Fallo.'+sol);return}
  tune(659,784,988);
  let note='¡Acierto!';
  if(S.ques&&!S.q[t].includes(k)){S.q[t].push(k);fx=k;fxT=t;confetti(18);note=`¡Quesito de ${CATS[k].n} para ${S.names[t]}!`}
  if(full(t))note+=' Ya podéis ir a por la prueba final.';
  clearTurn();S.note=note+' Volvéis a tirar.';render();
 }

 /* Dibujo de la pantalla */
 function boardSVG(){
  let rays='',h='';
  for(let i=0;i<24;i+=1)rays+=`<path d="M0 0L${P(900,i*15)}L${P(900,i*15+7.5)}Z" fill="#ffd34d"/>`;
  const road='M'+PATH.map(p=>p.x.toFixed(1)+' '+p.y.toFixed(1)).join('L')+'Z';
  h+=`<defs><clipPath id="cb"><rect x="-572" y="-492" width="1144" height="984" rx="54"/></clipPath></defs><rect x="-572" y="-492" width="1144" height="984" rx="54" fill="#ffe27f"/><g clip-path="url(#cb)">${rays}</g><rect x="-572" y="-492" width="1144" height="984" rx="54" fill="none" stroke="#1d1747" stroke-width="12"/>`;
  h+=`<path d="${road}" fill="#fff" fill-opacity=".55" stroke="#1d1747" stroke-width="38" stroke-linejoin="round"/><path d="${road}" fill="none" stroke="#fff" stroke-width="25" stroke-linejoin="round"/>`;
  SQ.forEach((k,i)=>{
   const sp=ESP[k],{x,y}=PATH[i],fill=sp?(sp.bad?'#1d1747':'#fff'):CATS[k].c,fg=sp&&sp.bad?'#fff':'#1d1747';
   const g=(z,x=0,y=0,k2=k,c=fg)=>`<g transform="translate(${x} ${y}) scale(${z}) translate(-12 -12)" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONOS[k2]}</g>`;
   let in_;
   if(sp)in_=`<rect class="shape" x="-31" y="-31" width="62" height="62" rx="12" transform="rotate(45)" fill="${fill}"/>${g(1.8)}`;
   else if(QUES.has(i))in_=`<circle class="shape" r="47" fill="#fff"/><circle r="37" fill="${fill}" stroke="#1d1747" stroke-width="4"/>${g(1.95)}<g transform="translate(31 -33)"><circle r="19" fill="#ffd02e" stroke="#1d1747" stroke-width="4"/>${g(1.02,0,-1,'quesito')}</g>`;
   else in_=`<circle class="shape" r="31" fill="${fill}"/>${g(1.5)}`;
   h+=`<g class="sq" data-i="${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${in_}</g>`;
  });
  return h+`<g class="logo" text-anchor="middle"><text y="-92">La Gran</text><text y="-18">Sobremesa</text></g><rect x="-66" y="24" width="132" height="132" rx="28" fill="#fff" stroke="#1d1747" stroke-width="9"/><g id="die"></g><g id="toks"></g>`;
 }
 /* La ficha de cada equipo es su quesera: ahí se ven los quesitos ganados */
 function tokens(){
  const at=i=>full(i)?-1:S.pos[i];
  for(let t=0;t<S.nt;t++){
   const g=$('#tk'+t);if(!g)continue;
   const same=[...Array(S.nt).keys()].filter(i=>at(i)===at(t)),n=same.length,j=same.indexOf(t);
   let x,y;
   if(full(t)){x=[-165,165,-165,165][t];y=[60,60,165,165][t]}
   else{const p=PATH[S.pos[t]],q=PATH[mod(S.pos[t]+1)],o=PATH[mod(S.pos[t]-1)],l=Math.hypot(q.x-o.x,q.y-o.y),tx=(q.x-o.x)/l,ty=(q.y-o.y)/l;
    // (−ty, tx) apunta hacia dentro del recorrido
    const[u,v]=n===1?[0,36]:n===2?[[-42,46],[42,46]][j]:[[-46,40],[46,40],[0,-42],[0,112]][j];
    x=p.x+tx*u-ty*v;y=p.y+ty*u+tx*v}
   g.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(.86)`;
   g.classList.toggle('on',t===S.turn);
   g.innerHTML=`<circle cy="9" r="51" fill="#1d1747"/><circle class="halo" r="50" fill="#fff" stroke="#1d1747" stroke-width="5"/>${pie(S.q[t],46,COL[t],t===fxT?fx:null)}`;
  }
  const act=$('#tk'+S.turn);if(act&&act.nextSibling)act.parentNode.append(act);
 }
 function dice(){
  const d=S.die||6,m={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
  $('#die').innerHTML=m[d].map(([x,y])=>`<circle cx="${x*34}" cy="${90+y*34}" r="12" fill="#1d1747"/>`).join('');
 }
 function ink(){const cv=$('#cv');if(!cv)return;cv.getContext('2d').clearRect(0,0,600,600);strokes.forEach(s=>paint(cv,s))}
 function btn(o){
  const[ty,v]=o.cls.split(':');
  const st=ty==='cat'?`style="background:${CATS[v].c}"`:ty==='team'?`style="background:${COL[v]};color:#fff"`:'';
  return`<button data-a="${o.a}" ${o.v!==undefined?`data-v="${o.v}"`:''} class="${ty==='cat'||ty==='team'?'':o.cls}" ${st}>${ty==='cat'?ic(v):''}${esc(o.label)}</button>`;
 }
 function panel(){
  const t=S.turn,B=`<div class="btns">${options(null).map(btn).join('')}</div>`,nm=esc(S.names[t]);
  const legend=`<div class="legend"><span class="tag" style="--c:#fff;box-shadow:inset 0 0 0 2px var(--ink)">${ic('quesito')}Casilla grande: da quesito</span>${KEYS.concat(Object.keys(ESP)).map(tag).join('')}</div>`;
  if(S.phase==='turn')return`${S.note?`<p><b>${esc(S.note)}</b></p>`:''}<h2 style="color:${COL[t]}">Turno de ${nm}</h2>${full(t)?'<p>Tenéis todos los quesitos. Acertad la prueba final y ganáis.</p>':''}${B}${legend}`;
  if(S.phase==='moving')return`<h2 style="color:${COL[t]}">${nm}</h2>${legend}`;
  if(S.phase==='move')return`<h2>Ha salido un ${S.die}</h2><p>¿Hacia dónde vais?</p>${B}${legend}`;
  if(S.phase==='choose')return S.final?`<h2>Prueba final</h2><p>Los rivales eligen la categoría para ${nm}.</p>${B}`:`<h2>Comodín</h2><p>${nm}, elegid categoría.</p>${B}`;
  if(S.phase==='special'){const e=ESP[S.sp];return`<h2>${ic(S.sp)} ${e.n}</h2><p>${e.txt}</p>${S.dare?`<div class="card">${esc(S.dare)}</div>`:''}${B}`}
  const k=S.card.cat,c=CATS[k],pf=performers().map(i=>esc(S.players[i].name)),live=S.phase!=='ready';
  let h=`<div class="head"><div><h2>${ic(k)} ${c.n}</h2><b>${S.ques||S.final?ic(S.final?'trofeo':'quesito')+' ':''}${stake(t)}</b></div><div class="clock" style="--c:${c.c}">${left()}</div></div>${live?'':`<p>${c.help}</p>`}`;
  if(k!=='nostalgia')h+=pf.length?`<p>Le toca a <b>${pf.join(' y ')}</b>. <button class="plain" data-a="who">Que salga otro</button></p>`:`<p>${nm}, elegid quién sale.</p>`;
  if(S.card.extra)h+=`<p><b>Reto: ${esc(S.card.extra)}</b></p>`;
  if(live&&(k==='nostalgia'||k==='telepatia'))h+=`<div class="card" style="--c:${c.c}">${esc(S.card.text.split(';')[0])}</div>`;
  h+=B;
  if(k!=='telepatia'&&(k!=='nostalgia'||live))h+=`<div><button class="sec" id="peek">${ic('ojo')}Mantén pulsado para ver la ${k==='nostalgia'?'respuesta':'carta'}</button><div id="secret" hidden style="margin-top:14px">${cardHTML(S.card)}</div></div>`;
  return h;
 }
 function qrSVG(){
  const u=location.origin+location.pathname+'?sala='+S.code+(qs.get('srv')?'&srv='+qs.get('srv'):'');
  const q=qrcode(0,'M');q.addData(u);q.make();return q.createSvgTag({cellSize:4,margin:1,scalable:true});
 }
 function lobby(){
  const n=Object.values(custom()).reduce((a,b)=>a+b.length,0),sel=(k,l)=>`<select data-s="${k}">${l.map(([v,x])=>`<option value="${v}" ${v===S[k]?'selected':''}>${x}</option>`).join('')}</select>`;
  return`<main id="lobby"><h1>La Gran Sobremesa</h1>
  <section class="paper join">${qrSVG()}<div><p>Escanea para entrar con el móvil</p><p class="big">${S.code}</p><p>${netOk?'Sala abierta':msg?esc(msg):'Abriendo la sala…'}</p></div></section>
  <section class="paper"><div class="opts"><label>Equipos ${sel('nt',[[2,'2'],[3,'3'],[4,'4']])}</label><label>Para ganar ${sel('need',[[3,'3 quesitos (corta)'],[4,'4 quesitos (media)'],[6,'6 quesitos (completa)']])}</label></div>
  ${S.names.slice(0,S.nt).map((nm,t)=>`<div class="teamrow"><div style="flex:1"><input data-n="${t}" aria-label="Nombre del equipo ${t+1}" value="${esc(nm)}" style="border-left-color:${COL[t]}" maxlength="24"><div>${teamPlayers(t).map(([,p])=>`<span class="tm" style="background:${COL[t]}">${esc(p.name)}</span>`).join('')}</div></div></div>`).join('')}
  <div class="btns"><button class="main" data-a="begin">Empezar a jugar</button>${saved&&!['lobby','end'].includes(saved.phase)?'<button class="sec" data-a="resume">Seguir la partida anterior</button>':''}</div></section>
  <details class="paper" ${opened?'open':''}><summary>Añadir cartas del grupo (${n})</summary>
  <form><select id="ck" aria-label="Categoría">${KEYS.map(k=>`<option value="${k}">${CATS[k].n}</option>`).join('')}</select><input id="ct" aria-label="Texto de la carta" placeholder="Texto de la carta"><button data-a="add">Añadir carta</button></form>
  <p id="cerr">Prohibido se escribe «palabra; no1, no2, no3, no4». Nostalgia, «pregunta; respuesta». Tararea, «canción; artista».</p></details></main>`;
 }
 function render(){
  if(S.phase==='lobby'){
   const a=document.activeElement,id=a&&(a.id==='ct'?'#ct':a.dataset.n!=null?`[data-n="${a.dataset.n}"]`:null),v=id&&a.value,ct=$('#ct')&&$('#ct').value,ck=$('#ck')&&$('#ck').value;
   if($('details'))opened=$('details').open;
   app.innerHTML=lobby();if(ct)$('#ct').value=ct;if(ck)$('#ck').value=ck;
   if(id&&$(id)){$(id).focus();$(id).value=v}
  }else if(S.phase==='end'){
   app.innerHTML=`<main id="end"><h1>¡Gana ${esc(S.names[S.winner])}!</h1>${pieSVG(S.q[S.winner],COL[S.winner])}<button data-a="new">Jugar otra partida</button><button class="sec" data-a="undo">Deshacer, no era válida</button></main>`;store.set('gs-partida3',S);
  }else{
   if(!$('#game')){
    app.innerHTML=`<main id="game"><div id="left"><svg id="board" viewBox="-580 -500 1160 1000">${boardSVG()}</svg><div id="stage"><canvas id="cv" width="600" height="600"></canvas></div></div><div id="side"><div id="score" style="--n:${S.nt}"></div><section id="panel" class="paper"></section><div id="foot"></div></div><section id="reveal" role="status"></section><dialog id="fix"></dialog></main>`;
    $('#toks').innerHTML=S.names.slice(0,S.nt).map((_,t)=>`<g class="tok" id="tk${t}"></g>`).join('');
    $('#foot').innerHTML=`<div class="foot"><span>Sala ${S.code}</span><span><button class="plain" data-a="fix">Corregir</button> <button class="plain" data-a="new">Salir de la partida</button></span></div>`;
   }
   dice();
   $('#score').innerHTML=S.names.slice(0,S.nt).map((n,t)=>`<div class="sc ${t===S.turn?'on':''}" style="--t:${COL[t]}">${pieSVG(S.q[t],COL[t],t===fxT?fx:null)}<span>${esc(n.replace(/^Equipo /,''))}</span><span>${S.nap[t]?'De siesta':`${S.q[t].length} de ${S.need}`}</span></div>`).join('');
   const rv=$('#reveal'),up=S.phase==='timeup';rv.classList.toggle('on',up);rv.innerHTML=up?revealHTML():'';if(up)rv.style.background=CATS[S.card.cat].c;
   $('#panel').innerHTML=up?'':panel();$('#panel').scrollTop=0;
   $('#stage').classList.toggle('on',!!S.card&&S.card.cat==='dibujo'&&S.phase!=='ready');ink();
   document.querySelectorAll('.sq').forEach(e=>{const d=S.phase==='move'?[-1,1].find(d=>mod(S.pos[S.turn]+d*S.die)===+e.dataset.i):0;e.classList.toggle('hit',!!d);if(d){e.dataset.a='dir';e.dataset.v=d}else{delete e.dataset.a}});
   tokens();fx=null;
   const pk=$('#peek');if(pk){const show=v=>e=>{e.preventDefault();$('#secret').hidden=!v};pk.onpointerdown=show(true);pk.onpointerup=pk.onpointerleave=pk.onpointercancel=show(false);pk.oncontextmenu=e=>e.preventDefault()}
   store.set('gs-partida3',S);
  }
  sync();
 }
 app.addEventListener('click',e=>{
  const el=e.target.closest('[data-a]');if(!el)return;const a=el.dataset.a;
  if(a==='begin'){Object.values(S.players).forEach(p=>p.team=Math.min(p.team,S.nt-1));S.phase='turn';navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{});render()}
  else if(a==='fix'){fixHTML();$('#fix').showModal()}
  else if(a==='closefix')closeFix();
  else if(a==='undo')undo();
  else if(a==='toggle')toggle(+el.dataset.t,el.dataset.k);
  else if(a==='who'){S.who[S.turn]++;strokes=[];render()}
  else if(a==='add'){e.preventDefault();const v=$('#ct').value.trim().replace(/\|/g,' '),k=$('#ck').value;
   if(!v||(['prohibido','nostalgia'].includes(k)&&!/^[^;]+;[^;]+$/.test(v))){$('#cerr').innerHTML='<b>Falta la segunda parte. Sepárala con un punto y coma.</b>';return}
   const c=custom();(c[k]=c[k]||[]).push(v);store.set('gs-cartas',c);$('#ct').value='';render()}
  else if(a==='resume'){peer.destroy();conns={};S=saved;if(S.phase==='play')S.phase='timeup';if(S.phase==='moving'){clearTurn()}connect();render()}
  else if(a==='new'){if(S.phase!=='end'&&!confirm('¿Salir de la partida?'))return;clearInterval(tick);const{players,names,nt,need,code,used}=S;S=Object.assign(fresh(),{players,names,nt,need,code,used});saved=null;store.set('gs-partida3',S);render()}
  else act(a,el.dataset.v);
 });
 app.addEventListener('submit',e=>e.preventDefault());
 app.addEventListener('change',e=>{
  const d=e.target.dataset;
  if(d.s){S[d.s]=+e.target.value;Object.values(S.players).forEach(p=>p.team=Math.min(p.team,S.nt-1));render()}
  else if(d.n!=null){S.names[d.n]=e.target.value.trim()||S.names[d.n];sync()}
 });
 connect();render();
}

/* ───────── MÓVIL ───────── */
function phone(code){
 let me=store.get('gs-yo')||{pid:Math.random().toString(36).slice(2,10),name:'',team:0};
 let peer,conn,st=null,joined=false,strokes=[],iv,key='';
 const plain=h=>app.innerHTML=`<main class="phone"><section class="paper">${h}</section></main>`;
 function form(err){
  plain(`<h1>La Gran Sobremesa</h1><p>Sala ${esc(code)}</p>${err?`<p><b>${err}</b></p>`:''}<label>Tu nombre<input id="nm" maxlength="16" autocomplete="off" value="${esc(me.name)}"></label>
  <label>Equipo<select id="tm">${['Rojo','Azul','Verde','Naranja'].map((n,i)=>`<option value="${i}" ${i===me.team?'selected':''}>${n}</option>`).join('')}</select></label><div class="btns"><button id="go">Entrar</button></div>`);
  $('#go').onclick=()=>{const n=$('#nm').value.trim();if(!n){$('#nm').focus();return}me.name=n;me.team=+$('#tm').value;store.set('gs-yo',me);connect()};
 }
 function connect(){
  plain('<h2>Conectando…</h2>');key='';
  if(peer)peer.destroy();
  const p=peer=new Peer(peerOpts());let done=false;
  const fail=()=>{if(p!==peer||done)return;done=true;clearTimeout(to);if(joined){plain('<h2>Reconectando…</h2>');setTimeout(()=>p===peer&&connect(),2500)}else form('No encuentro la sala. Comprueba que la tele la tiene abierta y conéctate al mismo wifi.')};
  const to=setTimeout(fail,12000);
  p.on('open',()=>{
   conn=p.connect('gran-sobremesa-'+code,{reliable:true});
   conn.on('open',()=>{clearTimeout(to);joined=true;conn.send({t:'join',pid:me.pid,name:me.name,team:me.team})});
   conn.on('data',m=>{if(m.t==='state'){st=m;render()}else if(m.t==='strokes'){strokes=m.s;const cv=$('#cv');if(cv)strokes.forEach(s=>paint(cv,s))}});
   conn.on('close',fail);
  });
  p.on('error',e=>{if(e.type!=='network'||!joined||!conn||!conn.open)fail()});
 }
 const send=m=>conn&&conn.open&&conn.send(m);
 function render(){
  const k=JSON.stringify({...st,left:0});if(k===key)return;key=k;
  clearInterval(iv);if(st.phase!=='play')strokes=[];
  const turn=esc(st.turnName);let h='';
  if(st.phase==='lobby')h='<h2>¡Estás dentro!</h2><p>La partida empieza en la tele.</p><div class="btns"><button class="sec" data-p="change">Cambiar nombre o equipo</button></div>';
  else if(st.phase==='end')h=`<h2>¡Gana ${esc(st.winner)}!</h2>`;
  else if(st.phase==='turn')h=st.mine?'<h2>¡Os toca!</h2>':`<h2>Turno de ${turn}</h2>`;
  else if(st.phase==='moving')h='<h2>Mirad la tele</h2>';
  else if(st.phase==='move')h=st.mine?'<h2>¿Hacia dónde?</h2>':`<h2>${turn} elige camino</h2>`;
  else if(st.phase==='choose')h=st.final?(st.mine?'<h2>Prueba final</h2><p>Los rivales eligen la categoría.</p>':`<h2>Prueba final</h2><p>Elegid la categoría que peor se le dé a ${turn}.</p>`):(st.mine?'<h2>Comodín</h2><p>Elegid categoría.</p>':`<h2>${turn} elige categoría</h2>`);
  else if(st.phase==='special')h=`<h2>${ic(st.sp)} ${ESP[st.sp].n}</h2>${st.mine?'':`<p>Ha caído ${turn}.</p>`}<p>${ESP[st.sp].txt}</p>${st.dare?`<div class="card">${esc(st.dare)}</div>`:''}`;
  else if(st.phase==='timeup')h=`<h2>${st.time?'¡Tiempo!':'¡Fallo!'}</h2><p>${st.cat==='telepatia'?'Había que coincidir en:':'La respuesta era:'}</p>${cardHTML({...st.card,extra:''})}`;
  else{
   const c=CATS[st.cat];
   h=`<div class="head"><h2>${ic(st.cat)} ${c.n}</h2>${st.left!=null?`<div class="clock" style="--c:${c.c}">${st.left}</div>`:''}</div>`;
   h+=`<p><b>${st.mine?esc(st.stake):''}</b></p>`.replace('<p><b></b></p>','');
   h+=st.isPerf?`<p><b>Te toca a ti.</b> ${c.help}</p>`:st.mine?`<p>${st.cat==='nostalgia'?'Pensad la respuesta juntos.':'Atento, te toca adivinar.'}</p>`:`<p>Juega ${turn}. Vigilad que no hagan trampas.</p>`;
   h+=cardHTML(st.card);
   if(st.isPerf&&st.cat==='dibujo'&&st.phase==='play')h+='<canvas id="cv" width="600" height="600"></canvas><button class="sec" data-p="clear">Borrar dibujo</button>';
  }
  h+=`<div class="btns">${st.opts.map((o,i)=>{const[ty,v]=o.cls.split(':'),s=ty==='cat'?`background:${CATS[v].c}`:ty==='team'?`background:${COL[v]};color:#fff`:'';return`<button data-o="${i}" class="${ty==='cat'||ty==='team'?'':o.cls}" style="${s}">${ty==='cat'?ic(v):''}${esc(o.label)}</button>`}).join('')}</div>`;
  app.innerHTML=`<main class="phone"><header class="bar" style="--t:${COL[st.team]}">${pieSVG(st.q,COL[st.team])}<div><b>${esc(me.name)}</b>${esc(st.teamName)}, ${st.q.length} de ${st.need} quesitos</div></header><section class="paper">${h}</section></main>`;
  if(st.left!=null){const end=Date.now()+st.left*1000;iv=setInterval(()=>{const e=$('.clock');if(e){const ms=Math.max(0,end-Date.now()),s=Math.ceil(ms/1000);e.textContent=s;e.style.setProperty('--p',ms/1000/st.total);e.classList.toggle('low',s<=10)}},100)}
  if(navigator.vibrate&&(st.isPerf||(st.mine&&st.phase==='turn')))navigator.vibrate(60);
  const cv=$('#cv');
  if(cv){
   strokes.forEach(s=>paint(cv,s));let prev=null;
   const pt=e=>{const r=cv.getBoundingClientRect(),b=cv.clientLeft;return[+((e.clientX-r.left-b)/cv.clientWidth).toFixed(3),+((e.clientY-r.top-b)/cv.clientHeight).toFixed(3)]};
   const line=(a,b)=>{const s=[...a,...b];strokes.push(s);paint(cv,s);send({t:'draw',s})};
   cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);prev=pt(e);line(prev,prev)};
   cv.onpointermove=e=>{if(prev){const n=pt(e);line(prev,n);prev=n}};
   cv.onpointerup=cv.onpointercancel=()=>prev=null;
  }
 }
 app.addEventListener('click',e=>{
  const el=e.target.closest('[data-p],[data-o]');if(!el)return;
  if(el.dataset.o!=null){const o=st.opts[el.dataset.o];if(o)send({t:'act',a:o.a,v:o.v});return}
  if(el.dataset.p==='change'){joined=false;const p=peer;peer=null;p.destroy();key='';form();return}
  strokes=[];$('#cv').getContext('2d').clearRect(0,0,600,600);send({t:'clear'});
 });
 form();
}
qs.get('sala')?phone(qs.get('sala').toUpperCase().replace(/[^A-Z]/g,'')):host();
