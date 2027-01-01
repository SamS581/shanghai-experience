import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {worldEN} from './heritage-geometry.js';
const V=(x,y,z)=>new T.Vector3(x,y,z), M=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z);
const wrap=(x,L)=>(x%L+L)%L;
const interval={a:-105,b:135,crossS:-132.59435};
function interpol(rows,s,k){let i=rows.findIndex(x=>x[0]>=s);i=Math.max(1,i<0?rows.length-1:i);const a=rows[i-1],b=rows[i],t=(s-a[0])/(b[0]-a[0]);return a[k]+t*(b[k]-a[k]);}
function laneCenter(rows,s,lane){const a=Math.min(interpol(rows,s,5),interpol(rows,s,6)),b=Math.max(interpol(rows,s,5),interpol(rows,s,6));return lane<2?a+(lane===0?-1.825:1.825):b+(lane===2?-1.825:1.825);}
// Deliberate source-neutral modern vehicles at street distance. Full curved
// section lofts, separate cabin glass, tyres/rims and lamps. Not brand scans,
// no plate or logos fabricated. Original source survey shows modern sedans,
// taxis and buses in exactly this lower road, not specific makes/positions.
function loft(sections,profile){
 const P=[],U=[],I=[];const n=profile(sections[0]).length;
 sections.forEach((s,j)=>{const a=profile(s);a.forEach(([x,y],i)=>{P.push(x,y,s[0]);U.push(i/n,j/(sections.length-1));});if(j)for(let i=0;i<n;i++){let p=(j-1)*n+i,q=(j-1)*n+(i+1)%n,r=j*n+i,t=j*n+(i+1)%n;I.push(p,r,q,q,r,t);}});
 for(let i=1;i<n-1;i++){I.push(0,i,i+1);let k=(sections.length-1)*n;I.push(k,k+i+1,k+i);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g;
}
function quad(a,b,c,d){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...d],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();return g;}
function vehiclePrototype(bus){
 const paint=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.27,metalness:.40,clearcoat:.70,clearcoatRoughness:.20});
 const trim=new T.MeshStandardMaterial({color:0x303335,roughness:.75,metalness:.10});
 const glass=new T.MeshPhysicalMaterial({color:0x53646e,roughness:.14,metalness:.12,clearcoat:.70,clearcoatRoughness:.10,envMapIntensity:1.4,side:T.DoubleSide});
 const tire=new T.MeshStandardMaterial({color:0x222020,roughness:.90}),rim=new T.MeshStandardMaterial({color:0x92979a,metalness:.78,roughness:.34});
 const front=new T.MeshStandardMaterial({color:0xefeadc,emissive:0xffe6b3,emissiveIntensity:1.3,roughness:.22}),rear=new T.MeshStandardMaterial({color:0x7d201a,emissive:0xff2e16,emissiveIntensity:1.3,roughness:.25});front.side=rear.side=T.DoubleSide;
 const accent=new T.MeshStandardMaterial({color:0x718e87,roughness:.39,metalness:.25});
 const map=new Map(),add=(m,g,matrix=null)=>{if(matrix)g.applyMatrix4(matrix);if(g.index)g=g.toNonIndexed();const a=map.get(m)||[];a.push(g);map.set(m,a);};
 function box(m,x,y,z,w,h,d){add(m,new T.BoxGeometry(w,h,d),M(x,y,z));}
 function seg(m,a,b,r){const d=b.clone().sub(a);if(d.length()<1e-5)return;const g=new T.CylinderGeometry(r,r,d.length(),7);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));g.translate(...a.clone().lerp(b,.5).toArray());add(m,g);}
 const len=bus?10.95:4.65,W=bus?1.235:.94,r=bus?.49:.335,wheel=bus?[-3.4,3.54]:[-1.40,1.39],base=bus?.50:.22;
 function profile([z,w,y0,y1]){return [[-w*.63,y0],[-w*.94,y0+.10],[-w,y0+(y1-y0)*.43],[-w*.94,y1-.09],[-w*.75,y1],[w*.75,y1],[w*.94,y1-.09],[w,y0+(y1-y0)*.43],[w*.94,y0+.10],[w*.63,y0]];}
 // Dense graduated sections provide the curved body shell; wheel-well arches
 // actually open the side cross-section rather than black circles on a box.
 let sections=[];for(let i=0;i<=42;i++){
  const z=-len/2+len*i/42,u=z/(len/2),abs=Math.abs(u),w=W*(1-.12*Math.pow(abs,7));let lo=base;
  for(const zc of wheel){const d=Math.abs(z-zc);if(d<r+.055)lo=Math.max(lo,r+.02+Math.sqrt(Math.max(0,(r+.055)**2-d*d))-.035);}
  const hi=bus?2.99-.14*Math.pow(abs,8):.91+.13*(1-Math.pow(abs,5))-.09*Math.pow(abs,9);sections.push([z,w,Math.min(lo,hi-.10),hi]);
 }
 add(paint,loft(sections,profile));
 // Actual tire wheel axes and metallic rims, separate tread-equivalent shell.
 for(const c of wheel)for(const sign of [-1,1]){
  const x=sign*(W-.11),width=bus?.275:.22;
  let t=new T.CylinderGeometry(r,r,width,24,1);t.rotateZ(Math.PI/2);t.translate(x,r+.012,c);add(tire,t);
  let q=new T.CylinderGeometry(r*.66,r*.66,.034,20);q.rotateZ(Math.PI/2);q.translate(x+sign*(width*.5+.013),r+.012,c);add(rim,q);
  let k=new T.CylinderGeometry(r*.40,r*.40,.038,16);k.rotateZ(Math.PI/2);k.translate(x+sign*(width*.5+.023),r+.012,c);add(trim,k);
  for(let j=0;j<5;j++){let a=2*Math.PI*j/5;seg(rim,V(x+sign*(width*.5+.04),r+.012,c),V(x+sign*(width*.5+.04),r+.012+Math.cos(a)*r*.60,c+Math.sin(a)*r*.60),r*.052);}
 }
 if(!bus){
   // Profiled, sloped front and rear cabin shell. The paint roof and metal
   // pillars physically separate four side windows and the windscreen.
   const cab=[[-1.24,.79,.93,.97,.74],[-.84,.81,.97,1.38,.60],[-.45,.82,.98,1.48,.65],[.42,.82,.98,1.47,.65],[.79,.81,.98,1.38,.62],[1.22,.78,.94,.98,.70]];
   add(glass,loft(cab,a=>[[-a[1],a[2]],[-a[4],a[3]],[a[4],a[3]],[a[1],a[2]]]));
   const roof=[[-.80,.59,1.40],[-.42,.65,1.49],[.42,.65,1.48],[.80,.59,1.39]];
   let p=[],u=[],ix=[];for(let i=0;i<roof.length;i++){let [z,w,h]=roof[i];p.push(-w,h,z,w,h,z);u.push(0,i/(roof.length-1),1,i/(roof.length-1));if(i){let j=2*i;ix.push(j-2,j,j-1,j-1,j,j+1);}}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(u,2));geo.setIndex(ix);geo.computeVertexNormals();add(paint,geo);
   for(const a of [cab[1],[-.04,.82,.98,1.48,.65],cab[4]])for(const sign of [-1,1])seg(trim,V(sign*a[1],a[2],a[0]),V(sign*a[4],a[3],a[0]),.043);
   for(const sign of [-1,1]){box(trim,sign*.91,.91,.20,.10,.045,.36);box(paint,sign*.95,1.05,.74,.15,.11,.26);box(trim,sign*.97,1.05,.77,.03,.072,.16);}
   for(const sign of [-1,1]){let x=sign*.59;add(front,quad([x-.29,.68,len*.5-.035],[x+.28,.68,len*.5-.035],[x+.24,.81,len*.5-.085],[x-.29,.84,len*.5-.115]));add(rear,quad([x-.27,.65,-len*.5+.04],[x+.27,.65,-len*.5+.04],[x+.22,.77,-len*.5+.085],[x-.26,.78,-len*.5+.085]));}
   box(trim,0,.49,len*.5-.012,.78,.18,.065);box(trim,0,.46,-len*.5+.012,.46,.115,.08);
 }else{
   // Regular modern bus, broad transparent-looking side panes and actual
   // panel/frame segmentation. Anonymous muted livery, never false destination text.
   for(const sign of [-1,1])for(let i=0;i<7;i++){
    const z=-4.15+i*1.35,x=sign*(W+.008);add(glass,quad([x,1.64,z-.60],[x,1.64,z+.60],[x,2.72,z+.60],[x,2.72,z-.60]));box(trim,x,2.17,z+.641,.035,1.14,.065);
   }
   add(glass,quad([-1.07,1.59,len*.5-.015],[1.07,1.59,len*.5-.015],[1.0,2.78,len*.5-.095],[-1.0,2.78,len*.5-.095]));
   add(glass,quad([1.0,1.9,-len*.5+.015],[-1.0,1.9,-len*.5+.015],[-1.0,2.71,-len*.5+.095],[1.0,2.71,-len*.5+.095]));
   for(const sign of [-1,1]){box(accent,sign*(W-.006),1.22,0,.026,.29,10.52);box(trim,sign*1.28,2.25,4.87,.15,.15,.39);box(front,sign*.86,.74,len*.5-.006,.42,.19,.05);box(rear,sign*.91,.78,-len*.5+.005,.30,.34,.05);}
   box(trim,0,.50,len*.5-.002,1.32,.24,.055);
 }
 const batches=[...map].map(([m,parts])=>{let geometry=mergeGeometries(parts,false);parts.forEach(x=>x.dispose());if(!geometry)throw Error('traffic prototype mesh merge');return {geometry,material:m,paint:m===paint};});
 return {batches,front,rear,len,width:2*W,triangles:batches.reduce((n,x)=>n+x.geometry.attributes.position.count/3,0)};
}
export function addHeritageTrafficV9(scene,rows,profile,{enabled=false}={}){
 const group=new T.Group();group.name='source-bounded anonymous lower-road traffic V9 (optional)';scene.add(group);const L=interval.b-interval.a,records=[];if(!enabled)return {group,count:0,update(){},audit(){return {enabled:false}}};
 // Exactly two directional lanes per mapped carriageway, five vehicles each.
 // Source survey establishes busy moving traffic, not precise identities or routes.
 for(let lane=0;lane<4;lane++)for(let i=0;i<5;i++)records.push({lane,dir:lane<2?-1:1,offset:i*L/5+lane*11+23,speed:5.0+lane*.48,bus:(lane===1&&i===1)||(lane===2&&i===3),color:[0xb8b8b4,0x32747e,0x3c4047,0xd3cfc2,0x7a2827,0x181b1c,0xaab4ba][(i*5+lane*3)%7]});
 const pools=[false,true].map(bus=>{const proto=vehiclePrototype(bus),r=records.filter(x=>x.bus===bus),meshes=proto.batches.map(x=>{const m=new T.InstancedMesh(x.geometry,x.material,r.length);m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);if(x.paint)r.forEach((a,i)=>m.setColorAt(i,new T.Color(a.bus?0xd4d1cb:a.color)));group.add(m);return m;});return {proto,records:r,meshes};});
 const obj=new T.Object3D();
 function update(t=0,mode='dusk'){
  for(const po of pools){po.proto.front.emissiveIntensity=mode==='day'?0:mode==='dusk'?.95:1.2;po.proto.rear.emissiveIntensity=mode==='day'?0:mode==='dusk'?.92:1.1;
   po.records.forEach((a,i)=>{const s=interval.a+wrap(a.offset+a.dir*a.speed*t,L),e=laneCenter(rows,s,a.lane),d=.45,front=worldEN(laneCenter(rows,s+d*a.dir,a.lane),s+d*a.dir,profile.grade(s+d*a.dir)-.009),back=worldEN(laneCenter(rows,s-d*a.dir,a.lane),s-d*a.dir,profile.grade(s-d*a.dir)-.009);obj.position.copy(worldEN(e,s,profile.grade(s)-.009));obj.quaternion.setFromUnitVectors(V(0,0,1),front.sub(back).normalize());const active=s>interval.a+6&&s<interval.b-6;obj.scale.setScalar(active?1:0);obj.updateMatrix();for(const m of po.meshes)m.setMatrixAt(i,obj.matrix);});for(const m of po.meshes)m.instanceMatrix.needsUpdate=true;
  }
 }
 function audit(){let minLaneClearance=Infinity,minOppClearance=Infinity,n=0;for(let s=interval.a;s<=interval.b;s+=1){const centers=Array.from({length:4},(_,i)=>laneCenter(rows,s,i)),a=Math.min(interpol(rows,s,5),interpol(rows,s,6))-3.65,b=Math.max(interpol(rows,s,5),interpol(rows,s,6))+3.65;for(let l=0;l<4;l++){minLaneClearance=Math.min(minLaneClearance,centers[l]-a-1.235,b-centers[l]-1.235);if(l)minOppClearance=Math.min(minOppClearance,centers[l]-centers[l-1]-2.47);n++;}}
  const sourceCrossingGap=interval.a-5.48-(interval.crossS+2.10);if(minLaneClearance<.30||minOppClearance<.25||sourceCrossingGap<10)throw Error('V9 traffic crosses modeled bounds');return {enabled:true,vehicles:records.length,sedans:18,buses:2,laneSamples:n,minOutsideLaneMarginM:minLaneClearance,minInterVehicleLaneGapM:minOppClearance,minimumSameLaneSpacingM:L/5-10.95,sourceCrossingGapM:sourceCrossingGap,vehicleTriangles:pools.reduce((n,p)=>n+p.proto.triangles*p.records.length,0),instancedDrawBatches:pools.reduce((n,p)=>n+p.meshes.length,0),limits:'Illustrative bounded lane traffic, not live routes or current road permission. No crowd or exact vehicle identity.'};
 }
 update();audit();return {group,count:records.length,update,audit};
}
