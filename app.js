const $=s=>document.querySelector(s)
const view=$('#view'), original=$('canvas'), cat=$('#cat'), video=$('video'), split=$('#split')
const demo=document.createElement('canvas')
demo.width=1800;demo.height=900
function garden(c){
 let seed=798
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 function oval(x,y,w,h,angle,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fill()
 }
 c.fillStyle='#073e40';c.fillRect(0,0,1800,900)
 const greens=['#007967','#2a964d','#75bb35','#00ac85','#0c5844','#b0d844']
 for(let i=0;i<450;i++){
  c.save();c.translate(random()*1800,random()*900);c.rotate(random()*6.28)
  const l=60+random()*150
  c.scale(l,l)
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.4,-.46,1,0);c.quadraticCurveTo(.55,.45,0,0)
  c.fillStyle=greens[Math.floor(random()*greens.length)];c.fill()
  c.fillStyle='#03292840';c.fill()
  c.beginPath();c.moveTo(0,0);c.lineTo(.92,0);c.quadraticCurveTo(.5,.4,0,0);c.fill()
  c.restore()
 }
 const colors=[
  ['#ffd4a1','#ff4441','#c40026'],['#fffca4','#ffcb00','#f16b00'],
  ['#9deaff','#237eff','#2221bf'],['#f5bcff','#b251f7','#5c139f'],
  ['#fff0ab','#ff8621','#e83103'],['#ffccda','#ff54a0','#b30055']]
 function flower(x,y,r,index,n){
  const [tip,mid,base]=colors[index]
  c.save();c.translate(x,y);c.rotate(random()*6);c.scale(r,r*.94)
  oval(5/r,9/r,.94,.94,0,'#00251b44')
  for(let layer=0;layer<2;layer++){
   c.save();c.rotate(layer*Math.PI/n);c.scale(1-layer*.24,1-layer*.24)
   const g=c.createLinearGradient(0,-1,0,-.12)
   g.addColorStop(0,tip);g.addColorStop(.24,mid);g.addColorStop(1,base)
   for(let j=0;j<n;j++){
    c.rotate(2*Math.PI/n);c.save();c.scale(10/n,.93+random()*.13)
    c.beginPath();c.moveTo(0,0)
    c.bezierCurveTo(-.12,-.2,-.55,-1.13,0,-.98)
    c.bezierCurveTo(.55,-1.13,.14,-.2,0,0)
    c.fillStyle=g;c.fill()
    for(let k=-2;k<=2;k++)oval(k*.045,-.53,.009,.29,k*.095,'#ffffff2b')
    c.restore()
   }
   c.restore()
  }
  oval(0,0,.255,.255,0,'#582328')
  for(let i=0;i<105;i++){
   const a=i*2.4,d=.025*Math.sqrt(i)
   oval(d*Math.cos(a),d*Math.sin(a),.024,.024,0,i<40?'#2a192a':i<77?'#ee770a':'#ffe052')
  }
  c.restore()
 }
 for(let i=0;i<128;i++)flower(random()*1800,random()*900,12+random()*38,i%6,7)
 for(const args of [
 [50,265,185,3,13],[320,120,165,1,19],[540,245,143,5,9],[825,105,143,4,11],
 [1100,170,170,0,8],[1430,200,142,2,14],[1750,145,207,1,16],
 [120,685,208,2,14],[370,454,178,4,10],[660,535,173,0,8],[824,352,93,2,13],
 [1005,479,152,1,18],[1290,475,172,3,12],[1620,522,204,5,9],
 [410,841,138,3,11],[696,855,131,1,16],[895,719,112,3,10],[1140,800,171,2,14],
 [1420,750,133,4,9],[1750,880,146,0,8]])flower(...args)
}
garden(demo.getContext('2d'))
let source=demo,stream,frame
const ctx=original.getContext('2d'),out=cat.getContext('2d')
const small=document.createElement('canvas'),sc=small.getContext('2d',{willReadFrequently:true})
function resize(){
 let scale=Math.min(devicePixelRatio,2,1920/view.clientWidth)
 original.width=cat.width=view.clientWidth*scale
 original.height=cat.height=view.clientHeight*scale
 small.width=Math.round(original.width/scale*.55);small.height=Math.round(original.height/scale*.55)
 render()
}
function render(){
 if(source===video&&video.readyState<2)return
 const w=original.width,h=original.height,sw=source.videoWidth||source.width,sh=source.videoHeight||source.height
 const k=Math.max(w/sw,h/sh)
 ctx.save()
 if(source===video&&mirrorVideo){ctx.translate(w,0);ctx.scale(-1,1)}
 ctx.drawImage(source,(w-sw*k)/2,(h-sh*k)/2,sw*k,sh*k)
 ctx.restore()
 sc.drawImage(original,0,0,small.width,small.height)
 let pixels=sc.getImageData(0,0,small.width,small.height),d=pixels.data
 for(let i=0;i<d.length;i+=4){
  const r=d[i],g=d[i+1],b=d[i+2],l=.28*r+.6*g+.12*b
  const light=l+.53*l*(1-l/255),blue=(b-(r+g)*.5)*.42+Math.max(0,105-l)*.48
  d[i]=light-blue*.66-10;d[i+1]=light+5;d[i+2]=light+blue*1.25
 }
 sc.putImageData(pixels,0,0)
 out.filter='blur('+Math.max(1,w/850)+'px)'
 out.drawImage(small,-2,-2,w+4,h+4)
}
new ResizeObserver(resize).observe(view)
split.oninput=()=>{
 cat.style.clipPath='inset(0 0 0 '+split.value+'%)'
 $('#line').style.left=split.value+'%'
 $('.tag').hidden=split.value<32
 $('.right').hidden=split.value>68
}
split.oninput()
$('#about').onclick=()=>$('dialog').showModal()
$('#expand').onclick=async()=>{
 if(document.fullscreenElement)return document.exitFullscreen()
 try{await view.requestFullscreen()}catch{view.classList.toggle('large')}
}
document.onkeydown=e=>{if(e.key==='Escape')view.classList.remove('large')}
const start=$('#start'),error=$('#error'),file=$('#file')
let mirrorVideo=false
const startLabel='Porneste camera'
const flip=$('#flip')
let session=0
function release(){
 cancelAnimationFrame(frame)
 stream?.getTracks().forEach(t=>{t.onended=null;t.stop()})
 stream=null;video.srcObject=null
}
function stop(){
 session++
 release()
 flip.hidden=true
 source=demo;render()
 $('#start span').textContent=startLabel
}
function fail(msg){error.textContent=msg;error.hidden=false}
async function connect(direction,strict,id){
 const facingMode=strict?{exact:direction}:{ideal:direction}
 const next=await navigator.mediaDevices.getUserMedia({video:{facingMode,width:{ideal:1280}},audio:false})
 if(id!==session){next.getTracks().forEach(t=>t.stop());return}
 stream=next
 const track=stream.getVideoTracks()[0]
 mirrorVideo=(track.getSettings().facingMode||direction)==='user'
 track.onended=stop
 video.srcObject=stream
 await video.play()
 if(id!==session)return
 source=video
 $('#start span').textContent='Opreste camera'
 flip.title=mirrorVideo?'Foloseste camera din spate':'Foloseste camera selfie'
 flip.setAttribute('aria-label',flip.title)
 flip.hidden=false
 let last=-1
 function loop(){
  if(video.currentTime!==last){render();last=video.currentTime}
  frame=requestAnimationFrame(loop)
 }
 loop()
}
async function openCamera(switching){
 error.hidden=true
 if(!navigator.mediaDevices?.getUserMedia)return fail('Camera necesita HTTPS sau localhost si un browser compatibil.')
 const id=++session
 const previous=mirrorVideo?'user':'environment'
 const target=switching&&!mirrorVideo?'user':'environment'
 const controls=document.querySelectorAll('.row button,#flip')
 controls.forEach(b=>b.disabled=true)
 release()
 try{
  try{await connect(target,switching,id)}
  catch(e){
   if(id!==session||!switching||e.name==='NotAllowedError')throw e
   release()
   await connect(previous,false,id)
   if(id===session)fail('Cealalta camera nu este disponibila.')
  }
 }catch(e){
  if(id!==session)return
  if(stream||switching)stop()
  fail(e.name==='NotAllowedError'?'Permite accesul la camera din setarile browserului sau incarca o poza.':'Camera nu este disponibila. Incearca din nou sau incarca o poza.')
 }finally{controls.forEach(b=>b.disabled=false)}
}
start.onclick=()=>stream?stop():openCamera(false)
flip.onclick=()=>openCamera(true)
$('#upload').onclick=()=>file.click()
file.onchange=async()=>{
 if(!file.files.length)return
 const img=new Image()
 img.src=URL.createObjectURL(file.files[0]);file.value=''
 try{await img.decode();stop();source=img;render();error.hidden=true}
 catch{fail('Nu pot deschide poza. Incearca un fisier JPG sau PNG.')}
 finally{URL.revokeObjectURL(img.src)}
}
window.addEventListener('pagehide',stop)
