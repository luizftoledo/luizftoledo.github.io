/* Comum aos três jogos: controle de videogame, teclas soltas ao trocar de janela e passo que acelera. */
(()=>{
 const send=(type,key)=>dispatchEvent(new KeyboardEvent(type,{key,bubbles:true}));
 /* Sem isto, a tecla ficava presa ao sair da janela e o personagem andava sozinho. */
 const down=new Set();
 addEventListener('keydown',e=>down.add(e.key),true);addEventListener('keyup',e=>down.delete(e.key),true);
 const soltar=()=>{for(const k of [...down])send('keyup',k);down.clear();};
 addEventListener('blur',soltar);document.addEventListener('visibilitychange',()=>document.hidden&&soltar());
 const MAP={0:'Enter',1:'x',2:'Shift',3:'i',4:'c',5:'c',8:'m',9:'Escape',12:'ArrowUp',13:'ArrowDown',14:'ArrowLeft',15:'ArrowRight'},held={};
 function pad(){
  requestAnimationFrame(pad);
  const g=[...(navigator.getGamepads?.()||[])].find(q=>q?.connected&&q.mapping==='standard');if(!g)return;
  const now={};for(const i in MAP)if(g.buttons[i]?.pressed)now[MAP[i]]=1;
  if(g.axes[0]<-.5)now.ArrowLeft=1;if(g.axes[0]>.5)now.ArrowRight=1;if(g.axes[1]<-.5)now.ArrowUp=1;if(g.axes[1]>.5)now.ArrowDown=1;
  for(const k of new Set([...Object.keys(now),...Object.keys(held)]))if(!!now[k]!==!!held[k]){held[k]=now[k];send(now[k]?'keydown':'keyup',k);}
 }
 requestAnimationFrame(pad);
 let passos=0,parado=0;
 window.PASSO={
  /* Caminhada longa ganha ritmo; Shift corre na hora. */
  ritmo(dt,movendo){if(movendo){parado=0;}else if((parado+=dt)>.12)passos=0;return down.has('Shift')?8.6:5.4+Math.min(2.6,Math.max(0,passos-3)*.5);},
  conta(){passos++;},correndo:()=>down.has('Shift')
 };
})();
