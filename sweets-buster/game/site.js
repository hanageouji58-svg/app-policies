const cast=[
 ['gummy','グミ','グミライフル','ゼリーバリア','グミドーム','rifle','#97f2dd'],
 ['whip','ホイップ','ホイップバースト','クリーム弾','クリームパニック','burst','#ffc4d4'],
 ['soda','ソーダ','ラムネSMG','ジリリリ警報','ソーダ大噴射','smg','#a5e3ff'],
 ['pop','ポップ','ポップコーンショットガン','ポップコーン爆弾','ポップコーンの雨','shotgun','#ffcf81'],
 ['candy','キャンディ','キャンディスナイパー','ペロペロ狙撃','甘い時間停止','sniper','#ffa7bf']
]
const $=id=>document.getElementById(id)
const motion=matchMedia('(prefers-reduced-motion: reduce)')

let enabled=false
let dispose=()=>{}
let generation=0,request
function display(id){
 const n=++generation
 request?.abort();request=new AbortController()
 dispose();dispose=()=>{}
 const root=$('viewer')
 root.querySelector('img').src='assets/chara_'+id+'.webp'
 root.querySelector('img').alt=cast.find(row=>row[0]===id)[1]
 root.querySelector('button').setAttribute('aria-label',root.querySelector('img').alt+'を左に回す')
 const button=$('show3d')
 button.hidden=motion.matches
 button.textContent=enabled?'絵に戻す':'3Dで見る'
 button.setAttribute('aria-pressed',String(enabled))
 $('status').textContent=''
 if(!enabled||motion.matches||!models[id])return
 function fallback(){
  if(n!==generation)return
  enabled=false
  display(id)
  $('status').textContent='3Dを表示できませんでした。'
 }
 const canvas=document.createElement('canvas')
 if(!window.WebGL2RenderingContext)return fallback()
 import('./viewer.js').then(async ({mount})=>{
  if(n!==generation)return
  const cleanup=await mount(root,canvas,models[id],()=>n===generation,request.signal)
  if(n===generation)dispose=cleanup
  else cleanup()
 }).catch(fallback) // The artwork stays visible if loading fails.
}
const models={candy:'models/candy.glb',pop:'models/pop.glb',soda:'models/soda.glb',whip:'models/whip.glb',gummy:'models/gummy.glb'}
let selected='gummy'
function select([id,name,weapon,skill,ult,file,color]){
 selected=id
 for(const button of $('choices').children)button.setAttribute('aria-pressed',button.value===id)
 $('characters').style.backgroundColor=color
 enabled=false
 $('bio').innerHTML=`<h3>${name}</h3><img alt="" src="assets/weapon_${file}.webp">
 <dl><dt>武器</dt><dd>${weapon}</dd><dt>技</dt><dd>${skill}</dd><dt>ウルト</dt><dd>${ult}</dd></dl>`
 display(id)
}
for(const row of cast){
 const button=document.createElement('button')
 button.value=row[0]
 button.innerHTML=`<img alt="" src="assets/chara_${row[0]}.webp"><span>${row[1]}</span>`
 button.onclick=()=>select(row)
 $('choices').append(button)
}
select(cast[0])
$('show3d').onclick=()=>{enabled=!enabled;display(selected)}
motion.onchange=()=>{enabled=false;display(selected)}

let popAnimation
const picks=document.querySelectorAll('[data-prize]')
for(const button of picks)button.onclick=()=>{
 for(const other of picks)other.setAttribute('aria-pressed',other===button)
 const prize=$('prize')
 prize.src='assets/spin_'+button.dataset.prize+'.webp'
 popAnimation?.cancel()
 if(!motion.matches)popAnimation=prize.animate?.([
  {transform:'translateY(45%) scale(.28) rotate(-15deg)',opacity:.35},
  {transform:'translateY(-5%) scale(1.06) rotate(12deg)',offset:.72},
  {transform:'translateY(-3%) rotate(9deg)'}
 ],{duration:410,easing:'ease-out'})
}
const treats=[...document.querySelectorAll('.decor img')]
let pending=false
function drift(){
 if(pending)return
 pending=true
 requestAnimationFrame(()=>{
  const amount=motion.matches?0:Math.min(scrollY,innerHeight)*.045
  treats.forEach((img,j)=>img.style.marginTop=(j%2?-amount:amount)+'px')
  pending=false
 })
}
addEventListener('scroll',drift,{passive:true})
motion.addEventListener('change',()=>{
 if(motion.matches)popAnimation?.cancel()
 drift()
})
