import {Vector3} from './three.js'
import {swell,crest} from './ocean.js'
const {abs,exp,min,max,PI}=Math
const sat=x=>max(0,min(1,x))
const ease=x=>sat(x)**2*(3-2*sat(x))
const v=new Vector3()
export const clampX=x=>max(-9.6,min(15.1,x))
export function gradient(x,d,t){
 const a=swell(x-.18,0,d,t,v).y
 return (swell(x+.18,0,d,t,v).y-a)/.36
}
// A board climbing the face keeps its uphill velocity as the lip rolls
// away. Sample a short section of the approach to filter capillary waves.
export function crestLift(x,vx,speed,d,t){
 const offset=crest(d,t)-x
 if(offset*vx<=0||abs(vx)<2.2||abs(offset)>1.4)return 0
 const step=.105, next=d+speed*step
 const closing=vx-(crest(next,t+step)-crest(d,t))/step
 if(abs(offset)>max(.3,step*abs(closing))||closing*offset<=0)return 0
 const y=swell(x,0,d,t,v).y
 const ramp=(y-swell(x-vx*step,0,d,t,v).y)/step
 const rising=(y-swell(x-vx*step,0,d-speed*step,t-step,v).y)/step
 if(ramp<.45)return 0
 const lift=min(7.8,.57*ramp+.19*max(0,rising)+.20*abs(vx))
 // Clear the moving lip even when a steep section rises into the board.
 let required=1.65
 for(const s of [.08,.16,.26,.38]){
   const future=x+.82*vx*(1-exp(-.48*s))/.48
   const surface=swell(future,0,d+speed*s,t+s,v).y
   required=max(required,(surface-y)/s+4.905*s+.38)
 }
 // Stay on a rising face until its tangent flattens near the top.
 if(required>8.4&&abs(offset)>.32)return 0
 return max(required,lift)
}
// Integrate lateral drag analytically. Sample the moving surface at the
// board's future position, then refine the first water contact by bisection.
export function takeoff(x,vx,input,speed,d,t,jet,lift=0){
 const y=swell(x,0,d,t,v).y
 const dir=crest(d,t)-x
 const lateral=lift ? .82*vx : .64*vx+input*1.19
 const uphill=max(0,vx*gradient(x,d,t))
 const near=sat(1-abs(dir)/5.3)
 const vy=lift||min(11.2,3.18+.143*(speed-9)+1.09*jet+near*3.28+min(3.33,.42*uphill)+1.18*sat(y/5))
 const at=s=>clampX(x+lateral*(1-exp(-.48*s))/.48)
 const alt=s=>y+s*(vy-4.905*s)
 const gap=s=>alt(s)-swell(at(s),0,d+speed*s,t+s,v).y
 let end=.09
 while(end<3.5&&gap(end)>0)end+=.035
 let lo=end-.035
 for(let j=0;j<10;j++){
   const mid=(lo+end)/2
   if(gap(mid)>0)lo=mid;else end=mid
 }
 return {natural:lift>0,x0:x,dir:Math.sign(dir),offset:abs(dir),vy,lateral,at,alt,duration:end,
   cross:false,spins:[],moves:[],grab:-1,spinDir:0,high:y>2.32,top:0}
}
export function addMove(a,key,s){
 const left=a.duration-s
 if(key==='grab'){
   if(a.grab>=0||left<.29)return false
   a.grab=s;return true
 }
 const list=key==='spin'?a.spins:a.moves
 const previous=list.at(-1)
 const begin=max(s,previous?previous.end-.045:0)
 const minimum=key==='spin'?.43:.56
 if(list.length>=2||a.duration-begin<minimum+.07)return false
 list.push({key,begin,end:min(a.duration-.075,begin+(key==='spin'?.79:.94))})
 return true
}
const label={back:'Бэкфлип',front:'Фронтфлип',roll:'Бочка'}
export function trickName(a){
 const names=a.moves.map(m=>label[m.key])
 if(names.length>1&&names[1]===names[0]){names.pop();names[0]+=' ×2'}
 if(a.spins.length)names.push(a.spins.length*360+'°')
 if(a.grab>=0)names.push('Грэб')
 return names.join(' + ')||(a.high?'Биг-эйр':'Эйр')
}
export function attitude(a,s){
 const angle=m=>2*PI*ease((s-m.begin)/(m.end-m.begin))
 let pitch=0,bank=0,spin=0
 for(const m of a.moves){
   if(m.key==='roll')bank+=angle(m)*a.dir
   else pitch+=(m.key==='front'?-1:1)*angle(m)
 }
 for(const m of a.spins)spin+=angle(m)*a.spinDir
 const grab=a.grab<0?0:ease((s-a.grab)/.23)*ease((a.duration-s)/.24)
 return {pitch,bank,spin,grab}
}
