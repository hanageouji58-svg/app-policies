import {GLTFLoader} from './vendor/GLTFLoader.js'
import {stage} from './light.js'
function release(model){
 model.traverse(o=>{
  o.geometry?.dispose()
  o.material?.map?.dispose();o.material?.map?.source.data?.close?.();o.material?.dispose()
 })
}
export async function mount(root,canvas,url,current,signal){
 const response=await fetch(url,{signal})
 if(!response.ok)throw Error('GLB unavailable')
 const {scene:model}=await new GLTFLoader().parseAsync(await response.arrayBuffer(),'')
 if(!current()){release(model);return ()=>{}}
 if(!canvas.getContext('webgl2',{alpha:true,antialias:true})){release(model);return ()=>{}}
 canvas.dataset.model=url
 const {scene,renderer,draw}=stage(canvas)
 scene.add(model)
 let angle=.23,auto=true,drag=null,visible=false,frame=0,last=0,bounce=-1000
 canvas.tabIndex=0
 canvas.setAttribute('aria-label',root.querySelector('img').alt+'の立体モデル。左右の矢印で回転、空白キーでジャンプ')
 const controls=root.querySelector('.controls')
 const [rotate,pause]=controls.querySelectorAll('button')
 const still=root.querySelector('img')
 const active=()=>visible&&!document.hidden
 function request(){
  if(active()&&!frame)frame=requestAnimationFrame(render)
 }
 function render(t){
  frame=0
  if(!active())return
  if(t-last<32){request();return}
  if(auto&&drag===null)angle+=Math.min(50,t-last)*.00032
  last=t
  const u=(t-bounce)/1000
  const a=u<.84?.21*Math.cos(u*20)*Math.exp(-4*u):0
  model.scale.set(1+a*.52,1-a,1+a*.52)
  model.position.y=-a*1.4
  model.rotation.y=angle
  draw()
  if(auto&&drag===null||a)request()
 }
 function resize(){
  const size=Math.round(root.getBoundingClientRect().width)
  if(canvas.width===Math.floor(size*Math.min(devicePixelRatio,2,1040/size)))return
  renderer.setPixelRatio(Math.min(devicePixelRatio,2,1040/size))
  renderer.setSize(size,size,false)
  if(active())draw()
  request()
 }
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request()})
 const sizeObserver=new ResizeObserver(resize)
 function stop(){
  auto=false;pause.textContent='▶';pause.setAttribute('aria-label','自動回転を始める')
 }
 function turn(delta){stop();angle+=delta;request()}
 rotate.onclick=()=>turn(-.52)
 pause.onclick=()=>{
  if(auto)stop()
  else {auto=true;pause.textContent='Ⅱ';pause.setAttribute('aria-label','自動回転を止める');request()}
 }
 canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId);bounce=performance.now();request()}
 canvas.onpointermove=e=>{
  if(drag===null)return
  const dx=e.clientX-drag
  if(Math.abs(dx)>1){turn(dx*5/root.clientWidth);drag=e.clientX}
 }
 canvas.onlostpointercapture=()=>{drag=null;request()}
 canvas.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')turn(e.key==='ArrowLeft'?-.35:.35)
  else if(e.key===' '||e.key==='Enter'){bounce=performance.now();request()}
  else return
  e.preventDefault()
 }
 function cleanup(){
  canvas.removeEventListener('webglcontextlost',cleanup)
  observer.disconnect();sizeObserver.disconnect()
  document.removeEventListener('visibilitychange',request)
  cancelAnimationFrame(frame);canvas.remove();still.hidden=false;controls.hidden=true
  rotate.onclick=pause.onclick=null
  scene.remove(model);release(model);scene.environment.dispose()
  renderer.dispose();renderer.forceContextLoss()
 }
 canvas.addEventListener('webglcontextlost',cleanup,{once:true})
 model.rotation.y=angle;model.scale.setScalar(1);model.position.y=0
 resize();draw()
 root.prepend(canvas);still.hidden=true;controls.hidden=false
 pause.textContent='Ⅱ';pause.setAttribute('aria-label','自動回転を止める')
 document.addEventListener('visibilitychange',request)
 sizeObserver.observe(root);observer.observe(canvas)
 return cleanup
}
