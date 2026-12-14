(()=>{
const $=id=>document.getElementById(id);
const game=$('jogo'),left=$('leftPad'),right=$('rightPad'),guide=$('guide'),info=$('gameInfo');
const blocks=['#52ceff','#ff9976','#9f8bff','#ffca58','#58eac1'].map(color=>{
 const cube=document.createElementNS('http://www.w3.org/2000/svg','use');
 cube.setAttribute('href','#cubeShape');cube.style.color=color;
 $('cubes').append(cube);return cube;
});
let score,held,stable=0,previous=0,won=false;
const put=(el,x,y)=>el.style.transform='translate('+x+'px,'+y+'px)';
function paint(x){
 put($('crane'),x,0);
 blocks.forEach((cube,i)=>{
  if(i<score)put(cube,475+i*59,278);
  else if(i===score&&held)put(cube,x,127);
  else put(cube,100+i*59,278);
 });
 left.classList.toggle('next',!held&&!won);right.classList.toggle('next',held);
 game.classList.toggle('won',won);
 $('score').textContent=score+' / 5';
 guide.textContent=won?'Conseguiu! 5 blocos':held?'Leve para a direita →':'← Vá para a esquerda';
}
function reset(){
 score=0;held=false;won=false;stable=previous=0;paint(400);
 $('again').textContent='Recomeçar';
}
function move(side){
 if(won)return;
 if(side===-1&&!held)held=true;
 else if(side===1&&held){
  const block=blocks[score],destination=475+score*59;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   block.animate([{transform:block.style.transform},{transform:'translate('+destination+'px,127px)',offset:.58},{transform:'translate('+destination+'px,278px)'}],{duration:410,easing:'ease-in-out'});
  }
  held=false;score++;
  if(score===5){
   won=true;camera.stop('Rodada completa. Câmera desligada.');
   $('again').textContent='Jogar de novo';
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    $('score').animate([{transform:'scale(1)'},{transform:'scale(1.32)'},{transform:'scale(1)'}],450);
  }
 }
 paint(side===-1?100+score*59:475+Math.max(0,score-1)*59);
}
function manual(side){
 if(won)return;
 camera.stop('Modo manual. Use as setas para mover a garra.');
 move(side);
}
left.onclick=()=>manual(-1);right.onclick=()=>manual(1);
$('again').onclick=()=>{reset();if(!camera.active)info.textContent='Use as setas ou ative a câmera para jogar.'};
game.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();manual(e.key==='ArrowLeft'?-1:1);
 }
});
function touch(e){
 const r=$('arena').getBoundingClientRect(),x=(e.clientX-r.left)/r.width;
 if(x<.43||x>.57)manual(x<.5?-1:1);
}
$('arena').onpointerdown=touch;
$('arena').onpointermove=e=>{if(e.buttons)touch(e)};
const camera=window.handCamera({
 section:game,video:$('gameVideo'),camera:$('gameCam'),info,
 ready(){if(won)reset();stable=previous=0;left.focus({preventScroll:true})},
 track({landmarks}){
  const p=landmarks[0];
  if(!p){
   stable=previous=0;if(!info.textContent.startsWith('Mostre'))info.textContent='Mostre uma mão aberta para a câmera.';return;
  }
  const x=1-(p[5].x+p[9].x+p[13].x+p[17].x)/4;
  const side=x<.435?-1:x>.565?1:0;
  stable=side===previous?stable+1:1;previous=side;
  if(!info.textContent.startsWith('Mão detectada'))info.textContent='Mão detectada. Siga a seta acima dos cubos.';
  if(side&&stable===2)move(side);
  else if(!won&&(!side||stable>2)){
   const px=Math.min(725,Math.max(75,400+(x-.5)*1120));
   put($('crane'),px,0);
   if(held)put(blocks[score],px,127);
  }
 }
});
reset();
})();
