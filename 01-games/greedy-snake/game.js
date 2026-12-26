const $=id=>document.getElementById(id)
const canvas=document.querySelector('canvas'), c=canvas.getContext('2d')
const ink='#30243c'
let game=new Snake(), state='ready', timer, audio, muted=false, record=0
try{record=Number(localStorage.greedyBest)||0}catch{}
function box(x,y,w,h,r,color){
  c.fillStyle=color
  c.beginPath()
  c.roundRect(x,y,w,h,r)
  c.fill()
}
function dot(x,y,r,color){box(x-r,y-r,r*2,r*2,r,color)}
function draw(){
  for(let i=0;i<384;i++){
    const x=i%24,y=Math.floor(i/24)
    box(x*40,y*40,40,40,0,(x+y)%2?'#afe0b1':'#b9e8ba')
    if(i%47===3||i%67===7){
      box(x*40+14,y*40+19,4,7,2,'#89c893')
      box(x*40+21,y*40+15,4,8,2,'#89c893')
    }
  }
  if(game.food){
    c.save()
    c.translate(...game.food.map(n=>n*40+20))
    box(-17,-8,34,30,14,'#579e7644')
    box(-2,-22,5,12,2,ink)
    box(2,-23,14,9,4,ink)
    box(4,-21,10,5,2,'#82dc44')
    box(-19,-13,38,33,15,ink)
    box(-15,-9,30,25,11,'#eb4159')
    box(-14,-9,27,19,9,'#ff695b')
    dot(-8,-3,3,'white')
    c.restore()
  }
  // Draw the outline first so neighboring sections connect cleanly.
  for(const [r,color,offset] of [[19,'#427b6855',5],[19,ink,0],[15,'#61c844',0]]){
    game.body.forEach(([i,j],k)=>{
      const x=i*40+20,y=j*40+20+offset
      dot(x,y,r,color)
      if(!k)return
      const [a,b]=game.body[k-1]
      if(Math.abs(i-a)+Math.abs(j-b)===1)
        box(Math.min(i,a)*40+20-r,Math.min(j,b)*40+20-r+offset,2*r+40*Math.abs(i-a),2*r+40*Math.abs(j-b),r,color)
    })
  }
  game.body.forEach(([i,j],k)=>{
    if(k)dot(i*40+18,j*40+16,7,k%2?'#99e84d':'#b6f361')
  })
  c.save()
  c.translate(...game.body[0].map(n=>n*40+20))
  c.rotate(Math.atan2(game.dir[1],game.dir[0]))
  box(16,-3,18,6,3,'#ed4164')
  box(30,-6,6,12,3,'#ed4164')
  box(-24,-25,49,50,19,ink)
  box(-20,-21,41,42,16,'#a4ec49')
  for(const y of [-13,13]){
    dot(3,y,10,ink);dot(3,y,7,'white');dot(6,y,4,ink)
    dot(15,y/2,2,ink)
  }
  c.restore()
  if(!['ready','running'].includes(state))box(0,0,960,640,0,'#fff8de99')
  $('score').textContent=String(game.score).padStart(3,'0')
  $('best').textContent=String(record).padStart(3,'0')
}
function beep(f){
  if(!audio||muted)return
  const tone=audio.createOscillator(), gain=audio.createGain()
  tone.frequency.value=f
  tone.frequency.exponentialRampToValueAtTime(f>300?950:55,audio.currentTime+.14)
  tone.connect(gain).connect(audio.destination)
  gain.gain.value=.09
  gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.16)
  tone.start();tone.stop(audio.currentTime+.17)
}
function schedule(){timer=setTimeout(tick,Math.max(84,184-game.score*4))}
function tick(){
  const result=game.step()
  if(game.score>record){
    record=game.score
    try{localStorage.greedyBest=record}catch{}
  }
  if(result==='lost'||result==='won'){
    beep(result==='lost'?170:650)
    return change(result)
  }
  if(result==='eat')beep(480)
  draw()
  schedule()
}
function change(next){
  clearTimeout(timer)
  state=next
  $('action').hidden=state==='running'
  $('action').textContent=state==='paused'?'▶ RESUME':'▶ PLAY AGAIN'
  $('message').textContent=({paused:'Paused',lost:'You bit your tail!',won:'Board cleared!'})[state]||''
  $('icon').setAttribute('d',state==='running'?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3v18l14-9Z')
  $('pause').setAttribute('aria-label',state==='running'?'Pause':'Play')
  draw()
  if(state==='running')schedule()
}
function toggle(){
  if(state==='running')return change('paused')
  if(state!=='paused')game=new Snake()
  try{audio??=new AudioContext();audio.resume()}catch{}
  change('running')
}
$('action').onclick=$('pause').onclick=toggle
$('sound').onclick=()=>{
  muted=!muted
  $('waves').setAttribute('d',muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8M19 5q7 7 0 14')
  $('sound').setAttribute('aria-label',muted?'Enable sound':'Mute sound')
  if(!muted)beep(450)
}
function steer(x,y){
  if(state==='ready')toggle()
  if(state==='running')game.turn(x,y)
}
const keys={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0]}
Object.assign(keys,{w:keys.arrowup,s:keys.arrowdown,a:keys.arrowleft,d:keys.arrowright})
window.onkeydown=e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  const dir=keys[e.key.toLowerCase()]
  if(!dir&&e.code!=='Space')return
  e.preventDefault()
  if(!e.repeat)dir?steer(...dir):toggle()
}
let start
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);start=e}
canvas.onpointermove=e=>{
  if(start?.pointerId!==e.pointerId)return
  const x=e.clientX-start.clientX,y=e.clientY-start.clientY
  if(Math.max(Math.abs(x),Math.abs(y))<14)return
  Math.abs(x)>Math.abs(y)?steer(Math.sign(x),0):steer(0,Math.sign(y))
  start=e
}
canvas.onlostpointercapture=()=>start=null
document.onvisibilitychange=()=>{if(document.hidden&&state==='running')change('paused')}
draw()
