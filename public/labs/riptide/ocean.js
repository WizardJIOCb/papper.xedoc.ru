import * as T from './three.js'
const {sin,cos,exp,tanh}=Math
// Each hollow section rolls over the line of travel. Coordinates measured in metres.
export const course={start:0,open:0}
const ramp=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)}
export function tube(at){
  const n=((at-course.start)%196+196)%196
  return course.open*ramp((n-72)/19)*ramp((152-n)/20)
}
// The face and the shoulder meet at the moving crest. In open water x is a
// world coordinate, including on the back. The tube uses a separate folded lip.
export function crest(d,t,z=0){
 const w=(d-z)*.091
 return 2.7+.72*sin(w+.23*t)+.29*sin(w*2.31-.41*t)+.18*cos(w*.36)+.052*Math.max(-z-7,0)
}
export function swell(x,z,d,t,out=new T.Vector3()){
  const v=z-d,w=-v*.091,u=x-crest(d,t,z)
  const high=4.78+.76*sin(w*.67+.27*t)+.35*sin(w*1.59-.3*t)+.16*sin(w*3.12)
  const scale=u<0?3.1+.34*cos(w*.63):4.28+.47*sin(w*.74)
  const q=u/scale, s=q*q
  const h=high*exp(-s-.34*(Math.sqrt(s+.024)-.155))
  const chop=.067*sin(x*1.17+v*.43+t*2.7)+.047*sin(.74*x-.81*v+t*2.53)+.029*sin(x*2.15+v*1.48+t*4.1)
  const ground=.27*sin(.47*x+v*.155+t*1.9)+.18*sin(.28*x-v*.31+t*1.33)+.085*sin(.82*x+v*.59+t*2.52)
  out.set(x,h+chop+ground*(.35+.65*ramp(Math.abs(u)/4.7)),z)
  if(x>1.42){
    const roll=tube(d-z)*(1-ramp((-z-26)/21))
    if(roll){
      const b=Math.max(0,1-Math.abs(x-8.02)/6.6),a=-.52+4.18*b
      const r=2.98+.18*sin(w*1.47)+.61*ramp((x-8.02)/.61)
      const xt=-1.22+r*cos(a),yt=3.92+r*sin(a)-2.16*ramp((b-.73)/.27)
      const f=roll*ramp((x-1.42)/1.42)*(1-ramp((x-13.1)/4.8))
      out.x+=(xt-out.x)*f;out.y+=(yt+chop-out.y)*f+15.4*f*(1-f)*ramp((x-3)/3)*(1-ramp((x-10)/3))
    }
  }
  return out
}
export function ocean(scene){
 const tex=new T.TextureLoader().load('./sky.jpg')
 const sz=512, noise=new T.DataTexture(Uint8Array.from({length:sz*sz*4},()=>Math.random()*256),sz,sz)
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipmapLinearFilter;noise.generateMipmaps=true;noise.needsUpdate=true
 const uniforms={course:{value:new T.Vector2()},boost:{value:0},sky:{value:tex},rand:{value:noise},time:{value:0},dist:{value:0},rider:{value:new T.Vector3()},track:{value:Array.from({length:25},()=>new T.Vector2(-20,0))}}
 const common=`
 uniform sampler2D sky,rand;
 uniform float time,dist,boost;uniform vec2 course;
 const vec3 sun=vec3(.211,.209,-.955);
 vec3 env(vec3 dir){
    vec2 p=vec2(.462+atan(dir.x,-dir.z)*.351,.121+asin(clamp(dir.y,-1.,1.))*1.05);
    p.x=1.-abs(mod(p.x,2.)-1.);
    vec3 s=texture2D(sky,clamp(p,vec2(.001,.117),vec2(.999))).rgb;
    return mix(s, vec3(.074,.31,.59),smoothstep(.925,1.3,p.y));
 }
 float n(vec2 p){return texture2D(rand,(p+.5)/512.).r;}
 `
 const dome=new T.Mesh(new T.SphereGeometry(900,64,40),new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
 fragmentShader:common+`varying vec3 dir;void main(){gl_FragColor=vec4(env(normalize(dir)),1.);}`}))
 dome.renderOrder=-5;scene.add(dome)
 const grid=new T.PlaneGeometry(2,2,368,300), pos=grid.attributes.position
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i), z=(pos.getY(i)+1)*.5
   pos.setXYZ(i,2.7+x*18+Math.sign(x)*560*Math.pow(Math.abs(x),17),0,13-z*38-540*Math.pow(z,13))
 }
 const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:common+`
 varying vec3 P;
 varying vec3 normalW;
 varying vec3 surf;varying vec2 hollow;
 vec3 wave(vec2 xz,out vec3 attr){
   float x=xz.x,z=xz.y;
   float v=z-dist,w=-v*.091;
   float axis=2.7+.72*sin(w+.23*time)+.29*sin(w*2.31-.41*time)+.18*cos(w*.36)+.052*max(-z-7.,0.);
   float dx=x-axis;
   float high=4.78+.76*sin(w*.67+.27*time)+.35*sin(w*1.59-.3*time)+.16*sin(w*3.12);
   float scale=dx<0.?3.1+.34*cos(w*.63):4.28+.47*sin(w*.74);
   float q=dx/scale,s=q*q;
   float h=high*exp(-s-.34*(sqrt(s+.024)-.155));
   float chop=.067*sin(x*1.17+v*.43+time*2.7)+.047*sin(.74*x-.81*v+time*2.53)+.029*sin(x*2.15+v*1.48+time*4.1);
   float ground=.27*sin(.47*x+v*.155+time*1.9)+.18*sin(.28*x-v*.31+time*1.33)+.085*sin(.82*x+v*.59+time*2.52);
   float outer=smoothstep(10.,29.,abs(dx)+max(-z-6.,0.)*.54);
   float farWave=.52*sin(x*.28+v*.105+time*1.58)+.39*sin(x*.15-v*.087+time*1.12);
   float swellPhase=.22*x+.063*v+time*1.27+.26*sin(.082*v+time);
   float ridge=pow(.5+.5*cos(swellPhase),7.);
   float fade=1.-smoothstep(35.,88.,-z);
   vec2 uv=vec2(x+time*1.7,v);
   float lip=exp(-dx*dx*.84);
   float turbulence=(textureLod(rand,uv*vec2(.012,.006),0.).r-.5)*(.045+.23*lip);
   float sea=h*fade+chop+ground*(.35+.65*smoothstep(0.,4.7,abs(dx)))+outer*(farWave+1.06*ridge-.32);
   vec3 base=vec3(x,sea+turbulence,z);
   float u=3.12+dx;
   attr=vec3(u,h/high*fade,.5+.5*sin(w*1.86-time*.89));
   float phase=mod(dist-course.x-z,196.);
   float roll=course.y*smoothstep(72.,91.,phase)*(1.-smoothstep(132.,152.,phase))*(1.-smoothstep(26.,47.,-z));
   float b=max(0.,1.-abs(x-8.02)/6.6);
   float theta=-.52+4.18*b;
   float radius=2.98+.18*sin(w*1.825)+.61*smoothstep(8.02,8.63,x);
   radius+=smoothstep(2.5,5.,x)*(.13*sin(3.*x+1.8*w+time*2.7)+.087*sin(4.*w-2.*x)+turbulence*2.5);
   vec2 wall=vec2(-1.22,3.92)+radius*vec2(cos(theta),sin(theta));
   wall.y-=2.16*smoothstep(.73,1.,b);
   float fold=roll*smoothstep(1.42,2.84,x)*(1.-smoothstep(13.1,17.9,x));
   wall.y+=chop+turbulence*1.6;
   base.xy=mix(base.xy,wall,fold);
   base.y+=15.4*fold*(1.-fold)*smoothstep(3.,6.,x)*(1.-smoothstep(10.,13.,x));
   attr.x=mix(u,.96+b*b*2.29,fold);
   attr.y=mix(attr.y,.44+.53*sin(b*2.7),fold);
   attr.z=mix(attr.z,1.5+ridge,outer);
   return base;
 }
 void main(){
   vec3 b;
   vec2 q=position.xz;
   P=wave(q,surf);
   hollow=vec2(q.x,course.y*smoothstep(72.,91.,mod(dist-course.x-q.y,196.))*(1.-smoothstep(132.,152.,mod(dist-course.x-q.y,196.))));
   normalW=normalize(cross(wave(q+vec2(0.,.052),b)-P,wave(q+vec2(.052,0.),b)-P));
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,
 fragmentShader:common+`
 varying vec3 P,normalW,surf;varying vec2 hollow;
 uniform vec3 rider;
 uniform vec2 track[25];
 vec3 noise3(vec2 p){return texture2D(rand,(p+.5)/512.).rgb-.5;}
 void main(){
   vec3 eye=normalize(cameraPosition-P);
   float range=length(cameraPosition-P);
   float u=surf.x, height=surf.y;
   float roof=hollow.y*smoothstep(1.42,3.7,hollow.x)*(1.-smoothstep(11.,15.,hollow.x));
   vec2 p=vec2(mix(P.x+P.y*.68,hollow.x*1.63,roof)+time*1.65,P.z-dist);
   p.x+=roof*(.54*sin(p.y*.83-time)+.22*cos(p.y*1.37));
   vec2 v=p*vec2(1.32,.75);
   vec3 a=noise3(v*.94+vec2(time*.42,0.));
   vec3 b=noise3(v*3.7+a.xy*.67+.27*time);
   vec3 c=noise3(v*10.2+b.xy*1.24+vec2(.81*time,0.));
   vec3 e=noise3(p*30.+c.xy*1.8+time);
   vec3 f=noise3(p*89.+e.xy);
   // Short directional capillary waves advect at different velocities.
   vec2 phase=p*vec2(10.,6.);
   vec2 ripples=vec2(sin(phase.x+phase.y*.51+2.6*a.r+time*3.),
                     cos(.68*phase.x-phase.y*1.22+b.r*1.3-time*4.2));
   vec3 N=normalize(normalW);
   vec3 bump=a*.091+b*.108+c*.104+e*.15+f*.129+vec3(ripples.x,0.,ripples.y)*.039;
   N=normalize(N+bump*mix(1.,.75,height));
   if(dot(N,eye)<0.)N=-N;
   float NoV=clamp(dot(N,eye),0.,1.);
   float fres=.023+.977*pow(1.-NoV,4.55);
   vec3 R=reflect(-eye,N);
   vec3 refl=env(normalize(vec3(R.x,abs(R.y),R.z)));
   float sunDot=max(0.,dot(R,sun));
   float glow=pow(max(0.,dot(-eye,sun)),5.);
   float NoL=clamp(dot(N,sun),0.,1.);
   float up=clamp(N.y,0.,1.);
   float edge=pow(1.-NoV,1.8);
   float rim=pow(max(0.,dot(-eye,normalize(sun-N*.52))),3.);
   float depth=clamp(height*.79+.13*P.y+.24*a.x+.12*b.y,0.,1.);
   vec3 deep=vec3(.005,.092,.191);
   vec3 lagoon=vec3(.006,.425,.531);
   vec3 col=mix(deep,lagoon,clamp(.28+.26*up+.31*depth+.17*a.x+.13*b.x+.17*NoL,0.,1.));
   col*=.71+.24*NoL+.11*up+.24*c.g;
   col+=vec3(.003,.33,.256)*depth*(.38+.49*rim+.43*height);
   col+=vec3(.024,.129,.139)*max(0.,P.y*.28+glow*.42)*(.31+.69*up);
   col=mix(col,refl,(.08+.77*fres)*smoothstep(-.48,.29,R.y));
   col=mix(col,vec3(.005,.115,.209)+vec3(.009,.51,.57)*(.13+.55*abs(N.y)+.39*a.y+.21*b.x+.16*c.y),roof*.63);
   col+=vec3(.08,.21,.17)*roof*pow(max(0.,-N.y),3.);
   float sparkle=pow(sunDot,1550.)*2.46+pow(sunDot,265.)*.65+pow(sunDot,38.)*.13;
   col+=vec3(1.,.84,.56)*sparkle*(1.-roof*.85);
   // Breakers shed streaks down the face. Distorted noise gives each
   // patch a porous edge, rather than painting a solid crest stripe.
   float fb=a.r*.41+b.g*.27+c.r*.19+e.g*.16+f.r*.14;
   vec2 l=vec2(p.x+time*.38,p.y)+1.22*a.xy+.37*b.xy;
   float strands=n(l*vec2(.9,4.2)+c.rg*.43);
   float holes=n(l*5.8+b.yz*1.6+e.xy*.62);
   float lace=1.-smoothstep(.025,.18,abs(holes-.49+.22*c.r));
   float cap=1.-smoothstep(.21,1.34,abs(u-3.07+.28*a.x)+fb*1.75);
   float spill=smoothstep(.08,.95,height)*(1.-smoothstep(3.,4.24,u));
   float wind=smoothstep(.35,.85,strands*.64+.34*lace+.31+fb);
   float froth=cap*(.32+.53*min(surf.z,1.)+.21*wind)+spill*wind*(.19+.44*lace);
   froth+=smoothstep(2.23,2.54,surf.z+fb*.55)*wind*.52;
   froth+=smoothstep(.214,.385,fb)*(.18+.48*height)+roof*.14*wind;
   float z=clamp(P.z*2.,0.,23.99);
   vec2 line=mix(track[int(z)],track[int(z)+1],fract(z));
   float dx=abs(P.x-line.x);
   float wake=smoothstep(.08,.74,P.z)*(1.-smoothstep(3.,11.9,P.z));
   float width=.19+.175*max(0.,P.z);
   float trail=line.y*(1.-smoothstep(.09,1.23,dx/width+fb*1.38))*wake;
   froth+=trail*(.9+.41*lace)+.44*wake*line.y*exp(-abs(dx-width+fb)*6.);
   float foam=clamp(froth*(.91+fb*.71+.28*e.r+.28*f.r+.21*lace),0.,1.);
   vec3 white=mix(vec3(.39,.69,.78),vec3(1.,.992,.904),clamp(.2+.46*up+.36*glow+.18*NoL+fb,0.,1.));
   col=mix(col,white,foam);
   col+=vec3(.04,.17,.18)*boost*trail*(.55+fb);
   vec3 delta=P-rider;
   col*=1.-.57*exp(-dot(delta.xz*vec2(2.1,.86),delta.xz*vec2(2.1,.86))-abs(delta.y)*.85);
   col=mix(col,vec3(.60,.82,.87)+vec3(.32,.09,-.11)*glow,1.-exp(-range*.0045));
   gl_FragColor=vec4(col,1.);
 }`})
 const sea=new T.Mesh(grid,mat);sea.frustumCulled=false;scene.add(sea)
 return uniforms
}
