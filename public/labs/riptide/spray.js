import * as T from './three.js'
import {swell,tube,crest} from './ocean.js'
export function spray(scene){
 const count=7600,particles=new T.BufferGeometry(),arr=(n)=>new T.BufferAttribute(new Float32Array(count*n),n)
 const pos=arr(3),data=arr(3),vel=arr(3),age=arr(1)
 particles.setAttribute('position',pos);particles.setAttribute('spec',data)
 const dots=new T.Points(particles,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{screenY:{value:900}},
 vertexShader:`attribute vec3 spec;varying vec3 par;uniform float screenY;
 void main(){par=spec;vec4 mv=viewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*mv;gl_PointSize=clamp(screenY*spec.x/max(-mv.z,.01),1.,170.);}`,
 fragmentShader:`varying vec3 par;void main(){
 vec2 p=gl_PointCoord*2.-1.;float a=max(0.,1.-dot(p,p));
 gl_FragColor=vec4(mix(vec3(.72,.93,1.),vec3(1.,.984,.86),par.z),par.y*a*a);}`}))
 dots.frustumCulled=false;scene.add(dots)
 let cur=0
 const rnd=Math.random,V=new T.Vector3()
 function emit(x,y,z,dx,dy,dz,size,alpha,life){
    let i=cur++%count
    pos.setXYZ(i,x,y,z);vel.setXYZ(i,dx,dy,dz)
    data.setXYZ(i,size,alpha,rnd());age.setX(i,life)
 }
 return (dt,d,t,speed,board,turn,ground,hit,res,pod)=>{
   dots.material.uniforms.screenY.value=res
   for(let i=0;i<count;i++){
    const left=age.getX(i)-dt
    if(left<=0){data.setY(i,0);continue}
    age.setX(i,left)
    const big=data.getX(i)>.105
    pos.setXYZ(i,pos.getX(i)+dt*vel.getX(i),pos.getY(i)+dt*vel.getY(i),pos.getZ(i)+dt*(speed+vel.getZ(i)))
    vel.setY(i,vel.getY(i)-dt*(big?4.7:10.7))
    data.setY(i,data.getY(i)*Math.min(1,left/.17))
    if(big)data.setX(i,data.getX(i)+dt*.65)
   }
   if(pod)for(const splash of pod){
    for(let i=0;i<180;i++){
      const {x,y,z}=splash
      emit(x+rnd()-.5,y,z+rnd()-.5,4*rnd()-2,2+5*rnd(),-1-rnd()*3,rnd()<.34?.24:.05,.48,.32+rnd()*.55)
    }
   }
   if(ground)for(let i=0;i<dt*2650+(hit?850:0);i++){
    let side=rnd()<.5?-1:1, k=rnd(), power=hit?2.25:1+Math.max(0,-turn*side)*1.35, mist=rnd()<.23
    emit(board.x+.14*side-turn*.29+(rnd()-.5)*.095,board.y+.045*rnd(),.16+rnd()*.75,side*(1.6+2*rnd())*power,(1.+3.1*k)*power*(mist?.64:1),rnd()*3.-2,mist?.19+rnd()*.29:.009+.055*rnd()**3,mist?.14:.93,.26+.47*k)
   }
   for(let i=0;i<dt*4200;i++){
    let z=4.7-45*rnd()**1.65, w=(d-z)*.091
    let roll=tube(d-z)
    let lip=crest(d,t,z)-.25
    swell(lip+(7.56-lip)*roll+rnd()*.52,z,d,t,V)
    let mist=rnd()<.48,k=rnd(), gust=.42+.58*(.5+.5*Math.sin(1.86*w-.89*t))
    emit(V.x,V.y-.07,z,-.68-k*3.1*gust+roll*1.7,(2.62*rnd()+.65)*gust-roll*3.1,1.-rnd()*2,mist?.32+rnd()*.63:.012+.061*rnd(),mist?.105*gust:.76,.31+.65*rnd())
   }
   pos.needsUpdate=true;data.needsUpdate=true
 }
}
