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
 const data=await fetch('cortex.bin').then(r=>r.arrayBuffer());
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
 const uniforms={time:{value:0},scale:{value:1}};
 function shader(mode){
  return new T.ShaderMaterial({
   uniforms,side:T.DoubleSide,transparent:!!mode,depthWrite:!mode,wireframe:mode===1,
   blending:mode?T.AdditiveBlending:T.NormalBlending,
   vertexShader:`
    attribute float lum;
    uniform float scale,time;
    varying float v,z,r,pulse;
    void main(){
     vec4 pos=modelViewMatrix*vec4(position,1.);
     v=lum; z=clamp((pos.z+310.)/78.,0.,1.);
     r=fract(sin(dot(position,vec3(5.71,2.18,1.47)))*441.9);
     pulse=pow(max(0.,sin(time*1.5+position.x*.055+position.y*.04)),8.);
     gl_Position=projectionMatrix*pos;
     gl_Position.z-=${mode?'0.009':'0.'};
     gl_PointSize=scale*${mode===3?'(13.+17.*pulse)':'(.48+1.48*r)'};
    }`,
   fragmentShader:`
    varying float v,z,r,pulse;
    void main(){
     float l=(.09+.91*v)*(.15+.85*z);
     vec3 col=mix(vec3(.03,.30,1.),vec3(.31,.87,1.),z*v);
     ${[
     'gl_FragColor=vec4(.016,.045,.11,1.)+vec4(col*l*.23,0.);',
     'gl_FragColor=vec4(col,.055+l*.34);',
     'float d=length(gl_PointCoord-.5); gl_FragColor=vec4(col+vec3(.25,.13,.06),(1.-smoothstep(.1,.5,d))*(.12+l*(.78+.55*pulse)));',
     'float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(.28,.73,1.)*(1.+3.*exp(-d*30.)),exp(-d*9.)*(.8+pulse));'
     ][mode]}
    }`
  });
 }
 brain.add(new T.Mesh(mesh,shader(0)),new T.Mesh(mesh,shader(1)));
 // Sample the triangles so the surface stays detailed as it rotates.
 const dots=[],values=[],stars=[],shine=[];
 for(let i=0;i<faces.length;i+=3){
  const a=faces[i],b=faces[i+1],c=faces[i+2];
  for(let j=0;j<3;j++){
   const x=Math.sqrt(rand()),y=rand();
   const mix=(arr,k,m)=>arr[a*m+k]*(1-x)+x*((1-y)*arr[b*m+k]+y*arr[c*m+k]);
   const p=[0,1,2].map(k=>mix(coords,k,3)),l=mix(light,0,1);
   dots.push(...p);values.push(l);
   if(l>.55&&rand()<.005){stars.push(...p);shine.push(l)}
  }
 }
 function points(p,v,mode){
  const g=new T.BufferGeometry();
  attribute(g,'position',p,3);attribute(g,'lum',v,1);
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
 root.onpointerdown=e=>{root.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]};
 root.onpointermove=e=>{
  if(!drag)return;
  yaw=drag[2]+(e.clientX-drag[0])*.01;pitch=drag[3]+(e.clientY-drag[1])*.01;render();
 };
 root.onlostpointercapture=()=>drag=null;
 root.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return;
  e.preventDefault();yaw+=({ArrowLeft:-.2,ArrowRight:.2}[e.key]||0);pitch+=({ArrowUp:-.2,ArrowDown:.2}[e.key]||0);render();
 };
 function frame(now){
  if(!visible)return;
  if(now-last>32){if(!drag)t+=Math.min(.08,(now-last)/1000);last=now;render()}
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
 root.setAttribute('aria-label','Ilustração do córtex cerebral');
});
