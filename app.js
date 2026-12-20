const $=s=>document.querySelector(s)
const view=$('#view'), original=$('canvas'), cat=$('#cat'), video=$('video'), split=$('#split')
const demo=document.createElement('canvas')
demo.width=1800;demo.height=900
function landscape(c){
 let seed=5
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function gradient(y,end,...colors){
  const g=c.createLinearGradient(0,y,0,end)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  return g
 }
 function shape(color,points){
  c.fillStyle=color;c.beginPath()
  points.forEach(([x,y])=>c.lineTo(x,y));c.fill()
 }
 c.fillStyle=gradient(0,540,'#e95745','#ff9c59','#ffde87');c.fillRect(0,0,1800,900)
 c.fillStyle='#fff4ae';c.beginPath();c.arc(725,325,124,0,7);c.fill()
 for(let i=0;i<36;i++){
  const x=rand()*1800,y=70+rand()*300
  shape('#ffe99940',[[x,y],[x+rand()*290,y-6],[x+330,y]])
 }
 for(let [x,y,s] of [[880,203,21],[963,169,16],[1000,213,11],[835,167,10],[1090,244,9]]){
  c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#522d36';c.beginPath();c.moveTo(-1,-.4);c.quadraticCurveTo(-.3,-.4,0,0);c.quadraticCurveTo(.4,-.54,1,-.45);c.quadraticCurveTo(.35,-.3,0,.24);c.fill();c.restore()
 }
 function pine(x,y,h,color){
  c.fillStyle=color;c.fillRect(x-h*.014,y-h,h*.028,h)
  for(let i=1;i<=16;i++){
   let t=i/19,w=h*(.02+t*.17)*(.65+.45*rand()),b=y-h+t*h
   shape(color,[[x,b-h*.14],[x-w,b+h*.05],[x-w*.4,b+h*.033],[x,b+h*.075],[x+w,b+h*.04]])
  }
 }
 function ridge(color,ys,trees=0){
  let pts=[[0,610]],noise=0
  for(let x=0;x<1800;x+=2){
   let a=x/1800*(ys.length-1),i=Math.floor(a)
   noise=noise*.95+rand()*6-3
   let y=ys[i]+(a-i)*(ys[i+1]-ys[i])+noise
   pts.push([x,y])
   if(trees&&rand()<.38)pine(x,y+5,10+rand()*trees,color)
  }
  shape(color,[...pts,[1800,610]])
 }
 ridge('#e97d51',[210,305,228,380,316,413,360,260,307,196,275,150])
 ridge('#bf5150',[350,290,360,410,460,431,390,367,290,345,295])
 ridge('#893950',[290,370,409,470,510,475,444,400,320],22)
 ridge('#4b3047',[365,420,495,530,557,532,490,450,416,330],52)
 c.fillStyle=gradient(580,900,'#ffb35f','#ec6050','#792f51');c.fillRect(0,580,1800,320)
 c.globalAlpha=.6
 for(let y=580;y<900;y+=2)c.drawImage(demo,0,578-(y-580)*.9,1800,2,(rand()-.5)*35,y,1800,2)
 c.globalAlpha=1
 for(let i=0;i<1100;i++){
  let x=rand()*1800,y=580+rand()*320
  c.fillStyle=Math.abs(x-725)<rand()*160?'#ffe88b':'#ffb98560'
  c.fillRect(x,y,rand()*68,rand()*3)
 }
 for(let side=0;side<2;side++){
  c.save();if(side){c.translate(1800,0);c.scale(-1,1)}
  let ink='#201f32'
  shape(ink,[[0,515],[480,629],[240,668],[0,700]])
  for(let x=0;x<455;x+=7)pine(x,540+x*.2,30+rand()*(455-x)*.55,ink)
  shape('#121924',[[0,590],[300,757],[665,900],[0,900]])
  for(let x=0;x<540;x+=19)pine(x,670+x*.45,50+rand()*(550-x)*.75,'#121924')
  pine(side?272:207,790,side?585:650,'#121924')
  c.restore()
 }
}
landscape(demo.getContext('2d'))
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
function stop(){
 cancelAnimationFrame(frame)
 stream?.getTracks().forEach(t=>t.stop())
 stream=null;video.srcObject=null;source=demo;render()
 $('#start span').textContent='Porneste camera'
}
function fail(msg){error.textContent=msg;error.hidden=false}
start.onclick=async()=>{
 error.hidden=true
 if(stream)return stop()
 if(!navigator.mediaDevices?.getUserMedia)return fail('Camera necesita HTTPS sau localhost si un browser compatibil.')
 start.disabled=$('#upload').disabled=true
 try{
  stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false})
  mirrorVideo=stream.getVideoTracks()[0].getSettings().facingMode==='user'
  video.srcObject=stream
  await video.play()
  stream.getVideoTracks()[0].onended=stop
  source=video
  $('#start span').textContent='Opreste camera'
  let last=-1
  function loop(){
   if(video.currentTime!==last){render();last=video.currentTime}
   frame=requestAnimationFrame(loop)
  }
  loop()
 }catch(e){
  if(stream)stop()
  fail(e.name==='NotAllowedError'?'Permite accesul la camera din setarile browserului sau incarca o poza.':'Camera nu este disponibila. Incearca din nou sau incarca o poza.')
 }finally{start.disabled=$('#upload').disabled=false}
}
$('#upload').onclick=()=>file.click()
file.onchange=async()=>{
 if(!file.files.length)return
 const img=new Image()
 img.src=URL.createObjectURL(file.files[0]);file.value=''
 try{await img.decode();stop();source=img;render();error.hidden=true}
 catch{fail('Nu pot deschide poza. Incearca un fisier JPG sau PNG.')}
 finally{URL.revokeObjectURL(img.src)}
}
window.addEventListener('pagehide',()=>{if(stream)stop()})
