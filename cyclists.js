import * as T from 'three'
const tau=2*Math.PI
const v=(x,y,z)=>new T.Vector3(x,y,z)
export function knee(hip,ankle){
 const mid=hip.clone().lerp(ankle,.5)
 const offset=Math.sqrt(Math.max(0,.445**2-hip.distanceToSquared(ankle)/4))
 const d=ankle.clone().sub(hip)
 return mid.addScaledVector(v(0,-d.z,d.y).normalize(),offset)
}
export function bicycles(scene){
 const make=(geometry,n)=>{
  const m=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({roughness:.71}),n)
  m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(m);return m
 }
 const rods=make(new T.CylinderGeometry(.46,.5,1,8),350)
 const tires=make(new T.TorusGeometry(.317,.021,8,36),12)
 const forms=make(new T.SphereGeometry(.5,14,10),110)
 const batches=[rods,tires,forms],tmp=new T.Object3D(),color=new T.Color(),up=v(0,1,0)
 const wheelQ=new T.Quaternion().setFromAxisAngle(up,Math.PI/2)
 const group=new T.Matrix4(),axis=v(0,0,0),identity=new T.Quaternion()
 const ink=0x202428,chrome=0x8e979d
 function put(mesh,c,p,w,h,d,q=identity){
 tmp.position.copy(p);tmp.scale.set(w,h,d);tmp.quaternion.copy(q);tmp.updateMatrix()
 const id=mesh.count++
 mesh.setMatrixAt(id,tmp.matrix.premultiply(group))
 mesh.setColorAt(id,color.setHex(c))
 }
 function tube(c,a,b,width){
 axis.subVectors(b,a)
 const len=axis.length()
 put(rods,c,a.clone().lerp(b,.5),width,len,width,new T.Quaternion().setFromUnitVectors(up,axis.normalize()))
 }
 function oval(c,p,w,h,d){put(forms,c,p,w,h,d)}
 function rider(i,dist,s,wheelAngle,dir){
 group.makeRotationY(dir===1?0:Math.PI).setPosition(dist,-.12,-s)
 const frame=[0xe8a31c,0x1895af,0x25445d,0xc3c8b7][i],shirt=[0x305471,0xd4b392,0x863829,0x64795b][i]
 const skin=[0xc08b69,0xb87e5c,0xd7a880,0xb47c57][i]
 const crank=v(0,.31,0),seat=v(0,.92,.16),stem=v(0,.88,-.39)
 for(const z of [-.54,.54]){
 const center=v(0,.338,z)
 put(tires,ink,center,1,1,1,wheelQ)
 for(let n=0;n<12;n++){
 const a=n*tau/12-wheelAngle
 tube(chrome,center,v(0,.338+.31*Math.cos(a),z+.31*Math.sin(a)),.004)
 }
 for(const side of [-.037,.037])tube(frame,v(side,.338,z),z>0?seat:stem,.026)
 if(z>0)tube(frame,center,crank,.031)
 }
 tube(frame,seat,crank,.044);tube(frame,crank,stem,.053)
 tube(frame,stem,v(0,.63,.094),.041)
 oval(ink,seat,.2,.08,.23)
 const bar=v(0,1.08,-.41)
 tube(chrome,stem,bar,.032);tube(ink,v(-.26,1.08,-.41),v(.26,1.08,-.41),.028)
 const angle=-wheelAngle*.43
 const hip=v(0,1.01,.14),neck=v(0,1.47+.012*Math.sin(2*angle),-.133)
 oval(0x252c39,hip,.36,.25,.29)
 const torso=neck.clone().sub(hip)
 put(forms,shirt,hip.clone().lerp(neck,.52),.404,.595,.281,new T.Quaternion().setFromUnitVectors(up,torso.normalize()))
 tube(skin,neck,v(0,1.58,-.17),.125)
 oval(skin,v(0,1.642,-.171),.173,.225,.194)
 oval(0x261d1b,v(0,1.703,-.154),.198,.161,.218)
 oval(ink,v(0,1.652,-.258),.158,.032,.031)
 for(let side of [-1,1]){
 const phi=angle+(side<0?Math.PI:0)
 const pedal=v(.113*side,.31+.164*Math.cos(phi),.164*Math.sin(phi))
 const ankle=pedal.clone().add(v(0,.102,.056)),joint=hip.clone().add(v(side*.104,0,0))
 const k=knee(joint,ankle)
 tube(chrome,crank,pedal,.022)
 tube(0x293140,joint,k,.148);oval(0x28303c,k,.134,.138,.136);tube(0x292f3b,k,ankle,.111)
 oval(0xdcd5c3,pedal.clone().add(v(0,.054,.013)),.115,.11,.265)
 const shoulder=neck.clone().add(v(.159*side,-.07,.043)),elbow=v(.204*side,1.19,-.158),hand=v(.218*side,1.096,-.414)
 tube(shirt,shoulder,elbow,.116);oval(shirt,shoulder,.14,.14,.14)
 tube(skin,elbow,hand,.079);oval(skin,hand,.084,.085,.107)
 }
 }
 return (s,t)=>{
 for(let m of batches){m.visible=s<123;m.count=0}
 if(s>=123)return
 for(let i=0;i<4;i++){
 const dir=i<2?1:-1
 const progress=(t*3.76+[32,94,12,70][i])%128
 const z=dir===1?progress-16:108-progress
 if(Math.abs(z-s)>58)continue
 rider(i,dir>0?-5.31:5.38,z,progress/.338,dir)
 }
 for(let m of batches){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 }
}
