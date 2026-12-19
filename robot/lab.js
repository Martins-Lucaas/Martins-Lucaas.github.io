(()=>{
'use strict';
const $=id=>document.getElementById(id), T=window.THREE, view=$('render'), lab=$('robo');
const arm=['Base','Ombro','Cotovelo','Pulso 1','Pulso 2','Pulso 3'];
const fingers=['Polegar','Indicador','Médio','Anelar','Mínimo','Oposição'];
const keys=['Thumb','Index','Middle','Ring','Little','Rotate'];
const home=[0,23,-141,28,-90,-72,8,0,0,0,0,24];
const poses=[
 {'Inicial':home.slice(0,6),'Alcançar':[10,-8,-86,7,90,0],'Vertical':[0,12,-28,15,90,0]},
 {'Abrir':[0,0,0,0,0,0],'Fechar':[75,96,96,96,96,95],'Apontar':[70,0,96,96,96,85],'Paz':[70,0,0,96,96,88]}
];
let goal=home.slice(),state=home.slice(),mode=0,close=false,draw=()=>{},dirty=true;
let az=.32,el=.24,zoom=1,drag,active=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const controls=[], rows=[];
function focus(on){
 $('backHand').textContent='Ver dorso';
 close=on;zoom=1;az=on?-.3:.32;el=on?0:.24;
 $('focusHand').textContent=on?'Ver braço inteiro':'Ampliar mão';
 dirty=true;
}
function sync(){
 controls.forEach((input,i)=>{
  const v=Math.round(goal[i]);
  if(+input.value!==v)input.value=v;
  input.nextElementSibling.value=v+(i<6?'°':'%');
 });
}
function changeMode(hand){
 mode=hand?1:0;
 $('armMode').setAttribute('aria-pressed',!hand);
 $('handMode').setAttribute('aria-pressed',hand);
 rows.forEach((row,i)=>row.hidden=(i>=6)!==hand);
 $('poses').replaceChildren();
 for(const [name,values] of Object.entries(poses[mode])){
  const b=document.createElement('button');b.textContent=name;
  b.onclick=()=>{if(hand)stopCamera();goal.splice(mode*6,6,...values);sync();dirty=true};
  $('poses').append(b);
 }
 focus(false);sync();
}
function bind(){
 [...arm,...fingers].forEach((label,i)=>{
  const row=document.createElement('label'),input=document.createElement('input');
  input.type='range';input.min=i<6?[-180,-80,-160,-180,-180,-180][i]:0;
  input.max=i<6?[180,80,160,180,180,180][i]:100;
  input.setAttribute('aria-label',label);
  input.oninput=()=>{if(i>=6)stopCamera();else $('follow').checked=false;goal[i]=+input.value;sync();dirty=true};
  row.append(label,input,document.createElement('output'));
  $('sliders').append(row);controls.push(input);rows.push(row);
 });
 $('armMode').onclick=()=>changeMode(false);
 $('handMode').onclick=()=>changeMode(true);
 $('reset').onclick=()=>{stopCamera();goal=home.slice();changeMode(false)};
 $('focusHand').onclick=()=>focus(!close);
 $('in').onclick=()=>{zoom=Math.min(3,zoom*1.22);dirty=true};
 $('out').onclick=()=>{zoom=Math.max(.55,zoom/1.22);dirty=true};
 view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,az,el]};
 view.onpointermove=e=>{if(!drag)return;
  az=drag[2]-(e.clientX-drag[0])*.011;
  el=clamp(drag[3]+(e.clientY-drag[1])*.01,-1.46,1.46);dirty=true;
 };
 view.onlostpointercapture=()=>drag=null;

 $('follow').onchange=()=>{if($('follow').checked)focus(false)};
 changeMode(false);
}
async function init(){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
 const [data,buf,cover,coverBuf]=await Promise.all(['arm.json','arm.bin','cover.json','cover.bin'].map(async file=>{
  const res=await fetch('robot/'+file);
  if(!res.ok)throw Error(file);
  return file.endsWith('json')?res.json():res.arrayBuffer();
 }));
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.003,35);
 cam.up.set(0,0,1);
 const groups={},joints=[],meshes=[];
 const palette=[0xf2f2f4,0x2997ff,0x2c2c2e,0x8e8e93,0x5ac8fa].map(color=>new T.MeshStandardMaterial({color,metalness:.22,roughness:.42}));
 for(const k of Object.keys(data))groups[k]=new T.Group();
 for(const [name,n] of Object.entries(data)){
  const obj=groups[name];
  (groups[n.p]||scene).add(obj);
  if(n.xyz)obj.position.set(...n.xyz);
  if(n.rot)obj.rotation.set(...n.rot,'ZYX');
  if(n.control){
   const i=n.control.startsWith('joint')?Number(n.control.slice(5))-1:6+keys.indexOf(n.control);
   joints.push({obj,base:obj.quaternion.clone(),axis:new T.Vector3(...n.axis).normalize(),i,gain:n.gain*(i<6?Math.PI/180:.01)});
  }
  let geo,mat=0;
  if(n.mesh){
   const [offset,num,len]=n.mesh;
   geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.BufferAttribute(new Float32Array(buf,offset,num*3),3));
   geo.setIndex(new T.BufferAttribute(new Uint16Array(buf,offset+num*12,len),1));
   geo.computeVertexNormals();
   if(name.startsWith('h_'))mat=/distal|proximal/.test(name)?0:/link$|knuckle/.test(name)?2:4;
   if(name==='coupler'||name==='Link6')mat=3;
  }else if(n.ring){
   const [r,h]=n.ring;
   geo=new T.CylinderGeometry(r,r,h,64).rotateX(Math.PI/2);mat=name.startsWith('cap')?3:1;
  }
  if(geo){
   const mesh=new T.Mesh(geo,palette[mat]);
   if(n.orient)mesh.rotation.set(...n.orient,'ZYX');
   geo.computeBoundingBox();meshes.push(mesh);mesh.userData.internal=name.startsWith("h_");mesh.userData.hand=name.startsWith("h_")||name==="coupler";obj.add(mesh);
  }
 }
 const grid=new T.GridHelper(6,48,0x8e8e93,0x636366);
 grid.rotation.x=Math.PI/2;grid.material.transparent=true;grid.material.opacity=.25;
 scene.add(grid,new T.HemisphereLight(0xffffff,0x8e8e93,.7));
 for(const [x,y,z,c,p] of [[2,-3,4,0xffffff,.88],[-3,2,2,0xeef3f8,1.1],[-2,-1,1,0xffffff,.45]]){
  const light=new T.DirectionalLight(c,p);light.position.set(x,y,z);scene.add(light);
 }
 for(const [radius,height,color] of [[.19,.02,2],[.165,.026,4],[.16,.03,3]]){
  const foot=new T.Mesh(new T.CylinderGeometry(radius,radius,height,80),palette[color]);
  foot.rotation.x=Math.PI/2;foot.position.z=height/2;scene.add(foot);meshes.push(foot);foot.geometry.computeBoundingBox();
 }
 const box=new T.Box3(),temp=new T.Box3(),target=new T.Vector3(),dir=new T.Vector3();
 const delta=new T.Quaternion(),palm=groups.h_base_link;
 // Bind the flexible cover in the open-hand rest pose. The rigid parts follow one link each.
 scene.updateMatrixWorld(true);
 const skeleton=new T.Skeleton(cover.bones.map(name=>groups[name]));
 const finish={
  glove:new T.MeshStandardMaterial({color:0x292d36,roughness:.58,skinning:true,side:T.DoubleSide}),
  shell:new T.MeshStandardMaterial({color:0x9a9aa0,metalness:.42,roughness:.35}),
  tip:new T.MeshStandardMaterial({color:0x48484a,roughness:.68})
 };
 const parts=cover.layers.map(layer=>{
  const {offset,count,length,skin,parent}=layer;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(coverBuf,offset,count*3),3));
  geo.setIndex(new T.BufferAttribute(new Uint16Array(coverBuf,offset+count*12,length),1));
  geo.computeVertexNormals();
  if(skin){
   geo.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(coverBuf,skin,count*4),4));
   geo.setAttribute('skinWeight',new T.BufferAttribute(new Float32Array(coverBuf,skin+count*4,count*4),4));
  }
  const part=skin?new T.SkinnedMesh(geo,finish.glove):new T.Mesh(geo,finish[layer.layer]);
  groups[parent].add(part);
  if(skin){part.updateMatrixWorld(true);part.bind(skeleton,part.matrixWorld);part.frustumCulled=false}
  part.userData.layer=layer.layer;
  return part;
 });
 $('covers').hidden=false;
 const changeCover=()=>{
  for(const part of parts)part.visible=$(part.userData.layer==='shell'?'shell':'glove').checked;
  dirty=true;
 };
 $('shell').onchange=$('glove').onchange=changeCover;
 $('backHand').onclick=()=>{
  const back=$('backHand').textContent==='Ver dorso';
  focus(true);
  if(back){az=Math.PI-.2;$('backHand').textContent='Ver palma'}
 };
 view.append(renderer.domElement);
 renderer.setPixelRatio(Math.min(2,devicePixelRatio));
 new ResizeObserver(()=>{
  const w=view.clientWidth,h=view.clientHeight;
  if(!w||!h)return;
  renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true;
 }).observe(view);
 draw=()=>{
  dirty=false;
  for(let i=0;i<state.length;i++){
   const diff=goal[i]-state[i];
   if(reduced||Math.abs(diff)<.13)state[i]=goal[i];
   else {state[i]+=diff*.2;dirty=true}
  }
  for(const {obj,base,axis,i,gain} of joints)obj.quaternion.copy(base).multiply(delta.setFromAxisAngle(axis,state[i]*gain));
  scene.updateMatrixWorld(true);
  grid.visible=!close;
  const covered=$("glove").checked;
  for(const mesh of meshes)mesh.visible=(!close||!!mesh.userData.hand)&&!(covered&&mesh.userData.internal);
  let dist;
  dir.set(Math.sin(az)*Math.cos(el),-Math.cos(az)*Math.cos(el),Math.sin(el));
  cam.up.set(0,0,1);
  if(close){
   target.set(0,.085,0).applyMatrix4(palm.matrixWorld);
   dir.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).transformDirection(palm.matrixWorld);
   cam.up.set(0,1,0).transformDirection(palm.matrixWorld);
   dist=Math.max(.55,.36/cam.aspect);
  }else{
   box.makeEmpty();
   for(const m of meshes)box.union(temp.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld));
   box.getCenter(target);
   const size=box.getSize(new T.Vector3());
   dist=Math.max(2.18,(size.z+.24*size.y)*2.28,Math.hypot(size.x,size.y)*2.02/cam.aspect);
  }
  cam.position.copy(target).addScaledVector(dir,dist/zoom);
  cam.lookAt(target);renderer.render(scene,cam);
 };
 bind();$('labhint').textContent='Arraste para girar';
}
function frame(){
 if(!active)return;
 if(dirty)draw();
 requestAnimationFrame(frame);
}
let started=false;
new IntersectionObserver(([entry])=>{
 if(!entry.isIntersecting){active=false;return}
 if(!started){
  started=true;
  init().catch(()=>{
   $('labhint').textContent='Modelo indisponível. Abra o site com WebGL ativo.';
   $('console').hidden=true;
   lab.querySelector('.lab').style.gridTemplateColumns='1fr';
   lab.querySelectorAll('button').forEach(b=>b.hidden=true);
   view.style.background='center/contain no-repeat url(m/celula-sim.jpg)';
  });
 }
 if(!active){active=true;requestAnimationFrame(frame)}
},{rootMargin:'350px'}).observe(lab);

const info=$('cameraInfo');
const {stop:stopCamera}=window.handCamera({
 section:lab,video:$('webcam'),camera:$('camera'),info,track,
 ready(){goal=home.slice();changeMode(true);$('followBox').hidden=false},
 ended(){$('followBox').hidden=true;$('follow').checked=false}
});
function track(result){
 const p=result.landmarks[0],points=result.worldLandmarks[0]||p;
 if(!p){if(!info.textContent.startsWith('Mostre'))info.textContent='Mostre uma mão inteira de frente para a câmera.';return}
 const vec=i=>new T.Vector3(points[i].x,points[i].y,points[i].z);
 const set=(i,value)=>{goal[i]+=(value-goal[i])*.48};
 for(const [j,k] of [1,5,9,13,17].entries()){
  const base=vec(k),tip=vec(k+3),next=vec(k+1),end=vec(k+2);
  const bend=next.clone().sub(base).angleTo(tip.clone().sub(end));
  const reach=tip.distanceTo(base)/(base.distanceTo(next)+next.distanceTo(end)+end.distanceTo(tip));
  const curl=j===0?(bend-.15)/1.25:Math.max((bend-.22)/2.38,(.98-reach)*1.45);
  set(j+6,100*clamp(curl,0,1));
 }
 set(11,100*clamp(1.45-vec(4).distanceTo(vec(5))/Math.max(.001,vec(5).distanceTo(vec(17))),0,1));
 if($('follow').checked){
  const turn=clamp((p[9].x-.5)*110,-38,38);
  const lift=clamp((.5-p[9].y)*65,-18,18);
  set(0,turn);
  set(1,home[1]+lift);
  // Compensate at the wrist to keep the fingers up and the palm facing the viewer.
  set(3,home[3]-lift);
  set(5,home[5]+turn);
 }
 sync();dirty=true;
 if(!info.textContent.startsWith('Mão detectada'))info.textContent='Mão detectada. Abra e feche os dedos para mover o modelo.';
}
})();
