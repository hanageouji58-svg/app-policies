import * as T from './vendor/three.module.min.js'
export function stage(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-3.25,3.25,3.25,-3.25,.1,40)
 camera.position.set(0,0,14)
 // Soft-box reflections, generated locally and shared by the materials.
 const env=document.createElement('canvas')
 env.width=512;env.height=256
 const ctx=env.getContext('2d')
 ctx.fillStyle='#080808';ctx.fillRect(0,0,512,256)
 ctx.fillStyle='white'
 for(const box of [[310,56,46,32],[392,75,20,48],[447,83,58,20],[200,55,69,9],[322,172,92,7]])ctx.fillRect(...box)
 const map=new T.CanvasTexture(env)
 map.mapping=T.EquirectangularReflectionMapping
 scene.environment=map
 scene.environmentIntensity=1.85
 scene.add(new T.HemisphereLight(0xfff8ef,0xffdded,1.42))
 for(const [x,y,z,p] of [[-4,7,4,2],[5,1,3,.7],[1,4,-4,3]]){
  const lamp=new T.DirectionalLight(0xffffff,p)
  lamp.position.set(x,y,z);scene.add(lamp)
 }
 return {scene,renderer,draw:()=>renderer.render(scene,camera)}
}
