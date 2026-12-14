const menu=document.querySelector('#menu'), toggle=document.querySelector('#toggle');
function showMenu(open){
 menu.classList.toggle('open',open);
 toggle.setAttribute('aria-expanded',String(open));
}
toggle.onclick=()=>showMenu(!menu.classList.contains('open'));
document.addEventListener('click',e=>{if(!toggle.contains(e.target))showMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){showMenu(false);toggle.focus()}});
const links=[...menu.children];
function indicate(){
 const active=links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<=130).pop()||links[0];
 links.forEach(a=>a===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
addEventListener('scroll',indicate,{passive:true});
indicate();

const root=document.querySelector('#brain');
async function cortex(){
 const T=window.THREE, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
 const [data,atlas]=await Promise.all(['cortex.bin','atlas.bin'].map(file=>fetch(file).then(r=>r.arrayBuffer())));
 const labels=new Uint8Array(atlas);
 for(let i=10242;i<labels.length;i++)labels[i]+=36;
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-120,120,100,-100,1,600);
 camera.position.z=300;
 const brain=new T.Group();
 scene.add(brain);
 let seed=27;
 const rand=()=> (seed=seed*16807%2147483647)/2147483647;
 const count=20484, raw=new Int16Array(data,0,count*4), faces=new Uint16Array(data,count*8);
 const mesh=new T.BufferGeometry(), coords=[], light=[];
 for(let i=0;i<raw.length;i+=4){
  coords.push(raw[i]/256,raw[i+1]/256,raw[i+2]/256);
  light.push(raw[i+3]/25600);
 }
 const attribute=(g,key,a,n)=>g.setAttribute(key,new T.Float32BufferAttribute(a,n));
 attribute(mesh,'position',coords,3);
 attribute(mesh,'lum',light,1);
 mesh.setIndex(new T.BufferAttribute(faces,1));
 attribute(mesh,'region',labels,1);
 const uniforms={current:{value:-1},time:{value:0},scale:{value:1}};
 function shader(mode){
  return new T.ShaderMaterial({
   uniforms,side:T.DoubleSide,transparent:!!mode,depthWrite:!mode,wireframe:mode===1,
   blending:mode?T.AdditiveBlending:T.NormalBlending,
   vertexShader:`
    attribute float lum,region; uniform float current;
    uniform float scale,time;
    varying float v,z,r,pulse,lit;
    void main(){
     vec4 pos=modelViewMatrix*vec4(position,1.);
     lit=abs(region-current)<.5?1.:0.; v=lum; z=clamp((pos.z+310.)/78.,0.,1.);
     r=fract(sin(dot(position,vec3(5.71,2.18,1.47)))*441.9);
     pulse=pow(max(0.,sin(time*1.5+position.x*.055+position.y*.04)),8.);
     gl_Position=projectionMatrix*pos;
     gl_Position.z-=${mode?'0.009':'0.'};
     gl_PointSize=scale*${mode===3?'(13.+17.*pulse)':'(.48+1.48*r)'};
    }`,
   fragmentShader:`
    varying float v,z,r,pulse,lit;
    void main(){
     float l=(.09+.91*v)*(.15+.85*z);
     vec3 col=mix(vec3(.03,.30,1.),vec3(.31,.87,1.),z*v);
     col=mix(col,vec3(1.,.52,.1),smoothstep(.18,.82,lit));
     ${[
     'gl_FragColor=vec4(.016,.045,.11,1.)+vec4(col*l*.23,0.);',
     'gl_FragColor=vec4(col,.055+l*.34);',
     'float d=length(gl_PointCoord-.5); gl_FragColor=vec4(col+vec3(.25,.13,.06),(1.-smoothstep(.1,.5,d))*(.12+l*(.78+.55*pulse)));',
     'float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(.28,.73,1.)*(1.+3.*exp(-d*30.)),exp(-d*9.)*(.8+pulse));'
     ][mode]}
    }`
  });
 }
 const surface=new T.Mesh(mesh,shader(0));
 brain.add(surface,new T.Mesh(mesh,shader(1)));
 // Sample the triangles so the surface stays detailed as it rotates.
 const dots=[],values=[],stars=[],shine=[],dotIds=[],starIds=[];
 for(let i=0;i<faces.length;i+=3){
  const a=faces[i],b=faces[i+1],c=faces[i+2];
  for(let j=0;j<3;j++){
   const x=Math.sqrt(rand()),y=rand();
   const mix=(arr,k,m)=>arr[a*m+k]*(1-x)+x*((1-y)*arr[b*m+k]+y*arr[c*m+k]);
   const p=[0,1,2].map(k=>mix(coords,k,3)),l=mix(light,0,1);
   const id=labels[1-x>Math.max(x*y,x*(1-y))?a:y>.5?c:b];
   dots.push(...p);values.push(l);dotIds.push(id);
   if(l>.55&&rand()<.005){stars.push(...p);shine.push(l);starIds.push(id)}
  }
 }
 function points(p,v,mode){
  const g=new T.BufferGeometry();
  attribute(g,'position',p,3);attribute(g,'lum',v,1);attribute(g,'region',mode===2?dotIds:starIds,1);
  brain.add(new T.Points(g,shader(mode)));
 }
 points(dots,values,2);points(stars,shine,3);
 const dust=new T.BufferGeometry(),specks=[];
 for(let i=0;i<1300;i++)specks.push(rand()*300-150,rand()*210-105,rand()*160-80);
 attribute(dust,'position',specks,3);
 brain.add(new T.Points(dust,new T.PointsMaterial({color:0x599ffb,size:1.6,transparent:true,opacity:.55})));
 const rings=[];
 for(const [angle,radius,h] of [[.32,118,32],[-.59,108,46],[.92,100,55]]){
  const path=new T.EllipseCurve(0,0,radius,h);
  const ring=new T.LineLoop(new T.BufferGeometry().setFromPoints(path.getPoints(220)),new T.LineBasicMaterial({color:0x579fee,transparent:true,opacity:.3}));
  ring.rotation.set(1.01,0,angle,'ZXY');
  const dot=new T.Mesh(new T.SphereGeometry(.88,12,12),new T.MeshBasicMaterial({color:0xc8faff}));
  ring.add(dot);scene.add(ring);rings.push({path,dot});
 }
 root.append(renderer.domElement);
 let yaw=.42,pitch=.24,t=0,drag,visible=false,last=0;
 function render(){
  brain.rotation.set(pitch,yaw+.16*Math.sin(t*.42),.12,'ZXY');
  rings.forEach(({path,dot},i)=>{const p=path.getPoint((.45+i*.28+t*.018)%1);dot.position.set(p.x,p.y,0)});
  uniforms.time.value=t;
  renderer.render(scene,camera);
 }
 new ResizeObserver(()=>{
  const w=root.clientWidth,h=root.clientHeight;
  const ratio=Math.min(2,devicePixelRatio), unit=Math.min(w/243,h/201);
  renderer.setSize(w*ratio,h*ratio,false);
  uniforms.scale.value=ratio*unit/2.4;
  camera.right=w/2/unit;camera.left=-camera.right;
  camera.top=h/2/unit;camera.bottom=-camera.top;
  camera.updateProjectionMatrix();render();
 }).observe(root);
const regions=[
 ['Unlabeled area','The atlas has no specific label here. Select a nearby area.'],
 ['Banks of the superior temporal sulcus','Helps interpret voices, gaze and other people’s movements.'],
 ['Caudal anterior cingulate','Helps detect conflicting responses and adjust effort.'],
 ['Caudal middle frontal gyrus','Supports attention and preparation for action.'],
 ['Corpus callosum','Connects the two hemispheres and carries information between them.'],
 ['Cuneus','Processes visual information, particularly from the lower visual field.'],
 ['Entorhinal cortex','Links the hippocampus to other cortical areas and supports memory and navigation.'],
 ['Fusiform gyrus','Helps distinguish complex visual patterns such as faces and written words.'],
 ['Inferior parietal lobule','Combines sensory information and supports spatial attention, language and arithmetic.'],
 ['Inferior temporal gyrus','Helps recognize objects by their shape and visual features.'],
 ['Isthmus of the cingulate gyrus','Part of networks that link memories to places.'],
 ['Lateral occipital cortex','Helps distinguish objects from their background and recognize shapes.'],
 ['Lateral orbitofrontal cortex','Helps revise decisions when the consequences change.'],
 ['Lingual gyrus','Helps analyze patterns including letters and parts of a scene.'],
 ['Medial orbitofrontal cortex','Helps evaluate rewards and compare options.'],
 ['Middle temporal gyrus','Helps retrieve the meaning of words and concepts.'],
 ['Parahippocampal gyrus','Supports place memory and scene recognition.'],
 ['Paracentral lobule','Supports movement and sensation in the feet and legs.'],
 ['Inferior frontal gyrus, opercular part','Helps prepare speech movements and control responses.'],
 ['Inferior frontal gyrus, orbital part','Helps select meanings relevant to the context.'],
 ['Inferior frontal gyrus, triangular part','Supports word selection and language organization.'],
 ['Pericalcarine cortex','Contains areas that process visual contrast and edges.'],
 ['Postcentral gyrus','Receives signals about touch, pressure and body position.'],
 ['Posterior cingulate','Supports personal memories and internally focused thought.'],
 ['Precentral gyrus','Contains the primary motor cortex, which directs voluntary movement on the opposite side of the body.'],
 ['Precuneus','Supports mental imagery, memory and perspective taking.'],
 ['Rostral anterior cingulate','Helps regulate emotions and evaluate the emotional meaning of events.'],
 ['Rostral middle frontal gyrus','Helps hold information in mind while planning and making decisions.'],
 ['Superior frontal gyrus','Supports planning, attention and working memory.'],
 ['Superior parietal lobule','Combines vision and body position to guide actions such as reaching.'],
 ['Superior temporal gyrus','Helps analyze sounds including voices and speech.'],
 ['Supramarginal gyrus','Processes speech sounds and integrates information about the body.'],
 ['Frontal pole','Supports long-term planning and coordination of multiple tasks.'],
 ['Temporal pole','Connects people, objects and words to prior knowledge.'],
 ['Transverse temporal gyrus','Includes the primary auditory cortex, which analyzes sound frequencies.'],
 ['Insula','Helps sense internal signals such as breathing and heartbeats.']
];
const ray=new T.Raycaster(),point=new T.Vector2(),local=new T.Vector3(),vertex=new T.Vector3();
const tip=document.createElement('div'),panel=document.createElement('div');
tip.className='regionTip';tip.hidden=true;
panel.className='regionPanel';panel.hidden=true;
panel.innerHTML='<button aria-label="Close region" class="regionClose">×</button><strong></strong><p></p><button class="readRegion">Listen again</button>';
root.parentElement.append(tip,panel);
const speech=window.speechSynthesis,read=panel.querySelector('.readRegion');
const voice=!!(speech&&window.SpeechSynthesisUtterance);
read.hidden=!voice;
const mute=document.createElement('button');
mute.className='soundSwitch';mute.hidden=!voice;
let audioOn=true;
function updateSound(){
 mute.textContent=audioOn?'Voice on':'Voice off';
 mute.setAttribute('aria-pressed',String(audioOn));
 read.hidden=!voice||!audioOn;
}
mute.onclick=()=>{audioOn=!audioOn;silence();updateSound();if(audioOn)explain()};
updateSound();
root.parentElement.append(mute);
let hover=-1,selected=-1,timer,spoken;
const name=id=>regions[id%36][0]+' · '+(id<36?'left hemisphere':'right hemisphere');
function silence(){
 clearTimeout(timer);
 if(spoken){speech.cancel();spoken=null}
}
function say(text){
 if(!voice||!audioOn)return;
 silence();
 const msg=new SpeechSynthesisUtterance(text);
 msg.lang='en-US';msg.rate=1;
 const pt=speech.getVoices().find(v=>/^en[-_]US/i.test(v.lang));
 if(pt)msg.voice=pt;
 spoken=msg;
 msg.onend=msg.onerror=()=>{if(spoken===msg)spoken=null};
 speech.speak(msg);
}
function explain(){
 if(selected<0)return;
 say(name(selected).replace(' · ','. ')+'. '+regions[selected%36][1]);
}
read.onclick=explain;
function highlight(id){
 if(uniforms.current.value!==id){uniforms.current.value=id;render()}
}
function clearRegion(){
 silence();selected=hover=-1;panel.hidden=tip.hidden=true;highlight(-1);
}
panel.querySelector('.regionClose').onclick=clearRegion;
function pick(x,y){
 const rect=root.getBoundingClientRect();
 point.set((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2);
 ray.setFromCamera(point,camera);
 const hit=ray.intersectObject(surface)[0];
 if(!hit)return -1;
 surface.worldToLocal(local.copy(hit.point));
 let distance=Infinity,id=-1;
 for(const i of [hit.face.a,hit.face.b,hit.face.c]){
  const d=vertex.fromBufferAttribute(mesh.attributes.position,i).distanceToSquared(local);
  if(d<distance){distance=d;id=labels[i]}
 }
 return id;
}
function preview(e){
 const id=pick(e.clientX,e.clientY);
 if(id!==hover){
  clearTimeout(timer);
  if(selected<0)silence();
  hover=id;
  if(id>=0&&selected<0)timer=setTimeout(()=>say(name(id)),550);
  highlight(id<0?selected:id);
 }
 tip.hidden=id<0;
 if(id<0)return;
 tip.textContent=name(id);
 const r=root.getBoundingClientRect();
 tip.style.left=Math.max(6,Math.min(r.width-tip.offsetWidth-6,e.clientX-r.left+12))+'px';
 tip.style.top=Math.max(6,e.clientY-r.top-tip.offsetHeight-14)+'px';
}
function select(id){
 clearRegion();if(id<0)return;
 selected=id;highlight(id);
 panel.querySelector('strong').textContent=name(id);
 panel.querySelector('p').textContent=regions[id%36][1];
 panel.hidden=false;explain();
}
root.onpointerdown=e=>{
 if(e.button!==0)return;
 root.setPointerCapture(e.pointerId);clearTimeout(timer);
 drag=[e.clientX,e.clientY,yaw,pitch,false];
};
root.onpointermove=e=>{
 if(!drag){if(e.pointerType==='mouse')preview(e);return}
 if(!drag[4]&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6)return;
 if(!drag[4]){clearRegion();drag[4]=true}
 yaw=drag[2]+(e.clientX-drag[0])*.01;pitch=drag[3]+(e.clientY-drag[1])*.01;render();
};
root.onpointerup=e=>{if(drag&&!drag[4])select(pick(e.clientX,e.clientY));drag=null};
root.onlostpointercapture=()=>drag=null;
root.onpointerleave=()=>{hover=-1;tip.hidden=true;clearTimeout(timer);if(selected<0)silence();highlight(selected)};
root.onkeydown=e=>{
 if(e.key==='Enter'||e.key===' '){
  e.preventDefault();const r=root.getBoundingClientRect();select(pick(r.left+r.width/2,r.top+r.height/2));return;
 }
 if(!e.key.startsWith('Arrow'))return;
 clearRegion();e.preventDefault();yaw+=({ArrowLeft:-.2,ArrowRight:.2}[e.key]||0);pitch+=({ArrowUp:-.2,ArrowDown:.2}[e.key]||0);render();
};
document.addEventListener('keydown',e=>{if(e.key==='Escape')clearRegion()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});
new IntersectionObserver(([e])=>{if(!e.isIntersecting)silence()}).observe(root);
 function frame(now){
  if(!visible)return;
  if(now-last>32){if(!drag&&hover<0&&selected<0){t+=Math.min(.08,(now-last)/1000);render()}last=now}
  requestAnimationFrame(frame);
 }
 if(!reduced)new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting&&!visible)requestAnimationFrame(frame);
  visible=entry.isIntersecting;
 }).observe(root);
}
cortex().catch(()=>{
 root.nextElementSibling.remove();
 root.style.cursor='default';
 root.style.background='center/contain no-repeat url(brain.webp)';
 root.removeAttribute('tabindex');
 root.setAttribute('aria-label','Illustration of the cerebral cortex');
});
