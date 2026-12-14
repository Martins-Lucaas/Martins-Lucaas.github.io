(()=>{
const $=id=>document.getElementById(id);
const game=$('jogo'),arena=$('arena'),guide=$('guide'),info=$('gameInfo');
const blocks=['#52ceff','#ff9976','#9f8bff','#ffca58','#58eac1'].map(color=>{
 const cube=document.createElementNS('http://www.w3.org/2000/svg','use');
 cube.setAttribute('href','#cubeShape');cube.style.color=color;
 $('cubes').append(cube);return cube;
});
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const put=(el,x,y)=>el.style.transform='translate('+x+'px,'+y+'px)';
const keys={ArrowLeft:'leftPad',ArrowRight:'rightPad',ArrowUp:'upPad',ArrowDown:'downPad',' ':'gripPad'};
let score,held,closed,x,y,won,stable,grip,blocked,point;
const source=()=>100+score*59;
const low=()=>y>=214;
const clear=()=>y<=148;
function paint(){
 put($('crane'),x,0);put($('claw'),0,y-127);
 $('cable').setAttribute('d','M0 21V'+(y-46));
 $('cableLight').setAttribute('d','M-3 21V'+(y-46));
 $('jaws').setAttribute('d',closed?'M-18 87 -31 109 -25 140M18 87 31 109 25 140':'M-18 87 -47 109 -41 140M18 87 47 109 41 140');
 $('divider').setAttribute('stroke',blocked?'#ff986d':'#3e608c');
 blocks.forEach((cube,i)=>{
  if(i<score)put(cube,475+i*59,278);
  else if(i===score&&held)put(cube,x,y);
  else put(cube,100+i*59,278);
 });
 game.classList.toggle('won',won);
 $('score').textContent=score+' / 5';
 $('gripPad').textContent=closed?'Abrir':'Fechar';
 let hint,next;
 if(won)hint='Conseguiu! 5 blocos';
 else if(blocked||(!clear()&&((held&&x<400)||(!held&&x>400))))[hint,next]=['↑ Suba para passar','upPad'];
 else if(held)[hint,next]=x>=450?['Abra para soltar','gripPad']:['Leve para a direita →','rightPad'];
 else if(closed)[hint,next]=['Abra a mão','gripPad'];
 else if(x>350)[hint,next]=['← Vá para a esquerda','leftPad'];
 else if(!low())[hint,next]=['↓ Desça até os cubos','downPad'];
 else [hint,next]=['Feche para pegar','gripPad'];
 if(guide.textContent!==hint)guide.textContent=hint;
 game.querySelectorAll('.gamepads button').forEach(b=>b.classList.toggle('next',b.id===next));
}
function reset(){
 score=stable=0;held=closed=won=blocked=false;grip=point=null;x=210;y=125;
 $('again').textContent='Recomeçar';paint();
}
// The full width of the claw must clear the divider, even between camera frames.
function step(px,py,shut){
 if(won)return;
 const tx=clamp(px,65,735),ty=clamp(py,108,278);
 blocked=false;
 if(ty>148){
  if(x<=350&&tx>350){x=350;blocked=true}
  else if(x>=450&&tx<450){x=450;blocked=true}
  else if(x>350&&x<450){x=tx;blocked=tx>350&&tx<450;y=148;paint();return}
  else x=tx;
 }else x=tx;
 y=ty;
 if(shut!==closed){
  closed=shut;
  if(closed&&x<=350&&low()){
   held=true;x=source();y=278;blocked=false;
  }else if(!closed&&held){
   held=false;
   if(x>=450){
    score++;
    if(score===5){
     won=true;camera.stop('Rodada completa. Câmera desligada.');
     $('again').textContent='Jogar de novo';
    }
   }
  }
 }
 paint();
}
function manual(){
 if(camera.active)camera.stop('Modo manual. Use as setas e o botão central.');
}
function command(id){
 manual();
 switch(id){
  case 'leftPad':step(source(),y,closed);break;
  case 'rightPad':step(475+score*59,y,closed);break;
  case 'upPad':step(x,120,closed);break;
  case 'downPad':step(x,278,closed);break;
  case 'gripPad':step(x,y,!closed);break;
 }
}
for(const id of Object.values(keys))$(id).onclick=()=>command(id);
$('again').onclick=()=>{reset();if(!camera.active)info.textContent='Use os controles ou ative a câmera para jogar.'};
game.addEventListener('keydown',e=>{
 if(!Object.hasOwn(keys,e.key)||e.key===' '&&e.target.tagName==='BUTTON'&&!e.target.closest('.gamepads'))return;
 e.preventDefault();if(!e.repeat)command(keys[e.key]);
});
function drag(e){
 const r=arena.getBoundingClientRect();
 step(800*(e.clientX-r.left)/r.width,370*(e.clientY-r.top)/r.height,closed);
}
arena.onpointerdown=e=>{manual();arena.setPointerCapture(e.pointerId);drag(e)};
arena.onpointermove=e=>{if(arena.hasPointerCapture(e.pointerId))drag(e)};
function curled(p){
 // Finger extension relative to each person's palm, independent of camera distance.
 const dist=(i,j)=>Math.hypot(p[i].x-p[j].x,p[i].y-p[j].y,p[i].z-p[j].z);
 const ratios=[5,9,13,17].map(i=>dist(0,i+3)/Math.max(.001,dist(0,i+1))).sort((a,b)=>a-b);
 const ratio=(ratios[1]+ratios[2])/2;
 return ratio<1.02?true:ratio>1.21?false:closed;
}
const camera=window.handCamera({
 section:game,video:$('gameVideo'),camera:$('gameCam'),info,
 ready(){if(won)reset();point=null;stable=0;arena.focus({preventScroll:true})},
 track({landmarks,worldLandmarks}){
  const p=landmarks[0];
  if(!p){
   stable=0;point=null;if(!info.textContent.startsWith('Mostre'))info.textContent='Mostre a mão inteira. A garra espera por você.';return;
  }
  const avg=k=>[0,5,9,13,17].reduce((v,i)=>v+p[i][k],0)/5;
  const dx=clamp(400+(.5-avg('x'))*1300,65,735);
  const dy=clamp(193+(avg('y')-.52)*570,108,278);
  if(!point)point=[dx,dy];
  point[0]+=(dx-point[0])*.55;point[1]+=(dy-point[1])*.55;
  const next=curled(worldLandmarks?.[0]||p);
  stable=grip===next?stable+1:1;grip=next;
  step(point[0],point[1],stable>=2?grip:closed);
  if(!won){
   const msg=closed?'Mão fechada · garra fechada':'Mão aberta · garra aberta';
   if(info.textContent!==msg)info.textContent=msg;
  }
 }
});
reset();
})();
