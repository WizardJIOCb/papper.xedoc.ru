import * as T from './three.js'
const V=(...a)=>new T.Vector3(...a), M=(color,roughness=.55)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide})
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
function mesh(p,g,m,...a){return add(p,new T.Mesh(g,m),...a)}
const unit=new T.SphereGeometry(1,20,14)
function oval(p,m,x,y,z,sx,sy,sz){
 const o=mesh(p,unit,m,x,y,z);o.scale.set(sx,sy,sz);return o
}
const up=V(0,1,0)
function limb(p,m,r1,r2){
 const o=mesh(p,new T.CylinderGeometry(r2,r1,1,15),m)
 return (a,b)=>{o.position.copy(a).lerp(b,.5);o.scale.y=a.distanceTo(b);o.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())}
}
export function surfer(scene){
 const actor=add(scene,new T.Group()), trick=add(actor,new T.Group())
 const suit=M(0x101a29),skin=M(0xb95932),red=M(0xff3416),cream=M(0xfff4cb),hair=M(0x291610),mint=M(0x43f9dc)
 const deck=add(trick,new T.Group()),body=add(trick,new T.Group())
 const geo=new T.SphereGeometry(1,48,70)
 const pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),l=pos.getY(i),y=pos.getZ(i)
  pos.setXYZ(i,x*.29*(1-.22*l*l-.11*l),.045*y+.067*l*l+.092*Math.pow(Math.max(0,l),4),-1.09*l)
 }
 geo.computeVertexNormals()
 const board=mesh(deck,geo,cream)
 const lower=mesh(deck,geo,red,0,-.017,0);lower.scale.set(.995,1,.997)
 const pad=oval(deck,suit,0,.065,.595,.208,.014,.33);pad.rotation.x=-.07
 for(const i of [-1,0,1]){
  const fin=oval(deck,suit,.14*i,-.077,.83-.17*Math.abs(i),.012,.12,.07);fin.rotation.x=-.58
  const stripe=oval(deck,i==0?red:suit,.04*i,.066,-.59,.012,.009,.25);stripe.rotation.x=.13
 }
 const torso=add(body,new T.Group())
 function profile(points,m){
  const obj=mesh(torso,new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),32),m)
  obj.scale.z=.66
 }
 profile([[.145,-.08],[.168,.02],[.142,.13],[.17,.26],[.202,.36],[.212,.43],[.18,.475],[.08,.53],[0,.53]],red)
 profile([[.175,.27],[.19,.31]],cream)
 profile([[.177,.26],[.18,.27]],suit)
 profile([[.091,.511],[.096,.537]],suit)
 oval(torso,suit,0,-.042,0,.178,.119,.13)
 oval(torso,skin,0,.55,-.016,.077,.119,.071)
 const head=add(torso,new T.Group(),0,.66,-.049)
 oval(head,skin,0,0,0,.095,.126,.102)
 oval(head,skin,0,-.046,-.029,.082,.085,.085)
 oval(head,skin,0,-.007,-.1,.022,.028,.029)
 oval(head,hair,0,.049,.014,.108,.106,.113)
 oval(head,hair,0,.012,.066,.09,.099,.066)
 for(let i=0;i<23;i++){
  let a=i*2.4, r=.09*Math.sqrt(i/23)
  oval(head,hair,Math.cos(a)*r,.129-r*.49,Math.sin(a)*r+.018,.04,.039,.055)
 }
 for(const i of [-1,1])oval(head,skin,.095*i,0,0,.014,.026,.017)
 const arms=[],legs=[]
 for(const i of [-1,1]){
  const sleeve=limb(body,red,.088,.065),upper=limb(body,skin,.065,.049),fore=limb(body,skin,.055,.032)
  const hand=oval(body,skin,0,0,0,.042,.083,.026)
  const shoulder=oval(body,red,0,0,0,.092,.091,.098)
  const elbow=oval(body,skin,0,0,0,.052,.053,.053)
  arms.push((a,b,c)=>{
    shoulder.position.copy(a);elbow.position.copy(b)
    const hem=a.clone().lerp(b,.63)
    sleeve(a,hem);upper(hem,b);fore(b,c);hand.position.copy(c)
    hand.quaternion.setFromUnitVectors(up,c.clone().sub(b).normalize())
  })
  const hip=limb(body,suit,.112,.098),stripe=limb(body,mint,.099,.096), thigh=limb(body,skin,.084,.068),shin=limb(body,skin,.062,.035)
  const knee=oval(body,skin,0,0,0,.068,.067,.07),calf=oval(body,skin,0,0,0,.066,.13,.062)
  const foot=oval(body,skin,.017,.089,i*.435,.128,.042,.051);foot.rotation.y=i<0?.66:.1
  const ankle=V(-.051,.114,i*.435+.03)
  if(i>0) oval(body,suit,-.05,.155,.464,.052,.038,.058)
  legs.push((a,b)=>{
    const k=a.clone().lerp(b,.75), hem=a.clone().lerp(b,.81)
    hip(a,k);stripe(k,hem);thigh(hem,b);knee.position.copy(b);shin(b,ankle)
    calf.position.copy(b).lerp(ankle,.29)
    calf.quaternion.setFromUnitVectors(up,b.clone().sub(ankle).normalize())
  })
 }
 function pose(turn,crouch,air,t,slope,grab=0){
    let h=.84-.237*crouch-.105*air-.056*grab+.019*Math.sin(t*5)
    let x=-.08+turn*.113-slope*.13
    torso.position.set(x,h,-.01)
    torso.rotation.set(-.31-.29*crouch-.16*air-.61*grab,-1.02+turn*.32,-.13-turn*.31,'YXZ')
    head.rotation.set(.22+.24*crouch,.81-.22*turn,turn*.3)
    for(let j=0;j<2;j++){
      const i=j*2-1
      let k=V(.163+.095*crouch+x*.41,.516-.052*crouch-.036*air,j?.253-.12*crouch:-.45-.097*crouch)
      const joint=v=>v.applyQuaternion(torso.quaternion).add(torso.position)
      legs[j](joint(V(.102*i,-.024,0)),k)
      const root=joint(V(.192*i,.425,0))
      let bend=.16+turn*i*.15+.08*Math.sin(t*3+i)+.15*crouch
      const elbow=root.clone().add(V(j?.059:-.172,-bend,i*.292)).sub(root).setLength(.321).add(root)
      const wrist=elbow.clone().add(V(.117-.12*air,-bend*.65+.18*air,i*(.29-.13*air))).sub(elbow).setLength(.31).add(elbow)
      if(grab>0){
        // Bend the leading elbow out from the knee during a rail grab.
        if(!j){
          const grip=V(.23,.094,-.28)
          const to=grip.clone().sub(root),dist=to.length()
          const perp=V(0,0,-1).addScaledVector(to,to.z/(dist*dist)).normalize()
          const mid=root.clone().lerp(grip,.51).addScaledVector(perp,Math.sqrt(Math.max(0,.319**2-dist**2/4)))
          elbow.lerp(mid,grab);wrist.lerp(grip,grab)
        }else{
          elbow.y+=grab*.22;wrist.y+=grab*.46
        }
      }
      arms[j](root,elbow,wrist)
    }
 }
 return {actor,trick,pose}
}
