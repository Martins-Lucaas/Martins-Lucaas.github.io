(()=>{
const en=document.documentElement.lang.startsWith('en'),t=(pt,us)=>en?us:pt,$=id=>document.getElementById(id);
const button=(id,label)=>'<button type="button" id="'+id+'">'+label+'</button>';
const range=(id,label,min,max,val,step,unit='')=>`<label class="adjust">${label}<output for="${id}"></output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" data-unit="${unit}"></label>`;
function update(el){el.previousElementSibling.value=el.value+' '+el.dataset.unit}
function chart(canvas,series,lower,upper,units){
 const rect=canvas.getBoundingClientRect(),w=Math.round(rect.width),h=Math.round(rect.height);
 if(!w||!h)return;
 const ctx=canvas.getContext('2d');
 if(canvas.width!==w*2||canvas.height!==h*2){canvas.width=w*2;canvas.height=h*2}
 ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,w,h);
 const y=v=>h-16-(h-32)*(v-lower)/(upper-lower);
 ctx.font='11px monospace';ctx.lineWidth=1;ctx.strokeStyle='#20334f';ctx.fillStyle='#9aafca';
 for(let i=0;i<5;i++){
  const v=lower+(upper-lower)*i/4;
  ctx.fillText(+v.toFixed(1)+units,5,y(v)+4);
  ctx.beginPath();ctx.moveTo(50,y(v));ctx.lineTo(w,y(v));ctx.stroke()
 }
 for(let i=1;i<10;i++) {let x=50+i*(w-50)/10;ctx.beginPath();ctx.moveTo(x,16);ctx.lineTo(x,h-16);ctx.stroke()}
 series.forEach((arr,j)=>{
  ctx.strokeStyle=j?'#64defc':'#ffbf6a';ctx.lineWidth=2;ctx.beginPath();
  arr.forEach((v,i)=>ctx.lineTo(50+(w-50)*i/(arr.length-1),y(v)));ctx.stroke()
 })
}
const factory=$('industrial'),scope=$('scopeBench');
const axes=[['Motor','rpm',2400,1350], [t('Ventilação','Cooling'),'°C',100,48],[t('Reservatório','Tank'),'%',100,68]];
const legend=(a,b)=>`<div class="legend"><span>${a}</span><span>${b}</span></div>`;
factory.innerHTML=`<div class="columns"><div class="instrument">
 <div id="plant"><span id="modelLabel"></span></div>
 ${legend(t('Meta','Target'),t('Sensor · últimos 20 s','Sensor · last 20 s'))}<canvas id="trend"></canvas>
 </div><div class="settings"><div class="choices">${axes.map(([a],i)=>button('axis'+i,a)).join('')}</div>
 <div class="reading"><strong id="measured"></strong><span id="actuation"></span></div>
 ${range('desired',t('Meta','Target'),0,2400,1350,10,'rpm')}
 ${range('load',t('Carga externa','External load'),0,100,28,1,'%')}
 <details open><summary>${t('Ajuste do controlador PID','PID controller tuning')}</summary>
 ${range('kp',t('Proporcional','Proportional'),0,6,1.6,.1)}${range('ki','Integral',0,3,.8,.05)}${range('kd',t('Derivativo','Derivative'),0,1,.15,.05)}</details>
 <p id="axisHelp"></p><div class="choices">${button('pausePlant',t('Pausar','Pause'))}${button('resetPlant',t('Reiniciar','Reset'))}</div></div></div>`;
let mode=0,run=true,level,integral,speed,drive,record,plantView,visible=false;
function reset(){
 const [,unit,max,val]=axes[mode];
 Object.assign($('desired'),{min:mode===1?25:0,max,step:mode===0?10:1,value:val});
 $('desired').dataset.unit=unit;
 for(const id of ['kp','ki','kd','load'])$(id).value=$(id).defaultValue;
 factory.querySelectorAll('input').forEach(update);
 level=mode===1?.78:.12;integral=speed=drive=0;
 record=Array.from({length:201},()=>[val,level*max]);
 axes.forEach((a,i)=>$('axis'+i).setAttribute('aria-pressed',mode===i));
 $('axisHelp').textContent=[t('Aumente a carga no eixo e observe a correção da rotação.','Raise the shaft load and watch speed recover.'),t('A carga aquece a câmara. O ventilador remove calor.','The load heats the chamber. The fan removes heat.'),t('A carga controla a saída de água. A bomba regula o nível.','Load sets the outflow. The pump controls the water level.')][mode];
 tick(false)
}
function tick(advance){
 const [,unit,max]=axes[mode],target=+$('desired').value,load=$('load').value/100;
 if(advance){
  const sign=mode===1?-1:1,e=sign*(target/max-level);
  const raw=$('kp').value*e+integral-$('kd').value*speed*sign;
  drive=Math.max(0,Math.min(1,raw));
  if((raw-drive)*e<=0)integral=Math.max(-1,Math.min(1,integral+e*.1*$('ki').value));
  speed=[(drive-level-.35*load)/1.35,(.24+.76*load-level-1.6*drive*(level-.19))/3,(drive-load*Math.sqrt(level))*.23][mode];
  level=Math.max(0,Math.min(1,level+speed*.1));
  record.push([target,level*max]);record.shift();
 }
 $('measured').textContent=(level*max).toFixed(mode?1:0)+' '+unit;
 $('actuation').textContent=[t('Motor','Motor'),t('Ventilador','Fan'),t('Bomba','Pump')][mode]+' '+Math.round(drive*100)+'%';
 $('modelLabel').textContent=axes[mode][0]+' · '+t('Simulação','Simulation');
 chart($('trend'),[0,1].map(i=>record.map(v=>v[i])),0,max,unit==='rpm'?'':unit);
 plantView?.(advance);
}
axes.forEach((a,i)=>$('axis'+i).onclick=()=>{mode=i;reset()});
$('resetPlant').onclick=reset;
$('pausePlant').onclick=()=>{run=!run;$('pausePlant').textContent=run?t('Pausar','Pause'):t('Retomar','Resume')};
factory.oninput=e=>{update(e.target);tick(false)};
function model(){
 const T=window.THREE,box=$('plant'),renderer=new T.WebGLRenderer({antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));box.append(renderer.domElement);
 const sc=new T.Scene(),cam=new T.OrthographicCamera(-5,5,3,-3,.1,100);
 cam.position.set(6,4,10);cam.lookAt(0,0,0);
 sc.add(new T.HemisphereLight(0xffffff,0x41628b,1));
 for(const [x,y,z,color] of [[5,6,3,0xffffff],[-6,3,-3,0x58cfff]]){
  const l=new T.DirectionalLight(color,1.25);l.position.set(x,y,z);sc.add(l)
 }
 const grid=new T.GridHelper(36,48,0x284a71,0x182d49);grid.position.y=-1.86;sc.add(grid);
 const parts=axes.map(()=>new T.Group());sc.add(...parts);
 const metal=0x9ebbd4,dark=0x263e58,blue=0x168cde;
 function add(parent,g,c,x=0,y=0,z=0,alpha=1){
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,metalness:.26,roughness:.44,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1}));m.position.set(x,y,z);parent.add(m);return m
 }
 const cyl=(r,h)=>new T.CylinderGeometry(r,r,h,56),block=(...dims)=>new T.BoxGeometry(...dims);
 const [motor,fan,tank]=parts;
 add(motor,block(4.2,.26,3),dark,0,-1.66);
 const barrel=(r,l,x,c)=>{const v=add(motor,cyl(r,l),c,x);v.rotation.z=Math.PI/2;return v};
 barrel(1.24,3,-.55,blue);barrel(.38,1.68,1.75,metal);
 for(let i=0;i<11;i++)barrel(1.39,.095,-1.92+i*.275,0x1466a1);
 for(const x of [-2.15,1.04])barrel(1.34,.25,x,dark);
 add(motor,block(1.35,.56,1.26),dark,-.48,1.35);
 add(motor,block(2.4,.55,1.8),dark,-.4,-1.3);
 const rotor=barrel(.81,.39,2.31,0x354a64);
 add(rotor,block(.18,.05,.54),0xffbc56,0,-.21,.45);
 const prop=new T.Group();fan.add(prop);
 for(let i=0;i<7;i++){
  const blade=add(prop,new T.SphereGeometry(1,24,14),blue);
  const a=i*2*Math.PI/7;blade.scale.set(.47,.96,.15);blade.position.set(Math.sin(a)*1.02,Math.cos(a)*1.02,0);blade.rotation.set(0,.46,-a+.23,'ZXY');
 }
 add(fan,new T.TorusGeometry(2.08,.16,16,72),metal);
 add(fan,new T.SphereGeometry(.51,24,18),dark);
 add(fan,block(3.8,.22,1.4),dark,0,-2.2);
 const water=add(tank,cyl(1.4,3.25),0x18b4ef,0,0,0,.86);
 add(tank,cyl(1.46,3.34),0x8de6ff,0,0,0,.16);
 for(const y of [-1.73,1.73])add(tank,cyl(1.55,.18),metal,0,y);
 for(let i=0;i<=10;i++)add(tank,block(i%5?.19:.4,.032,.045),0xffffff,.58,-1.55+i*.31,1.35);
 add(tank,cyl(.15,3.6),dark,-2.05);
 add(tank,cyl(.15,1.95),blue,-1.23,1.94).rotation.z=Math.PI/2;
 add(tank,cyl(.52,.66),blue,-2.05,-1.38);
 let yaw=0,drag;
 box.onpointerdown=e=>{drag=[e.clientX,yaw];box.setPointerCapture(e.pointerId)};
 box.onpointermove=e=>{if(drag){yaw=drag[1]+(e.clientX-drag[0])*.012;plantView(false)}};
 box.onlostpointercapture=()=>drag=null;
 plantView=advance=>{
  parts.forEach((g,i)=>{g.visible=i===mode;g.rotation.y=yaw});
  if(advance&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
   rotor.rotation.y+=level*.95;prop.rotation.z-=drive*.43;
  }
  water.scale.y=Math.max(level,.001);water.position.y=-1.625*(1-level);
  renderer.render(sc,cam);
 };
 new ResizeObserver(()=>{
  const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;
  renderer.setSize(w,h,false);cam.right=Math.max(3.9,w/h*2.9);cam.left=-cam.right;
  cam.top=cam.right*h/w;cam.bottom=-cam.top;cam.updateProjectionMatrix();plantView(false)
 }).observe(box);
}
reset();
new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting;
 if(visible&&!plantView){try{model()}catch{$('plant').hidden=true;plantView=()=>{}}}
}).observe(factory);
setInterval(()=>{if(visible&&run&&!document.hidden)tick(true)},100);
scope.innerHTML=`<div class="columns"><div class="instrument">
 <svg viewBox="0 0 560 186" class="scheme" role="img" aria-label="${t('Filtro RC passa-baixas','RC low-pass filter')}">
 <g fill="none" stroke="#aad2e7" stroke-width="3" stroke-linejoin="round"><path d="M55 80V52H162l9 -13 18 26 18 -26 18 26 18 -26 18 26 10 -13H501M366 52V98m-26 0h52m-52 12h52m-26 0v49H55V130"/>
 <circle cx="55" cy="105" r="25" fill="#09172d"/><path id="waveIcon" d="M37 105q9 -22 18 0t18 0M348 159h36m-30 7h24m-18 7h12"/></g>
 <path id="flowRC" d="M55 80V52H162l9 -13 18 26 18 -26 18 26 18 -26 18 26 10 -13H366V98" stroke="#65e7c3" fill="none" stroke-width="4" stroke-dasharray="6 28"/>
 <g fill="#ffc26b"><circle cx="123" cy="52" r="7"/><text x="98" y="31">Vin</text></g><g fill="#61e6ff"><circle cx="366" cy="52" r="7"/><text x="412" y="31">Vout</text><circle cx="501" cy="52" r="6"/></g>
 <g fill="white"><text x="164" y="96" id="resValue"></text><text x="402" y="114" id="capValue"></text></g></svg>
 ${legend(t('Entrada','Input'),t('Saída · 3 ciclos','Output · 3 cycles'))}<canvas id="wave"></canvas>
 </div><div class="settings">
 <h3>${t('Filtro passa-baixas RC','RC low-pass filter')}</h3>
 <div class="choices">${button('sine',t('Senoidal','Sine'))}${button('square',t('Quadrada','Square'))}</div>
 ${range('frequency',t('Frequência','Frequency'),10,2000,250,10,'Hz')}${range('volts',t('Amplitude','Amplitude'),1,5,3,.5,'V')}${range('resistor',t('Resistência','Resistance'),1,20,4.7,.1,'kΩ')}${range('capacitor',t('Capacitância','Capacitance'),10,470,100,10,'nF')}
 <div class="reading"><strong id="cutoff"></strong><span id="peak"></span></div>
 <div class="choices">${button('inspectR',t('Resistor','Resistor'))}${button('inspectC',t('Capacitor','Capacitor'))}${button('inspectF',t('Filtro','Filter'))}</div><p id="explainRC"></p>${button('resetRC',t('Restaurar','Reset'))}</div></div>`;
let square=false,inspect='F';
for(const k of ['R','C','F'])$('inspect'+k).onclick=()=>{inspect=k;circuit()};
function circuit(){
 scope.querySelectorAll('input').forEach(update);
 const f=+$('frequency').value,A=+$('volts').value,R=+$('resistor').value,C=+$('capacitor').value;
 const tau=R*C*1e-6,fc=1/(2*Math.PI*tau),s=2*Math.PI*f*tau;
 const a=[],b=[],attenuation=1/Math.sqrt(1+s*s),peak=square?A*Math.tanh(1/(4*f*tau)):A*attenuation;
 for(let i=0;i<=900;i++){
  const phase=i/300,sign=phase%1<.5?1:-1;
  a.push(square?A*sign:A*Math.sin(2*Math.PI*phase));
  b.push(square?sign*(A-(A+peak)*Math.exp(-(phase%.5)/(f*tau))):peak*Math.sin(2*Math.PI*phase-Math.atan(s)));
 }
 $('resValue').textContent='R = '+R+' kΩ';$('capValue').textContent='C = '+C+' nF';
 $('waveIcon').setAttribute('d',square?'M37 114h9V96h18v18h9':'M37 105q9 -22 18 0t18 0');
 for(const k of ['R','C','F'])$('inspect'+k).setAttribute('aria-pressed',inspect===k);
 $('resValue').setAttribute('fill',inspect==='R'?'#ffbe60':'white');
 $('capValue').setAttribute('fill',inspect==='C'?'#64defc':'white');
 $('sine').setAttribute('aria-pressed',!square);$('square').setAttribute('aria-pressed',square);
 $('cutoff').textContent='fc '+fc.toFixed(1)+' Hz';$('peak').textContent='Vout '+peak.toFixed(2)+' V';
 $('explainRC').textContent=inspect==='R'?t('O resistor limita a corrente. Aumente R para desacelerar a carga do capacitor e reduzir a frequência de corte.','The resistor limits current. Increase R to slow capacitor charging and lower the cutoff frequency.'):inspect==='C'?t('O capacitor armazena carga. Aumente C para suavizar as mudanças rápidas na saída.','The capacitor stores charge. Increase C to smooth rapid output changes.'):t('O resistor limita a corrente. O capacitor armazena carga. Acima da frequência de corte, a saída perde amplitude.','The resistor limits current. The capacitor stores charge. Above the cutoff frequency, output amplitude falls.');
 chart($('wave'),[a,b],-A*1.2,A*1.2,'V')
}
scope.oninput=circuit;
$('sine').onclick=()=>{square=false;circuit()};$('square').onclick=()=>{square=true;circuit()};
$('resetRC').onclick=()=>{scope.querySelectorAll('input').forEach(i=>i.value=i.defaultValue);square=false;inspect="F";circuit()};
new ResizeObserver(()=>{circuit();tick(false)}).observe(scope);circuit();
})();
