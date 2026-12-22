import * as T from './three.js'
import {wildlife} from './wildlife.js'
import {crestLift,takeoff,clampX,gradient,attitude,addMove,trickName} from './flight.js'
import {ocean,swell,course,tube,crest} from './ocean.js'
import {surfer} from './rider.js'
import {spray} from './spray.js'
const $=id=>document.getElementById(id), body=document.body
const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.05,1300)
const gl=$('surf').getContext('webgl2',{antialias:true,powerPreference:'high-performance'})
if(!gl){
 $('ui').innerHTML='<main><h1>RIPTIDE</h1><p>Для игры нужен WebGL 2. Открой страницу в браузере с аппаратным ускорением.</p></main>'
 throw new Error('WebGL 2 unavailable')
}
const render=new T.WebGLRenderer({canvas:$('surf'),context:gl,antialias:true,powerPreference:'high-performance'})
let quality=1
function resize(){
 cam.aspect=innerWidth/innerHeight
 cam.fov=cam.aspect<1?66:54
 cam.updateProjectionMatrix()
 render.setPixelRatio(quality*Math.min(devicePixelRatio,1.65,Math.sqrt(3500000/(innerWidth*innerHeight))))
 render.setSize(innerWidth,innerHeight,false)
}
resize();onresize=resize
const pod=wildlife(scene),uniforms=ocean(scene),{actor,trick,pose}=surfer(scene),foam=spray(scene)
const light=new T.DirectionalLight(0xffe2ae,3.45)
light.position.set(3,4,-6);scene.add(light,new T.HemisphereLight(0xfff4ea,0x74b9e2,2.05))
const rim=new T.DirectionalLight(0xffd5a7,1.23);rim.position.set(-4,4,2);scene.add(rim)
const V=()=>new T.Vector3(),{PI,sin,cos,abs,min,max,exp,round}=Math,clamp=T.MathUtils.clamp,damp=T.MathUtils.damp
const p=V(),side=V(),forward=V(),normal=V(),matrix=new T.Matrix4(),rot=new T.Quaternion()
let mode='menu',t=0,d=0,x=-.75,vx=0,speed=10,steer=.15,air=0,lastJump=-10,buffer=0,land=0,score=0,remain=60,said=0,record=0,carve=0,lastSign=0
let free=true,jumpPlan=null,queued=[],crossings=0,camSide=1,runTime=0,autoStep=0,landText='',lastLanding=null
try{record=+localStorage.riptideRushRecord||0}catch{}
function best(){$('best').textContent='Рекорд  '+record.toLocaleString('ru')+' очк.'}
best()
let charge=48,thrust=0,jet=0,combo=1,chain=0,previous=''
let clean=0,miss=0,inside=0,stumble=0,bestCombo=1,trav=0,fold=0,branch=false,announced=false
const goals=['Сальто с вращением','30 м в трубе','Связка ×5']
const done=new Set()
let goalTimer=0,goalName='',laneCenter=-1.58,laneSize=1.34
function achieve(index){
 if(free||mode!=='play'||done.has(index))return
 done.add(index)
 score+=500;goalTimer=t+2.15;goalName='✓  '+goals[index]+'   +500'
 ping(865)
}
let ac,vol,filter
const smooth=a=>{a=clamp(a,0,1);return a*a*(3-2*a)}
function ping(freq){
 if(!ac||body.classList.contains('silent'))return
 const osc=ac.createOscillator(),g=ac.createGain(),now=ac.currentTime
 osc.type='sine';osc.frequency.setValueAtTime(freq,now);osc.frequency.exponentialRampToValueAtTime(freq*1.48,now+.105)
 g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.064,now+.015)
 g.gain.exponentialRampToValueAtTime(.0001,now+.36)
 osc.connect(g).connect(ac.destination);osc.start(now);osc.stop(now+.38)
}
function earn(id,title,points,energy){
 if(mode!=='play')return
 const repeat=previous===id&&chain>0
 combo=repeat?1:chain>0?min(5,combo+1):1
 bestCombo=max(combo,bestCombo)
 if(combo===5)achieve(2)
 previous=id;chain=5.5
 const won=round(points*combo*(remain<=10?2:1))
 score+=won;charge=min(100,charge+energy)
 say(title+'   +'+won.toLocaleString('ru'))
 ping(320*2**(combo/7))
}
function resetCourse(){
 course.start=d;course.open=free?0:1
 charge=48;thrust=jet=0;combo=bestCombo=1;chain=0;previous=''
 jumpPlan=null;queued=[];crossings=runTime=autoStep=0;camSide=1;landText='';lastLanding=null;clean=miss=inside=stumble=trav=fold=0;branch=announced=false
 speed=12.5;x=-1.15;vx=steer=air=land=buffer=0;lastJump=t-2;lastSign=carve=0
 for(const v of uniforms.track.value)v.set(0,0)
}
function sound(){
 if(!ac){
   ac=new AudioContext()
   const buf=ac.createBuffer(2,ac.sampleRate*5,ac.sampleRate)
   for(let c=0;c<2;c++){let a=buf.getChannelData(c);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
   const s=ac.createBufferSource();s.buffer=buf;s.loop=true
   vol=ac.createGain();vol.gain.value=0;filter=ac.createBiquadFilter();filter.type='lowpass'
   s.connect(filter).connect(vol).connect(ac.destination);s.start()
 }
 body.classList.toggle('silent')
 if(!body.classList.contains('silent'))ac.resume()
 else vol.gain.setTargetAtTime(0,ac.currentTime,.08)
}
function say(msg){
 $('msg').textContent=msg; $('msg').classList.toggle('long',msg.length>19);said=t+1.2
 $('msg').animate([{opacity:0,scale:'.83'},{opacity:1,scale:'1.06',offset:.14},{opacity:1,scale:'1',offset:.74},{opacity:0,scale:'1'}],{duration:1170})
}
function menu(type){
 if(type==='menu'&&mode!=='menu'){air=stumble=land=thrust=jet=0;jumpPlan=null;vx=0;x=-.97}
 if(type==='demo')resetCourse()
 if(type==='pause'&&vol)vol.gain.setTargetAtTime(0,ac.currentTime,.09)
 mode=type
 const paused=type==='pause',over=type==='over',play=type==='play'
 body.classList.toggle('playing',play)
 body.classList.toggle('cinema',type==='demo')
 $('pause').hidden=$('hud').hidden=!play
 $('modes').hidden=paused
 $('free').setAttribute('aria-pressed',String(free))
 $('timed').setAttribute('aria-pressed',String(!free))
 $('label').textContent=paused?'Заезд на паузе':over?'Заезд завершён':free?'Свободное катание':'Фристайл  /  60 секунд'
 $('title').textContent=paused?'ПАУЗА':over?score.toLocaleString('ru')+' ОЧК.':'RIPTIDE'
 $('desc').textContent=paused?(free?'Перелётов через гребень  ·  '+crossings:'Осталось '+Math.ceil(remain)+' сек.'):over?'Цели '+done.size+'/3   ·   Связка ×'+bestCombo+'   ·   Рекорд '+record.toLocaleString('ru'):free?'Держи → к гребню. Волна сама подбросит доску.':'Пройди трубу и собери связку ×5 за минуту.'
 $('action').textContent=paused?'Продолжить':over?'Ещё заезд':free?'Кататься':'Начать заезд'
 $('best').textContent=free?'Без таймера':'Рекорд  '+record.toLocaleString('ru')+' очк.'
 $('watch').textContent=paused?'В меню':'Смотреть'
 for(const k in keys)keys[k]=false
}
function start(){
 if(mode!=='pause'){
   score=0;remain=60;done.clear();goalTimer=0;resetCourse()
   say('К гребню  →')
 }
 menu('play')
}
const keys={}
function pause(){if(mode==='play')menu('pause');else if(mode==='pause')start()}
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})}
$('audio').onclick=sound;$('full').onclick=fullscreen;$('go').onclick=start;$('pause').onclick=pause
$('free').onclick=()=>{free=true;menu('menu')}
$('timed').onclick=()=>{free=false;menu('menu')}
$('demo').onclick=()=>menu(mode==='pause'?'menu':'demo')
function move(key){
 if(mode!=='play'||stumble)return
 if(air){
    if(addMove(jumpPlan,key,air))ping(510)
    else if(key!=='grab')say('Мало высоты')
 }else if(tube(d)>.36){
    say('Держись в трубе')
 }else{
    if(t>=buffer)queued=[]
    if(key||buffer>t)queued.push(key||'back')
    buffer=t+.32
 }
}
function jump(){move(air?'back':null)}
function boost(){
 if(mode!=='play'||thrust>0||stumble)return
 if(charge<35){say('Заработай разгон');return}
 charge-=35;thrust=1.68;ping(182)
}
onkeydown=e=>{
 if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
 if(e.repeat)return
 if(e.code==='Enter'&&e.target.tagName==='BUTTON')return
 keys[e.code]=true
 if(['ArrowDown','KeyZ','KeyS'].includes(e.code))move('grab')
 if(e.code==='KeyX')move('front')
 if(e.code==='KeyC')move('roll')
 if(e.code==='KeyB')move('back')
 if(['ArrowUp','ShiftLeft','ShiftRight','KeyW'].includes(e.code))boost()
 if(e.code==='KeyF')fullscreen()
 if(e.code==='KeyM')sound()
 if(e.code==='KeyP'||e.code==='Escape')mode==='demo'?menu('menu'):pause()
 if(e.code==='KeyH'&&mode!=='play'&&mode!=='pause')menu(mode==='demo'?'menu':'demo')
 if(e.code==='Space'||e.code==='Enter')mode==='play'?jump():start()
}
onkeyup=e=>keys[e.code]=false
onblur=()=>{for(let k in keys)keys[k]=false;if(mode==='play')menu('pause')}
$('surf').onpointerdown=()=>{if(mode==='demo')menu('menu')}
for(const [id,k] of [['L','ArrowLeft'],['R','ArrowRight'],['J','Space'],['B','ArrowUp'],['front','front'],['roll','roll'],['grab','grab']]){
 const el=$(id)
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys[k]=true;if(id==='J')jump();if(id==='B')boost();if(id.length>1)move(k)}
 el.onlostpointercapture=()=>keys[k]=false
}
menu('menu')
const aim=V()
const trail=uniforms.track.value
let lastTrail=0
function frame(dt){
 const auto=mode!=='play',wide=cam.aspect>1.17,home=mode==='menu'||mode==='over',demo=mode==='demo'
 t+=dt
 if(!home)runTime+=dt
 d+=speed*dt
 if(!home)trav=d-course.start
 const phase=trav%196
 const peak=crest(d,t)
 const demoTime=runTime%16
 const beat=demoTime%4
 const autoDir=demoTime<4||demoTime>=8&&demoTime<12?1:-1
 const want=autoDir>0?peak-4.18:peak+4.94
 if(demo&&beat>1.18&&beat<1.29&&thrust<=0)thrust=1.38
 thrust=max(0,thrust-dt)
 jet=damp(jet,thrust>0?1:0,thrust>0?6:3,dt)
 stumble=max(0,stumble-dt)
 chain=max(0,chain-dt)
 if(!chain)combo=1
 // Stay on the open shoulder if the surfer is outside the timed tube entry.
 if(phase<35)branch=false
 if(phase>44&&phase<88&&(air||x>.58||x< -3.9))branch=true
 laneCenter=-1.54+.78*sin((phase-82)*.121+Math.floor(trav/196)*2)
 laneSize=max(.96,1.36-.09*Math.floor(trav/196))
 course.open=damp(course.open,free||home||branch||demo?0:1,10,dt)
 const wall=tube(d)
 fold=damp(fold,max(wall,tube(d+12),tube(d-8)),9,dt)
 uniforms.course.value.set(course.start,course.open);uniforms.boost.value=jet
 let input=Number(keys.KeyD||keys.ArrowRight||false)-Number(keys.KeyA||keys.ArrowLeft||false)
 if(home)input=clamp((peak-3.44+1.34*sin(t*1.63)-x)*1.31-vx*.14,-1,1)
 if(demo)input=beat<1.38?clamp((want-x)*1.45-vx*.118,-1,1):beat<2.16?autoDir:0
 if(stumble>0)input=clamp((-1.48-x)*1.64,-1,1)
 steer=damp(steer,input,11.2,dt)
 let hit=false
 if(!air){
  const slope=gradient(x,d,t)
  const current=wall>.32?-.89*wall:-clamp(slope*.7,-.88,.88)
  vx=damp(vx,steer*(7.65+jet*1.22)+current,7.8,dt)
  // Soft outer limits leave flat water beyond both shoulders.
  if((x< -8.5&&vx<0)||(x>14&&vx>0))vx*=exp(-dt*12)
  const left=wall>.3?-3.25:-9.6,right=wall>.3?1.25:15.1
  x=clamp(x+vx*dt,left,right)
  if(x===left||x===right)vx=0
  const cruise=(home?12.4:13.9)+jet*10.5+wall*1.55+(remain<10&&!auto&&!free?2.4:0)
  speed=clamp(speed+dt*(1.78*(cruise-speed)-vx*clamp(slope,-1.4,1.4)*1.09+abs(vx)*.26),8,28)
  if(stumble>0)speed=damp(speed,8,7,dt)
  if(!auto&&!stumble&&abs(vx)>2.8&&lastSign!==Math.sign(vx)){
    if(lastSign&&abs(x-carve)>1.84){
      earn('cut',vx<0?'Катбэк':'Карв',abs(x-carve)*32,16)
      speed=min(28,speed+1.67)
    }
    carve=x;lastSign=Math.sign(vx)
  }
  const launchNow=demo&&beat>=1.855&&beat<2.09&&autoStep<=Math.floor(runTime/4)
  const manual=!auto&&t<buffer
  const lift=!auto&&!manual&&wall<.08?crestLift(x,vx,speed,d,t):0
  if((manual||launchNow||lift)&&!stumble&&wall<.36&&t-lastJump>.38){
    if(phase>37&&phase<94)branch=true
    buffer=0;lastJump=t;air=.0001
    jumpPlan=takeoff(x,vx,input,speed,d,t,jet,lift)
    if(launchNow){
      autoStep=Math.floor(runTime/4)
      const kind=['back','front','roll','back'][autoStep%4]
      addMove(jumpPlan,kind,.14)
      if(autoStep%4===1||autoStep%4===2)addMove(jumpPlan,'grab',.16)
      if(autoStep%4===3)addMove(jumpPlan,'back',.27)
      if(autoStep%4===0||autoStep%4===2){
        addMove(jumpPlan,'spin',.12);jumpPlan.spinDir=autoDir
      }
      autoStep++
    }else{
      if(manual)for(const m of queued)addMove(jumpPlan,m,.015)
      ping(235)
    }
    queued=[]
  }
 }
 if(air){
  const a=jumpPlan
  air+=dt
  // Holding a turn across the lip shouldn't force an aerial rotation.
  if(input!==a.dir)a.armed=true
  if(!auto&&input&&(!a.natural||a.armed)){
    if(!a.spins.length&&air<a.duration*.48){
      a.spinDir=input;addMove(a,'spin',air)
    }else if(input===a.spinDir&&a.spins.length===1&&air/a.duration>.44&&a.duration>1.3)addMove(a,'spin',air)
  }
  x=a.at(air);vx=a.lateral*exp(-.48*air)
  const clearance=a.alt(air)-swell(x,0,d,t).y
  a.top=max(a.top,clearance)
  if((x-peak)*a.dir>=0&&clearance>.24)a.cross=true
  if(air>=a.duration||air>.09&&clearance<0){
    const cleared=a.cross&&a.offset>.16&&(x-peak)*a.dir>.31&&abs(x-a.x0)>1.45
    const name=trickName(a)
    if(cleared)crossings++
    if(a.moves.length&&a.spins.length)achieve(0)
    const reward=air*96+a.spins.length*175+a.moves.length*296+(a.grab>=0?138:0)+(cleared?380:0)
    landText=(cleared?'Перелёт · ':'')+name
    lastLanding={natural:a.natural,from:a.x0,to:x,peak,cleared,dir:a.dir,height:a.top,time:air,name}
    earn(landText,landText,reward,15+a.spins.length*5+a.moves.length*9+(cleared?12:0))
    hit=true;air=0;land=1;lastJump=t;lastSign=0
  }
 }
 if(!home){
   if(wall>.56&&!air){
     inside+=dt
     if(abs(x-laneCenter)<laneSize&&!stumble){
       clean+=speed*dt;miss=max(0,miss-dt*2)
       if(chain>0)chain=min(5.5,chain+dt*1.3)
     }else if(!stumble){
       miss+=dt
       if(miss>.56){
         if(!auto)say('Смыло!');combo=1;chain=clean=miss=0
         stumble=.84;hit=true;land=1;lastSign=0;thrust=0
       }
     }
   }else if(inside>0){
     if(clean>=30)achieve(1)
     if(clean>8)earn('tube','Труба '+round(clean)+' м',clean*10,45)
     clean=miss=inside=0
   }
 }
 land=max(0,land-2.6*dt)
 swell(x,0,d,t,p)
 side.copy(swell(x+.025,0,d,t)).sub(p).normalize()
 forward.copy(swell(x,.025,d,t)).sub(p).normalize()
 normal.crossVectors(forward,side).normalize()
 forward.addScaledVector(side,-vx/speed).normalize()
 side.crossVectors(normal,forward).normalize()
 matrix.makeBasis(side,normal,forward)
 rot.setFromRotationMatrix(matrix)
 const a=jumpPlan
 const jumpY=air?max(0,a.alt(air)-p.y):0
 const lift=smooth(jumpY/1.14)
 const arc=air?sin(PI*clamp(air/a.duration,0,1)):0
 const orient=air?attitude(a,air):{pitch:0,bank:0,spin:0,grab:0}
 if(air)rot.slerp(new T.Quaternion().setFromEuler(new T.Euler(.058*(a.vy-9.81*air),-Math.atan2(vx,speed),.1*a.spinDir)),lift)
 actor.quaternion.slerp(rot,1-exp(-dt*20))
 actor.position.copy(p);actor.position.y+=.056+jumpY
 trick.rotation.set(.04+.14*lift+orient.pitch,orient.spin,orient.bank-steer*.074+lift*sin(air*5.6)*.24+stumble*.36+orient.grab*.57,'YXZ')
 // Rotate the board and rider around the crouched centre of mass.
 trick.position.set(0,-.56,0).applyQuaternion(trick.quaternion);trick.position.y+=.56
 pose(steer,min(1,abs(steer)*.52+.18+land+lift*.78+fold*.65+jet*.4),lift,t,normal.x,orient.grab)
 while(d-lastTrail>=.5){lastTrail+=.5;trail.unshift(trail.pop());trail[0].set(p.x,air?0:1)}
 uniforms.rider.value.copy(actor.position);uniforms.time.value=t;uniforms.dist.value=d
 const splashes=pod(d,t,!home)
 foam(dt,d,t,speed,p,steer,!air,hit,$('surf').height,splashes)
 const shot=home&&wide
 const relNow=x-peak
 camSide=damp(camSide,home?1:-Math.tanh((relNow-vx*.12)/2.46),3.05,dt)
 const orbit=demo?.105*sin(runTime*1.32):.045*sin(.51*t)
 const nearPod=!home&&phase<41?smooth((41-phase)/9)*max(0,camSide):0
 const yaw=shot?.48+orbit:.395*camSide+orbit-steer*.083-.28*nearPod+arc*(demo?.22:.09)
 const distance=(shot?6.78:6.72)+(wide?0:.86)+.26*sin(t*.71)+jumpY*.21-jet*.39
 const cy=p.y+1.46+cos(t*1.7)*.1+jumpY*.52-.17*jet
 const cx=p.x-distance*sin(yaw)+vx*.095,cz=distance*cos(yaw)
 const rate=t<.1?120:6.4
 const tunnelX=clamp(p.x*.31-1.32,-1.93,-1.02)
 cam.position.x=damp(cam.position.x,T.MathUtils.lerp(cx,tunnelX,fold),rate,dt)
 cam.position.y=damp(cam.position.y,T.MathUtils.lerp(cy,1.49+p.y*.52,fold)-land*.22,rate,dt)
 cam.position.z=damp(cam.position.z,T.MathUtils.lerp(cz,5.18,fold),rate,dt)
  const camFloor=swell(cam.position.x,cam.position.z,d,t).y
 cam.position.y=max(cam.position.y,camFloor+.91)
 if(fold<.12){
   // Keep the line of sight clear as the camera crosses the crest.
   for(const ratio of [.36,.63]){
     const sample=swell(p.x+(cam.position.x-p.x)*ratio,cam.position.z*ratio,d,t).y
     cam.position.y=max(cam.position.y,(sample+.29-(p.y+jumpY+.68)*(1-ratio))/ratio)
   }
 }
 let look=new T.Vector3(p.x-(shot?1.9:wide?.42*camSide:.03)-nearPod*.68+vx*.07,p.y+(shot?.67:.84)+jumpY*.82+(wide?0:-.4)+fold*.29,-.14-fold*.65)
 if(t<.12)aim.copy(look)
 aim.lerp(look,1-exp(-dt*12));cam.lookAt(aim)
 cam.rotateZ(steer*(.056+.028*jet)+sin(.92*t)*.011+arc*(a?.spinDir||0)*.085+land*.027)
 cam.fov=damp(cam.fov,(cam.aspect<1?66:54)+jet*12+fold*14+land*5-arc*5,6,dt)
 cam.updateProjectionMatrix()
 if(ac&&!body.classList.contains('silent')){
   vol.gain.setTargetAtTime(.095+land*.32+.044*abs(steer)-.054*lift+.082*jet+.14*fold,ac.currentTime,.08)
   filter.frequency.setTargetAtTime(780+460*abs(steer)+land*2300+sin(t*1.45)*220+jet*850-fold*490,ac.currentTime,.16)
 }
 if(!auto)hud(dt,phase,wall)
}
function hud(dt,phase,wall){
 if(!free)remain-=dt
 if(remain<10&&!announced){announced=true;say('Финиш ×2');ping(730)}
 $('score').textContent=score.toLocaleString('ru')
 $('speed').textContent=round(speed*3.6)+' км/ч'
 $('clock').textContent=free?'∞':(remain>59?'1:00':'0:'+String(max(0,Math.ceil(remain))).padStart(2,'0'))
 $('clock').classList.toggle('final',remain<=10)
 $('chain').style.transform='scaleX('+chain/5.5+')'
 $('mult').textContent=combo>1?'×'+combo:''
 $('bar').style.width=charge+'%'
 $('bar').style.background=charge>=35?'var(--lime)':'#94e6ff'
 $('charge').textContent=thrust>0?'УСКОРЕНИЕ':charge>=35?'РАЗГОН  ↑':'ЗАРЯД'
 $('B').classList.toggle('ready',charge>=35)
 if($('J').textContent!==(air?'Сальто':'Прыжок'))$('tricks').firstElementChild.innerHTML=air?'<b>Пробел</b> Бэкфлип':'<b>2×</b> Пробел · бэкфлип'
 $('J').textContent=air?'Сальто':'Прыжок'
 const dist=x-crest(d,t)
 const sideName=abs(dist)<.8?'Гребень':dist>0?'Обратный склон':'Передний склон'
 $('edge').hidden=wall>.26
 $('dot').style.left=clamp(50+dist*3.85,1,99)+'%'
 $('ramp').textContent=sideName
 const goal=(phase>42&&phase<152&&!branch&&!done.has(1))?1:goals.findIndex((g,i)=>!done.has(i))
 $('mission').textContent=free?'Перелёты  ·  '+crossings:t<goalTimer?goalName:goal<0?'✓  Все цели выполнены':done.size+'/3   ·   '+goals[goal]
 $('mission').classList.toggle('done',!free&&(goal<0||t<goalTimer))
 $('lane').hidden=wall<.26
 $('sweet').style.left=100*(laneCenter-laneSize+4.1)/5.91+'%'
 $('sweet').style.width=200*laneSize/5.91+'%'
 $('marker').style.left=(x+4.1)/5.91*100+'%'
 const toward=dist>0?'←  К гребню':'К гребню  →'
 $('cue').textContent=air?trickName(jumpPlan):wall>.26?
   stumble?'Вернись в центр':x<=laneCenter-laneSize?'Правее  →':x>=laneCenter+laneSize?'←  Левее':'В трубе  ·  '+round(clean)+' м':
   !free&&phase>47&&phase<82&&!branch?'В трубу или прыжок!':abs(dist)<3.1&&dist*vx<0?'На взлёт!':toward
 if(t>said)$('msg').textContent=''
 if(remain<=0){record=max(record,score);try{localStorage.riptideRushRecord=record}catch{}best();menu('over')}
}
let last=performance.now(),bench=0,frames=0
function loop(now){
 let dt=clamp((now-last)/1000,.0001,.4);last=now
 if(mode!=='pause'&&!document.hidden){
    const steps=Math.ceil(dt*50)
    for(let j=0;j<steps;j++)frame(dt/steps)
    render.render(scene,cam)
    if(t>1){
      frames++;bench+=dt
      if(bench>=1.5){
        const fps=frames/bench
        if(fps<35&&quality>.5){quality=Math.max(.48,quality*.8);resize()}
        bench=frames=0
      }
    }
 }
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
