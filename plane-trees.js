import * as T from 'three'
export function trees({mat,part,tex,box,pole}){
 let seed=5032027
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const barkMap=tex(512,1024,(g,w,h)=>{
 g.fillStyle='#726751';g.fillRect(0,0,w,h)
 for(let j=0;j<1250;j++){
 const x=rand()*w,y=rand()*h,r=rand()**3*37+3
 g.fillStyle=['#a39c80','#887e64','#bdb192','#625c48','#847d62'][j%5]
 g.beginPath()
 for(let n=0;n<16;n++){const a=n*Math.PI/8,d=r*(.4+rand()*.65);g.lineTo(x+d*Math.cos(a),y+1.55*d*Math.sin(a))}
 g.fill()
 }
 for(let j=0;j<24000;j++){
 g.fillStyle=rand()<.5?'#281d162b':'#f6edd62a';g.fillRect(rand()*w,rand()*h,1,1+rand()*5)
 }
 })
 const bark=mat(0xece3d6,{map:barkMap,roughness:.94})
 const limb=new T.CylinderGeometry(.318,.5,1,9)
 const v=(x,y,z)=>new T.Vector3(x,y,z)
 function branch(a,b,w){
 const dir=b.clone().sub(a),mid=a.clone().lerp(b,.5)
 const q=new T.Quaternion().setFromUnitVectors(v(0,1,0),dir.clone().normalize())
 const rot=new T.Euler().setFromQuaternion(q,'YXZ')
 part(limb,bark,mid.x,mid.y,-mid.z,w,dir.length+w*.49,w,rot.y,rot.z,rot.x)
 }
 const leaves=tex(512,512,g=>{
 for(let j=0;j<320;j++){
 const a=rand()*6.28,r=219*Math.sqrt(rand())
 g.save();g.translate(256+Math.cos(a)*r,256+Math.sin(a)*r*.91);g.rotate(rand()*6.28)
 const scale=.46+rand()*.79;g.scale(scale,scale)
 g.fillStyle=['#586627','#73872e','#9bab4e','#949e39','#374f21','#b9ac4b'][j%6]
 g.beginPath();g.moveTo(0,12)
 for(let [x,y] of [[-21,9],[-11,1],[-24,-10],[-7,-9],[0,-26],[7,-9],[24,-10],[11,1],[18,8]])g.lineTo(x,y)
 g.fill();g.strokeStyle='#c0b266a1';g.lineWidth=1.6;g.beginPath();g.moveTo(0,20);g.lineTo(0,-19);g.stroke();g.restore()
 }
 })
 const wind={value:0}
 const leaf=mat(0xffffff,{map:leaves,side:T.DoubleSide,alphaTest:.42,emissiveMap:leaves,emissive:0x565746})
 const card=new T.PlaneGeometry(1,1,2,2)
 const deform=shader=>{
 shader.uniforms.windTime=wind
 shader.vertexShader='uniform float windTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 vec3 pos=instanceMatrix[3].xyz;
 float gust=sin(pos.z*.81+windTime*1.45)+.39*sin(pos.x*3.1+windTime*3.7);
 transformed.x+=.035*gust*(uv.y+.2);
 transformed.y+=.018*gust*(uv.x+.3);`)
 }
 leaf.onBeforeCompile=deform
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:leaves,alphaTest:.42,side:T.DoubleSide})
 depth.onBeforeCompile=deform
 const soil=mat(0x4c4335)
 function planeTree(x,s){
 const trunk=v(x,0,-s),fork=v(x+rand()*.24-.12,2.52+rand()*.44,-s+rand()*.25)
 const waist=trunk.clone().lerp(fork,.4).add(v(.073,0,-.045))
 branch(trunk,waist,.65);branch(waist,fork,.51)
 if(Math.abs(x)<4){
 box(soil,x,.014,s,.87,.03,1.47)
 for(let i=0;i<13;i++)box(0x393532,x,.036,s+i*.115-.69,.86,.04,.063)
 }
 const az=rand()*6.28
 for(let i=0;i<5;i++){
 const a=az+i*2.4,reach=2.15+rand()*1.53
 const elbow=fork.clone().add(v(Math.cos(a)*.67,.77+rand()*.45,Math.sin(a)*.67))
 const end=trunk.clone().add(v(Math.cos(a)*reach,5.1+rand()*2.9,Math.sin(a)*reach))
 const middle=elbow.clone().lerp(end,.5).add(v(rand()*.57-.28,.21,rand()*.47-.22))
 branch(fork,elbow,.29);branch(elbow,middle,.211);branch(middle,end,.145)
 for(let j=0;j<5;j++){
 const theta=a+2.4*j,sz=1.33+rand()
 const tip=end.clone().add(v(Math.cos(theta)*sz,rand()*2.1-.36,Math.sin(theta)*sz))
 const from=middle.clone().lerp(end,rand())
 const joint=from.clone().lerp(tip,.5).add(v(.14,.37,-.04))
 branch(from,joint,.085);branch(joint,tip,.05)
 for(let k=0;k<11;k++){
 const c=joint.clone().lerp(tip,rand()*1.4).add(v(rand()*1.24-.62,rand()*1.27-.47,rand()*1.38-.69))
 part(card,leaf,c.x,c.y,-c.z,1.25+rand(),1.15+rand(),1,rand()*6.28,rand()*2,rand()*2.95)
 }
 }
 }
 }
 return {planeTree,leaf,depth,wind}
}
