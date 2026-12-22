import * as T from './three.js'
import {course,swell} from './ocean.js'

// Section rings follow the spine from the flukes to the tip of the rostrum.
function dolphin(scene){
 const pod=new T.Group(), g=new T.BufferGeometry(), pos=[], indices=[], rgb=[]
 const dark=new T.Color(0x254158),silver=new T.Color(0x78a7bd),white=new T.Color(0xe2f4ed)
 const rings=[[1.54,.026,.036,-.065],[1.41,.054,.074,-.068],[1.02,.092,.134,-.045],[.6,.16,.206,0],[.26,.213,.25,.047],[-.21,.243,.274,.059],[-.57,.236,.24,.058],[-.84,.197,.222,.057],[-1.01,.158,.178,.051],[-1.107,.115,.116,.02],[-1.13,.084,.065,-.038],[-1.35,.064,.05,-.047],[-1.42,.028,.03,-.04],[-1.43,.003,.003,-.04]]
 const count=24
 for(let j=0;j<rings.length;j++){
   const [z,rx,ry,h]=rings[j]
   for(let i=0;i<count;i++){
     let a=i/count*Math.PI*2,y=Math.cos(a)
     pos.push(rx*Math.sin(a),h+ry*y,z)
     const c=silver.clone().lerp(dark,Math.min(1,Math.max(0,y+.17))).lerp(white,Math.max(0,-y))
     rgb.push(c.r,c.g,c.b)
     if(j){
       const a=(j-1)*count+i,b=(j-1)*count+(i+1)%count
       indices.push(a,b,a+count,a+count,b,b+count)
     }
   }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(indices);g.computeVertexNormals()
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.25})
 pod.add(new T.Mesh(g,m))
 const finMat=new T.MeshStandardMaterial({color:0x375969,roughness:.31,side:T.DoubleSide})
 function fin(vertices){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   g.setIndex([0,1,2,0,2,3,0,3,4]);g.computeVertexNormals()
   pod.add(new T.Mesh(g,finMat))
 }
 fin([0,.25,-.17,0,.51,.12,0,.66,.39,0,.43,.31,0,.22,.47])
 for(const s of [-1,1]){
  fin([0,-.06,1.26,.32*s,-.01,1.33,.6*s,.03,1.61,.32*s,-.05,1.55,0,-.06,1.54])
  fin([.15*s,-.064,-.66,.35*s,-.13,-.53,.64*s,-.24,-.015,.39*s,-.19,-.16,.14*s,-.12,-.32])
  const eye=new T.Mesh(new T.SphereGeometry(.023,10,7),new T.MeshStandardMaterial({color:0x060a11}))
  eye.position.set(.191*s,.031,-.864);pod.add(eye)
 }
 scene.add(pod)
 return pod
}
export function wildlife(scene){
 const group=[dolphin(scene),dolphin(scene),dolphin(scene)]
 const tmp=new T.Vector3()
 return (d,t,active)=>{
   const splashes=[]
   for(let i=0;i<3;i++){
    let a=group[i],length=22-i,prog=(d-course.start-8-i*5.8)%196
    if(prog<0)prog+=196
    let phase=prog/length
    const show=active&&phase<1.17
    a.visible=show
    if(!show){a.userData.up=false;continue}
    let x=-9.6-i*1.26+phase*7.65,z=-10-i*3.1+phase*8.6
    let height=4*(2.66-.36*i)*phase*(1-phase)-.79
    a.position.set(x,height,z)
    a.rotation.set(Math.atan((2.66-.36*i)*4*(1-2*phase)/(length-7)),-.57+.14*Math.cos(phase*3+i*.64),-.27*Math.sin(phase*4+i),'YXZ')
    a.scale.setScalar(1-i*.08)
    swell(x,z,d,t,tmp)
    const above=height>tmp.y
    if(above!==a.userData.up)splashes.push(tmp.clone())
    a.userData.up=above
   }
   return splashes
 }
}
