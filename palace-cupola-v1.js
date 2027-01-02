/** Optional bounded north-east Palace roof lantern. No survey claim; no photo pixels. */
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const BASE=28.7,R=2.65,CROWN=2.98,SKIRT=1.58,UP=new T.Vector3(0,1,0);
const srcCenter=[95.15070808333017,0,-334.0943499999389];
const digest=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength))),x=>x.toString(16).padStart(2,'0')).join('');
function trimNative(g,remove){
 const n=g.attributes.position.count,newG=new T.BufferGeometry(),mask=new Uint8Array(n/3);for(const j of remove)mask[j]=1;
 if(g.index||g.groups.length||Object.keys(g.morphAttributes).length||n%3)throw Error('Unsupported original fallback geometry');
 for(const [name,a] of Object.entries(g.attributes)){if(a.isInterleavedBufferAttribute)throw Error('Native fallback interleaved buffer');
  const C=a.array.constructor,A=new C((n-remove.length*3)*a.itemSize);let off=0;
  for(let i=0;i<n/3;i++)if(!mask[i]){const chunk=a.array.subarray(i*3*a.itemSize,(i+1)*3*a.itemSize);A.set(chunk,off);off+=chunk.length;}
  newG.setAttribute(name,new T.BufferAttribute(A,a.itemSize,a.normalized));}
 newG.name=g.name+' cupola fallback removed';newG.computeBoundingBox();newG.computeBoundingSphere();return newG;
}
export async function bindPalaceCupola({group,pins,brickTextures=null,enabled=false}){
 if(pins.total!==1752||pins.lowerHeightM!==BASE||pins.radiusM!==4.25)throw Error('Cupola audit contract mismatch');
 const center=new T.Vector3(...srcCenter);const opts=pins.rows.filter(x=>x.selectForReplacement),records=[];
 if(opts.length!==8)throw Error('Cupola audit material count mismatch');
 // Exact indexed batch identity, all native geometry hashes and selected triangle hashes before modification.
 for(const row of opts){
  const o=group.children[row.i],g=o?.geometry;
  if(!o?.isMesh||o.material.userData.heritageMaterial!==row.material||g.index||g.attributes.position.count!==row.triangles*3)throw Error('Cupola source batch changed '+row.material);
  for(const [attr,h] of [['position',row.positionSHA256],['normal',row.normalSHA256],['uv',row.uvSHA256]])if(await digest(g.attributes[attr].array)!==h)throw Error('Cupola native '+row.material+' '+attr+' changed');
  let chosen=[],cross=0;const p=g.attributes.position.array;
  for(let j=0;j<p.length;j+=9){const h=[],r=[];for(let k=0;k<3;k++){h.push(p[j+k*3+1]-pins.grade);r.push(Math.hypot(p[j+k*3]-center.x,p[j+k*3+2]-center.z));}
   if(Math.max(...h)<BASE-5e-5||Math.min(...r)>pins.radiusM)continue;
   if(h.every(x=>x>=BASE-5e-5)&&r.every(x=>x<=pins.radiusM))chosen.push(j/9);else cross++;
  }
  if(chosen.length!==row.inside||cross||await digest(new Uint32Array(chosen))!==row.selectedTriIndicesSHA256)throw Error('Cupola fallback index/cross changed '+row.material);
  records.push({o,g,chosen,trimmed:trimNative(g,chosen)});
 }
 const c=createCupolaGeometry(center,pins.grade,brickTextures);group.add(c.group);
 const originally=group.children.filter(x=>x!==c.group).map(x=>[x,x.geometry,x.material]);
 const state={on:false};function apply(on){state.on=!!on;for(const r of records)r.o.geometry=on?r.trimmed:r.g;c.group.visible=!!on;}
 apply(enabled);
 return {group:c.group,setMode:mode=>c.setMode(mode),setEnabled(on){apply(on);return this.audit()},audit(){return {enabled:state.on,suppressedNativeTriangles:records.reduce((n,r)=>n+r.chosen.length,0),candidateTriangles:c.triangles,candidateDraws:c.group.children.length,baselineRestored:!state.on&&records.every(r=>r.o.geometry===r.g)&&!c.group.visible,nonTargetsUnchanged:originally.filter(([o])=>!records.some(r=>r.o===o)).every(([o,g,m])=>o.geometry===g&&o.material===m),maxCrownRadiusM:CROWN,skirtRatio:SKIRT/CROWN,lanternRatio:R/CROWN,arches:c.arches};}};
}
export function createCupolaGeometry(center,grade=0,brickTextures=null){
 const group=new T.Group();group.name='source-bounded Palace northeast lantern';const mats=new Map(),parts=new Map();
 function material(name,args){const m=new T.MeshStandardMaterial(args);m.name=name;mats.set(name,m);return m;}
 const wall=material('cupola neutral ceramic face',{color:brickTextures?0xffffff:0x9ea2a4,roughness:.92,side:T.DoubleSide});
 if(brickTextures){for(const [slot,prop] of [['color','map'],['normal','normalMap'],['roughness','roughnessMap']]){const t=brickTextures[slot].clone();t.wrapS=t.wrapT=T.RepeatWrapping;t.channel=0;t.repeat.set(1,1);t.anisotropy=8;t.needsUpdate=true;wall[prop]=t;}wall.normalScale.set(.48,.48);}
 const trim=material('cupola terracotta archivolts',{color:0xb67751,roughness:.72}),crown=material('cupola pale projecting cornice',{color:0xd9bf8d,roughness:.76}),
 plinth=material('cupola dark brown belt',{color:0x5c4235,roughness:.79}),frame=material('cupola dark timber sash',{color:0x332a23,roughness:.56}),
 copper=material('cupola aged copper green',{color:0x205847,roughness:.45,metalness:.43}),
 pane=material('cupola warm interior pane',{color:0xd7b88c,roughness:.24,emissive:0xffbd71,emissiveIntensity:.3}),
 backdrop=material('cupola shadow backing',{color:0x20201f,roughness:.95});
 function add(m,g,matrix,wallUV=false){if(g.index)g=g.toNonIndexed();if(wallUV){const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/.87,p.getY(i)/1.44);}g.applyMatrix4(matrix);if(!parts.has(m))parts.set(m,[]);parts.get(m).push(g);}
 const world=new T.Matrix4().makeTranslation(center.x,grade,center.z);
 const lathe=(m,points,n=8)=>add(m,new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),n),world);
 // Same mapped existing lantern footprint; source-inspired proportional cornice, not survey.
 lathe(plinth,[[0,BASE],[2.60,BASE],[2.62,28.79],[2.60,28.93],[2.48,28.96],[0,28.96]]);
 lathe(wall,[[2.48,28.95],[2.63,29.13],[2.63,29.30]]);lathe(plinth,[[2.64,29.19],[2.72,29.24],[2.72,29.34],[2.65,29.39]]);
 const ring=Array.from({length:8},(_,i)=>new T.Vector3(center.x+R*Math.sin(i*Math.PI/4),grade,center.z+R*Math.cos(i*Math.PI/4)));
 const glazingMat=new T.MeshPhysicalMaterial({color:0xc2b7a4,roughness:.16,metalness:0,transparent:true,opacity:.27,depthWrite:false,clearcoat:.4,ior:1.5,side:T.DoubleSide});
 glazingMat.name='cupola exterior glazing pane';
 const arches=[];
 function styleRect(s,x0,y0,x1,y1){s.moveTo(x0,y0);s.lineTo(x1,y0);s.lineTo(x1,y1);s.lineTo(x0,y1);s.closePath();}
 function arched(s,x,lo,spring,r){s.moveTo(x-r,lo);s.lineTo(x+r,lo);s.lineTo(x+r,spring);for(let i=0;i<=24;i++){let a=i*Math.PI/24;s.lineTo(x+r*Math.cos(a),spring+r*Math.sin(a));}s.lineTo(x-r,lo);s.closePath();}
 for(let i=0;i<8;i++){
  let a=ring[i],b=ring[(i+1)%8],u=b.clone().sub(a).normalize(),n=u.clone().cross(UP),mid=a.clone().add(b).multiplyScalar(.5);
  if(n.dot(mid.clone().sub(center))<0){[a,b]=[b,a];u=b.clone().sub(a).normalize();n=u.clone().cross(UP);}
  const mat=new T.Matrix4().makeBasis(u,UP,n).setPosition(a),L=a.distanceTo(b),x=L*.5,r=L*.45*.5,lo=30.04,spring=31.62,top=spring+r;
  const transform=(x,y,z)=>mat.clone().multiply(new T.Matrix4().makeTranslation(x,y,z));
  const box=(m,x,y,z,w,h,d)=>add(m,new T.BoxGeometry(w,h,d),transform(x,y,z));
  const S=new T.Shape();styleRect(S,0,29.35,L,32.72);const hole=new T.Path();arched(hole,x,lo,spring,r);S.holes.push(hole);
  add(wall,new T.ExtrudeGeometry(S,{depth:.46,bevelEnabled:false,curveSegments:12}),transform(0,0,-.46),true);
  // Real octagonal brick wall and recess, arched cap with molded outer bands and keystone.
  for(const [rr,w,z] of [[r,.13,.06],[r+.13,.075,.10]]){
   const Q=new T.Shape();for(let j=0;j<=32;j++){let t=j*Math.PI/32;let px=x+rr*Math.cos(t),py=spring+rr*Math.sin(t);if(j===0)Q.moveTo(px,py);else Q.lineTo(px,py);}
   for(let j=32;j>=0;j--){let t=j*Math.PI/32;Q.lineTo(x+(rr+w)*Math.cos(t),spring+(rr+w)*Math.sin(t));}Q.closePath();
   add(trim,new T.ExtrudeGeometry(Q,{depth:.08,bevelEnabled:false}),transform(0,0,z));
   for(const q of [-1,1])box(trim,x+q*(rr+w*.5),(lo+spring)/2,z+.03,w,spring-lo,.10);
  }
  // Projecting solid keystone above arch and paired sill moulding.
  box(trim,x,top+.19,.14,.18,.27,.15);box(crown,x,lo-.065,.12,r*2+.32,.12,.35);
  box(plinth,x,lo-.16,.07,r*2+.20,.06,.24);
  const glazing=new T.Shape();arched(glazing,x,lo+.045,spring,r-.045);add(glazingMat,new T.ShapeGeometry(glazing),transform(0,0,-.31));add(pane,new T.ShapeGeometry(glazing),transform(0,0,-.52));
  // Source simple arch transom; no radial spokes.
  box(frame,x,spring-.015,-.27,r*2-.08,.075,.075);
  for(const q of [-1,1])box(frame,x+q*(r-.04),(lo+spring)/2,-.27,.065,spring-lo,.065);
  box(frame,x,lo+.045,-.27,r*2-.08,.063,.065);box(backdrop,x,(lo+top)/2,-.61,r*2-.03,top-lo+.12,.06);
  arches.push({center:mid.toArray(),normal:n.toArray(),x,L,width:r*2,lo,spring,top});
 }
 // Eight-sided crown lip, projecting to R2.98; actual narrower green roof.
 lathe(crown,[[R,32.61],[R,32.72],[2.80,32.79],[2.80,32.90],[2.94,32.96],[CROWN,33.08],[CROWN,33.27],[2.89,33.34],[1.61,33.34],[1.61,33.12],[R,32.61]]);
 lathe(copper,[[0,33.17],[SKIRT,33.17],[1.55,33.32],[1.46,33.48],[1.45,33.76],[1.50,33.84],[1.39,33.93],[1.18,34.07],[.92,34.22],[.66,34.34],[.39,34.45],[.18,34.52],[0,34.53]],32);
 // Narrow central finial visible in N13/N14; authored height relative to cap, no survey.
 add(copper,new T.CylinderGeometry(.032,.050,1.22,12),new T.Matrix4().makeTranslation(center.x,grade+35.14,center.z));add(copper,new T.SphereGeometry(.11,12,8),new T.Matrix4().makeTranslation(center.x,grade+34.55,center.z));
 let triangles=0;
 for(const [m,list] of parts){const merged=mergeGeometries(list,false);if(!merged)throw Error('Failed to batch cupola material '+m.name);merged.computeBoundingSphere();merged.computeBoundingBox();triangles+=merged.attributes.position.count/3;group.add(new T.Mesh(merged,m));for(const g of list)g.dispose();}
 function setMode(mode){const d=mode==='day'?0:mode==='night'?.75:.53;pane.emissiveIntensity=d*1.35;crown.emissive.set(0xe6a45e);crown.emissiveIntensity=d*.22;trim.emissive.set(0xdf9a5d);trim.emissiveIntensity=d*.075;}
 setMode('dusk');return {group,triangles,arches,setMode};
}
export async function preparePalaceCupola(group,pins,brickPins,{path='./palace-brick-v1-assets',enabled=false}={}){
 const maps={};
 try{await Promise.all(Object.entries(brickPins.files).map(async ([slot,info])=>{if(!['color','normal','roughness'].includes(slot))throw Error('Unexpected brick texture slot');
  const u=new URL(path+'/'+info.file,location.href);if(u.origin!==location.origin)throw Error('Cupola same-origin texture only');
  const res=await fetch(u,{redirect:'error'});if(!res.ok)throw Error('Cupola source HTTP '+res.status);const bytes=await res.arrayBuffer();if(bytes.byteLength!==info.bytes||await digest(new Uint8Array(bytes))!==info.sha256)throw Error('Cupola brick source integrity mismatch '+slot);
  const local=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));try{const t=await new T.TextureLoader().loadAsync(local);maps[slot]=t;if(t.image.width!==brickPins.width||t.image.height!==brickPins.height)throw Error('Cupola source texture dimensions');t.colorSpace=slot==='color'?T.SRGBColorSpace:T.NoColorSpace;}finally{URL.revokeObjectURL(local);}
 }));
 if(Object.keys(maps).length!==3)throw Error('Incomplete Cupola brick textures');return await bindPalaceCupola({group,pins,brickTextures:maps,enabled});}
 finally{for(const t of Object.values(maps))t.dispose();}
}

