(()=>{
const $=id=>document.getElementById(id);
const game=$('jogo'),arena=$('arena'),guide=$('guide'),info=$('gameInfo');
const blocks=['#0a84ff','#ff9f0a','#bf5af2','#ffd60a','#30d158'].map(color=>{
 const cube=document.createElementNS('http://www.w3.org/2000/svg','use');
 cube.setAttribute('href','#cubeShape');cube.style.color=color;
 $('cubes').append(cube);return cube;
});
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const put=(el,x,y)=>el.style.transform='translate('+x+'px,'+y+'px)';
const keys={ArrowLeft:'leftPad',ArrowRight:'rightPad',ArrowUp:'upPad',ArrowDown:'downPad',' ':'gripPad'};
let locked,delivered,held,closed,x,y,won,stable,grip,blocked,point;
const source=cube=>100+blocks.indexOf(cube)*59;
const remaining=()=>blocks.filter(cube=>!delivered.includes(cube));
function nearest(){
 if(won||held||x>350)return null;
 return remaining().reduce((a,b)=>Math.abs(source(a)-x)<=Math.abs(source(b)-x)?a:b);
}
const colors=['blue','orange','purple','yellow','green'];
const low=()=>y>=214;
const clear=()=>y<=148;
function paint(){
 put($('crane'),x,0);put($('claw'),0,y-127);
 $('cable').setAttribute('d','M0 21V'+(y-46));
 $('cableLight').setAttribute('d','M-3 21V'+(y-46));
 $('jaws').setAttribute('d',closed?'M-18 87 -31 109 -25 140M18 87 31 109 25 140':'M-18 87 -47 109 -41 140M18 87 47 109 41 140');
 $('divider').setAttribute('stroke',blocked?'#ff453a':'#48484a');
 const target=closed?null:nearest();
 blocks.forEach(cube=>{
  const slot=delivered.indexOf(cube);
  cube.classList.toggle('target',cube===target);
  if(slot>=0)put(cube,475+slot*59,278);
  else if(cube===held)put(cube,x,y);
  else put(cube,source(cube),278);
 });
 game.classList.toggle('won',won);
 $('score').textContent=delivered.length+' / 5';
 $('gripPad').textContent=closed?'Open':'Close';
 let hint,next;
 if(won)hint='All five delivered!';
 else if(blocked||(!clear()&&((held&&x<400)||(!held&&x>400))))[hint,next]=['↑ Lift to clear the barrier','upPad'];
 else if(held)[hint,next]=x>=450?['Open your hand to release','gripPad']:['Move right →','rightPad'];
 else if(closed)[hint,next]=['Open your hand','gripPad'];
 else if(x>350)[hint,next]=['← Move left','leftPad'];
 else if(!low())[hint,next]=['↓ Lower toward the cubes','downPad'];
 else [hint,next]=['Close to pick up '+colors[blocks.indexOf(target)],'gripPad'];
 if(guide.textContent!==hint)guide.textContent=hint;
 game.querySelectorAll('.gamepads button').forEach(b=>b.classList.toggle('next',b.id===next));
}
function reset(){
 delivered=[];held=null;stable=0;closed=won=blocked=false;grip=point=locked=null;x=210;y=125;
 $('again').textContent='Restart';paint();
}
// The full width of the claw must clear the divider, even between camera frames.
function step(px,py,shut,locked=null){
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
   held=locked||nearest();x=source(held);y=278;blocked=false;
  }else if(!closed&&held){
   const dropped=held;held=null;
   if(x>=450){
    delivered.push(dropped);
    if(delivered.length===blocks.length){
     won=true;camera.stop('Round complete. Camera off.');
     $('again').textContent='Play again';
    }
   }
  }
 }
 paint();
}
function manual(){
 if(camera.active)camera.stop('Manual mode. Use the arrows and center button.');
}
function command(id){
 if(won)return;
 manual();
 const available=remaining(),index=available.indexOf(nearest());
 switch(id){
  case 'leftPad':{
   const cube=available[index<=0?available.length-1:index-1];
   step(source(held||cube),y,closed);break;
  }
  case 'rightPad':{
   const cube=available[(index+1)%available.length];
   step(held?475+delivered.length*59:source(cube),y,closed);break;
  }
  case 'upPad':step(x,120,closed);break;
  case 'downPad':step(x,278,closed);break;
  case 'gripPad':step(x,y,!closed);break;
 }
}
for(const id of Object.values(keys))$(id).onclick=()=>command(id);
$('again').onclick=()=>{reset();if(!camera.active)info.textContent='Use the controls or enable the camera.'};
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
   stable=0;point=locked=null;if(!info.textContent.startsWith('Show'))info.textContent='Show your whole hand to resume.';return;
  }
  const avg=k=>[0,5,9,13,17].reduce((v,i)=>v+p[i][k],0)/5;
  const dx=clamp(400+(.5-avg('x'))*1300,65,735);
  const dy=clamp(193+(avg('y')-.52)*570,108,278);
  if(!point)point=[dx,dy];
  point[0]+=(dx-point[0])*.55;point[1]+=(dy-point[1])*.55;
  const next=curled(worldLandmarks?.[0]||p);
  // Keep the last open-hand target while the fingers curl and the palm shifts.
  if(!next)locked=null;
  else if(!grip&&!closed&&low())locked=nearest();
  stable=grip===next?stable+1:1;grip=next;
    if(locked&&!closed&&next)step(source(locked),Math.max(y,214),stable>=2,locked);
  else step(point[0],point[1],stable>=2?grip:closed);
  if(closed)locked=null;
  if(!won){
   const msg=closed?'Fist · claw closed':'Open hand · claw open';
   if(info.textContent!==msg)info.textContent=msg;
  }
 }
});
reset();
})();
