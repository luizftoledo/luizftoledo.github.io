/* Abertura em tela cheia. O começo de jogo continua sendo o do próprio jogo (tecla A). */
(()=>{
const J={
 pokemon:{c:'a-route',arte:'reporterTitle-v5',h:'<span>Route</span>26',p:'Criaturas nasceram das falhas nos arquivos públicos. Encontre três pistas, registre três espécies e volte com a matéria.',b:'Começar',s:'Setas para andar, Shift para correr. Na batalha, aperte Enter quando o anel fechar.',cor:'255,232,130',v:-.25},
 persona:{c:'a-palace',arte:'personaTitle',h:'<span>Palace</span><span>of</span><span>Secrets</span>',p:'Find three seals, take the dossier from the vault and get out before the guards see you.',b:'Break in',s:'Arrows to move, Shift to run. Enter to hide or strike from behind.',cor:'255,70,70',v:-.5},
 stardew:{c:'a-valley',arte:'stardewTitle',h:'<span>Journalism</span><span>Valley</span>',p:'Plant stories, water your sources and publish four of them. Three rare documents are hidden in the cave.',b:'Start the day',s:'Arrows to move, Shift to run. Hold Enter to keep working.',cor:'255,214,120',v:-.2}
};
const nome=location.pathname.split('/').pop().replace('.html',''),j=J[nome];if(!j)return;
const t=document.createElement('section');t.id='abertura';t.className=j.c;t.setAttribute('aria-label',document.title);
t.style.setProperty('--arte',`url(${new URL('images/hd2d/'+j.arte+'.webp',document.baseURI)})`);
t.innerHTML=`<div class="arte"></div><canvas aria-hidden="true"></canvas><div class="txt"><h1>${j.h}</h1><p>${j.p}</p><button type="button">${j.b}</button><small>${j.s}</small></div>`;
document.body.append(t);document.body.classList.add('abrindo');
let vivo=true;const lib=()=>{if(!vivo)return;vivo=false;t.classList.add('fim');document.body.classList.remove('abrindo');removeEventListener('keydown',tecla,true);setTimeout(()=>t.remove(),800)};
const tecla=e=>{if(['Enter',' ','z','Z'].includes(e.key)){if(e.key===' '||e.target.closest?.('#abertura button')){e.preventDefault();e.stopImmediatePropagation();comeca()}else if(!e.target.closest?.('a,button,input'))lib()}};
const comeca=()=>{if(!vivo)return;lib();document.activeElement?.blur?.();for(const k of['keydown','keyup'])dispatchEvent(new KeyboardEvent(k,{key:'z',code:'KeyZ',bubbles:true}))};
addEventListener('keydown',tecla,true);t.addEventListener('click',comeca);
/* luzes no ar */
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const cv=t.querySelector('canvas'),g=cv.getContext('2d');let W,H;const mede=()=>{W=cv.width=innerWidth;H=cv.height=innerHeight};mede();addEventListener('resize',mede);
const P=Array.from({length:innerWidth<700?22:46},()=>({x:Math.random(),y:Math.random(),r:1+Math.random()*2.2,f:Math.random()*7,v:.4+Math.random()}));
let u=0;const anda=q=>{if(!vivo)return;requestAnimationFrame(anda);if(q-u<33)return;u=q;g.clearRect(0,0,W,H);
 for(const p of P){p.y+=j.v*p.v/H;p.x+=Math.sin(q/1700+p.f)*.35/W;if(p.y<-.02)p.y=1.02;const a=.25+.5*Math.abs(Math.sin(q/1300*p.v+p.f));
  g.fillStyle=`rgba(${j.cor},${a*.18})`;g.beginPath();g.arc(p.x*W,p.y*H,p.r*4,0,7);g.fill();g.fillStyle=`rgba(${j.cor},${a})`;g.beginPath();g.arc(p.x*W,p.y*H,p.r,0,7);g.fill()}};requestAnimationFrame(anda);
})();
