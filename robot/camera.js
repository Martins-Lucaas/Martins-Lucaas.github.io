(()=>{
const $=id=>document.getElementById(id);
let owner,loading;
async function loadDetector(){
 const {HandLandmarker,FilesetResolver}=await import('./vision_bundle.mjs');
 const vision=await FilesetResolver.forVisionTasks(new URL('robot/wasm',document.baseURI).href);
 return HandLandmarker.createFromOptions(vision,{baseOptions:{modelAssetPath:'robot/hand.task'},runningMode:'VIDEO',numHands:1});
}

window.handCamera=({section,video,camera,info,track,ready=()=>{},ended=()=>{}})=>{
const label=camera.querySelector('span')||camera,initial=label.textContent;
let run=0,running=false,stream;
function stopCamera(message='Câmera desligada.'){
 if(!running)return;
 owner=null;running=false;run++;
 stream?.getTracks().forEach(track=>track.stop());
 stream=null;video.srcObject=null;video.hidden=true;
 camera.classList.remove('live');label.textContent=initial;info.textContent=message;
 ended();
}
async function startCamera(){
 owner?.stop();
 if(!navigator.mediaDevices?.getUserMedia){
  info.textContent='A câmera precisa de HTTPS ou localhost. Os controles manuais continuam disponíveis.';return;
 }
 const token=++run;
 owner=api;running=true;camera.classList.add('live');label.textContent='Desligar câmera';
 info.textContent='Aguardando permissão para usar a câmera…';
 try{
  const webcam=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
  if(token!==run){webcam.getTracks().forEach(t=>t.stop());return}
  stream=webcam;video.srcObject=stream;video.hidden=false;
  stream.getVideoTracks()[0].onended=()=>{if(token===run)stopCamera()};
  await video.play();
  if(token!==run)return;
  info.textContent='Carregando rastreamento local de dedos…';
  loading??=loadDetector().catch(e=>{loading=null;throw e});
  const model=await loading;
  if(token!==run)return;
  ready();
  let last=-1,time=-100;
  const step=now=>{
   if(token!==run)return;
   if(video.readyState>=2&&video.currentTime!==last&&now-time>60){
    last=video.currentTime;time=now;
    try{track(model.detectForVideo(video,now))}
    catch{stopCamera('Falha no rastreamento. A câmera foi desligada.');return}
   }
   requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
 }catch(e){
  if(token!==run)return;
  stopCamera(e.name==='NotAllowedError'?'Permissão negada. Você pode usar os botões.':stream?'Não foi possível iniciar o rastreamento. Câmera desligada.':'Câmera indisponível. Verifique se está conectada e livre.');
 }
}

const api={stop:stopCamera,get active(){return running}};
camera.onclick=()=>running?stopCamera():startCamera();
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCamera()});
addEventListener('pagehide',()=>stopCamera());
new IntersectionObserver(([e])=>{if(!e.isIntersecting)stopCamera()}).observe(section);
return api;
};
})();
