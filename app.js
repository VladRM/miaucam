const $=s=>document.querySelector(s)
const view=$('#view'), original=$('canvas'), animal=$('#animal'), video=$('video'), split=$('#split')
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
const ctx=original.getContext('2d'),out=animal.getContext('2d')
const small=document.createElement('canvas'),sc=small.getContext('2d',{willReadFrequently:true})
const visionProfiles = {
 cat: { label: 'Cat vision', color: 0.62, lowLightGain: 2.45, blur: 1.55 },
 dog: { label: 'Dog vision', color: 0.9, lowLightGain: 1.8, blur: 1.15 }
}
let species = 'cat'
let adaptationSource, lastAdaptationTime, lowLight = 0

function estimateLowLight(pixels) {
 let brightness = 0
 let count = 0
 const stride = 4 * Math.max(1, Math.floor(pixels.length / (4 * 1800)))
 for (let i = 0; i < pixels.length; i += stride) {
  const luma = 0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2]
  // Cap bright samples so a lamp or screen doesn't dominate a dark scene.
  brightness += Math.min(luma, 150)
  count++
 }
 const darkness = Math.max(0, Math.min(1, (115 - brightness / count) / 93))
 return darkness * darkness * (3 - 2 * darkness)
}

function applyAnimalVision(pixels, profile, now) {
 const target = estimateLowLight(pixels)
 if (source !== video || source !== adaptationSource) {
  lowLight = target
 } else {
  const elapsed = Math.max(0, now - lastAdaptationTime)
  lowLight += (target - lowLight) * (1 - Math.exp(-elapsed / 650))
 }
 adaptationSource = source
 lastAdaptationTime = now

 const gain = profile.lowLightGain * lowLight
 const color = profile.color * (1 - 0.85 * lowLight)
 for (let i = 0; i < pixels.length; i += 4) {
  const red = pixels[i], green = pixels[i + 1], blue = pixels[i + 2]
  const luma = 0.2126 * red + 0.7152 * green + 0.0722 * blue
  const headroom = 1 - luma / 255
  const light = luma * (1 + gain * headroom * headroom)
  const blueYellow = (blue - 0.5 * (red + green)) * color
  const yellowRed = blueYellow > 0 ? 0.23 : 0.13
  pixels[i] = light - yellowRed * blueYellow
  pixels[i + 1] = light - 0.19 * blueYellow
  pixels[i + 2] = light + 0.9 * blueYellow
 }
}

function resize(){
 if (!view.clientWidth || !view.clientHeight) return
 const scale = Math.min(devicePixelRatio, 2, 1920 / view.clientWidth)
 original.width = animal.width = view.clientWidth * scale
 original.height = animal.height = view.clientHeight * scale
 small.width = Math.max(1, Math.round(view.clientWidth * 0.55))
 small.height = Math.max(1, Math.round(view.clientHeight * 0.55))
 render()
}

function render(){
 if (source === video && video.readyState < 2) return
 const w = original.width, h = original.height
 const sw = source.videoWidth || source.naturalWidth || source.width
 const sh = source.videoHeight || source.naturalHeight || source.height
 const scale = Math.max(w / sw, h / sh)
 ctx.fillStyle = '#000'
 ctx.fillRect(0, 0, w, h)
 ctx.save()
 if (source === video && mirrorVideo) {
  ctx.translate(w, 0)
  ctx.scale(-1, 1)
 }
 ctx.drawImage(source, (w - sw * scale) / 2, (h - sh * scale) / 2, sw * scale, sh * scale)
 ctx.restore()

 const profile = visionProfiles[species]
 sc.drawImage(original, 0, 0, small.width, small.height)
 const pixels = sc.getImageData(0, 0, small.width, small.height)
 applyAnimalVision(pixels.data, profile, performance.now())
 sc.putImageData(pixels, 0, 0)
 out.filter = 'blur(' + Math.max(1, w / 850) * profile.blur + 'px)'
 const padding = Math.ceil(Math.max(1, w / 850) * profile.blur * 3)
 out.drawImage(small, -padding, -padding, w + 2 * padding, h + 2 * padding)
}
new ResizeObserver(resize).observe(view)

const humanButton = $('#human-mode')
const animalButton = $('#animal-mode')
const compareButton = $('#compare-mode')
const divider = $('#line')
let viewMode = 'compare'

function updateSplit() {
 animal.style.clipPath = viewMode === 'compare' ? 'inset(0 0 0 ' + split.value + '%)' : ''
 divider.style.left = split.value + '%'
}
function setViewMode(mode) {
 viewMode = mode
 const comparing = mode === 'compare'
 animal.hidden = mode === 'human'
 split.hidden = divider.hidden = !comparing
 compareButton.hidden = comparing
 humanButton.setAttribute('aria-pressed', mode === 'human')
 animalButton.setAttribute('aria-pressed', mode === 'animal')
 updateSplit()
}
split.addEventListener('input', updateSplit)
humanButton.addEventListener('click', () => setViewMode('human'))
animalButton.addEventListener('click', () => setViewMode('animal'))
compareButton.addEventListener('click', () => {
 setViewMode('compare')
 split.focus({ preventScroll: true })
})
$('#species').addEventListener('change', ({target}) => {
 species = target.value
 $('#animal-label').textContent = visionProfiles[species].label
 render()
})
setViewMode('compare')
$('#about').onclick=()=>$('dialog').showModal()
$('#expand').onclick=async()=>{
 if(document.fullscreenElement)return document.exitFullscreen()
 try{await view.requestFullscreen()}catch{view.classList.toggle('large')}
}
document.onkeydown=e=>{if(e.key==='Escape')view.classList.remove('large')}
const start=$('#start'),error=$('#error'),file=$('#file')
let mirrorVideo=false
const startLabel='Start camera'
const flip=$('#flip')
let session=0
function release(){
 cancelAnimationFrame(frame)
 stream?.getTracks().forEach(t=>{t.onended=null;t.stop()})
 stream=null;video.srcObject=null
 adaptationSource=undefined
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
 $('#start span').textContent='Stop camera'
 flip.title=mirrorVideo?'Switch to rear camera':'Switch to selfie camera'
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
 if(!navigator.mediaDevices?.getUserMedia)return fail('Camera access requires HTTPS or localhost and a compatible browser.')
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
   if(id===session)fail('The other camera is unavailable.')
  }
 }catch(e){
  if(id!==session)return
  if(stream||switching)stop()
  fail(e.name==='NotAllowedError'?'Allow camera access in your browser settings or upload a photo.':'The camera is unavailable. Try again or upload a photo.')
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
 catch{fail('Could not open the photo. Try a JPG or PNG file.')}
 finally{URL.revokeObjectURL(img.src)}
}
window.addEventListener('pagehide',stop)
