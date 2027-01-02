// Source-specific optional western Henan context. OSM footprints exact;
// facade proportions visually estimated, not surveyed. No photo pixels.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {toWorld} from './bund-frame.js';
import data from './reference/west-terminus-v1-map.json' with {type:'json'};
export const WEST_TERMINUS_IDS=data.buildings.map(b=>b.id);
const C=(v)=>new T.Color(v);
const P=(p,y=0)=>new T.Vector3(...toWorld(p[0],p[1],y));
const segment=(a,b,area)=>{const u=b.clone().sub(a);const length=u.length();u.multiplyScalar(1/length);const n=new T.Vector3(u.z,0,-u.x).multiplyScalar(Math.sign(area));return {a,b,u,n,length,angle:Math.atan2(-u.z,u.x)}};
const centroid=ps=>ps.reduce((a,p)=>a.add(p),new T.Vector3()).multiplyScalar(1/ps.length);
const inward=(ps,f)=>{const c=centroid(ps);return ps.map(p=>c.clone().add(p.clone().sub(c).multiplyScalar(f)));};
const polygonArea=ps=>ps.reduce((a,p,i)=>a+p.x*ps[(i+1)%ps.length].z-p.z*ps[(i+1)%ps.length].x,0)/2;
const rng=(i,j,k)=>((Math.imul(i+1,1664525)^Math.imul(j+9,1013904223)^Math.imul(k+7,374761393))>>>0)/4294967295;
export function addWestTerminusV1(scene,{terrainPlan=null,enabled=false,sandstone=null,tile=null,sourceIds=[],capturePrimitive=null}={}) {
 const already=new Set(sourceIds.map(String));
 for(const id of WEST_TERMINUS_IDS)if(already.has(id))throw Error(`West terminus duplicate ${id}: exclude exact source ID first`);
 const group=new T.Group();group.name='Henan verified mapped architectural context candidate';scene.add(group);group.visible=enabled;
 const mats={};const mat=(key,color,roughness=.8,extra={})=>mats[key]=new T.MeshStandardMaterial({name:'Henan '+key,color,roughness,...extra});
 const limestone=mat('NEW ONE limestone',0xd6c6a9,.76),limestoneHi=mat('NEW ONE cornice',0xe8dbc4,.73),limestoneDark=mat('NEW ONE base plinth',0x847970,.8),mallFrame=mat('NEW ONE bronze-black frames',0x282e2d,.36,{metalness:.48}),mallGlass=mat('NEW ONE blue gray glazing',0x345863,.24,{metalness:.33}),mallGlass2=mat('NEW ONE reflective glazing',0x405e6b,.30,{metalness:.28}),mallShop=mat('NEW ONE retail backing',0x79614b,.4),mallLight=mat('NEW ONE warm window backing',0x8e785b,.45,{emissive:0xffcb8b,emissiveIntensity:0}),lightStrip=mat('warm cornice luminaire',0x95816f,.48,{emissive:0xffb54a,emissiveIntensity:0}),screen=mat('corner LED neutral media',0x273b4d,.45,{emissive:0x9caec6,emissiveIntensity:0}),roof=mat('roof membrane zinc gray',0x474e51,.89),copper=mat('dark bronze trim',0x4c3a2e,.55,{metalness:.4});
 const electricTile=mat('181 pale ceramic tile',0xa9a198,.88),electricTrim=mat('181 Deco relief',0xc8b7a3,.78),electricBase=mat('181 pale stone base',0xc2bdb2,.76),electricShadow=mat('181 inset window surround',0x454947,.8),electricGlass=mat('181 dark windows',0x293d49,.32,{metalness:.21});
 const towerPier=mat('201 tower bronze stone',0x887b6f,.68),towerSpandrel=mat('201 tower spandrel',0x77766f,.66),towerGlass=mat('201 tower deep blue windows',0x436271,.22,{metalness:.3}),towerLight=mat('201 occupied glazing',0x8f8067,.5,{emissive:0xffce88,emissiveIntensity:0});
 // Optional existing source textures; cloned only here to preserve shared settings. Default geometry/material is self-contained.
 for(const [m,tex] of [[limestone,sandstone],[electricTile,tile]])if(tex){for(const [field,source] of Object.entries(tex)){if(source?.isTexture){const t=source.clone();t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1,1);t.needsUpdate=true;m[field]=t;}}}
 let batches=new Map(),reports=[],primitiveCount=0,activeBuildingId=null;
 function put(m,g){capturePrimitive?.(activeBuildingId,m,g);let arr=batches.get(m);if(!arr)batches.set(m,arr=[]);arr.push(g);primitiveCount++;}
 function box(m,f,u,y,w,h,d,offset=0){if(w<=.001||h<=.001||d<=.001)return;const pos=f.a.clone().addScaledVector(f.u,u).addScaledVector(f.n,offset);pos.y=y;const g=new T.BoxGeometry(w,h,d);g.rotateY(f.angle);g.translate(pos.x,pos.y,pos.z);put(m,g);}
 function surface(m,ps,y){const sh=new T.Shape(ps.map(p=>new T.Vector2(p.x,-p.z)));const g=new T.ShapeGeometry(sh);g.rotateX(-Math.PI/2);g.translate(0,y,0);put(m,g);}
 function facePanels(f,g0,g1,y0,y1,windowW,matWall,matGlass,matFrame,seed,{lit=null,double=false,recess=.35,grid=0}={}){
  // Wall built around actual apertures: no opaque window plane at face.
  const center=(g0+g1)/2,w=g1-g0,h=y1-y0;const side=(w-windowW)/2;
  const lo=y0+h*.19,hi=y1-h*.15;
  box(matWall,f,g0+side*.5,(y0+y1)/2,side,h,.38,-.16);box(matWall,f,g1-side*.5,(y0+y1)/2,side,h,.38,-.16);
  box(matWall,f,center,(y0+lo)/2,windowW,lo-y0,.38,-.16);box(matWall,f,center,(hi+y1)/2,windowW,y1-hi,.38,-.16);
  // Dark reveal sidewall, sill and head, and recessed opaque physically lit glazing.
  for(const s of [-1,1])box(matFrame,f,center+s*(windowW/2-.035),(lo+hi)/2,.07,hi-lo,recess+.16,-recess*.45);
  box(matFrame,f,center,lo+.045,windowW,.09,recess+.16,-recess*.45);box(matFrame,f,center,hi-.045,windowW,.09,recess+.16,-recess*.45);
  box(lit&&rng(seed,Math.round(center),Math.round(y0))>.79?lit:matGlass,f,center,(lo+hi)/2,windowW-.12,hi-lo-.12,.06,-recess);
  if(double)box(matFrame,f,center,(lo+hi)/2,.10,hi-lo,.13,-recess+.04);
  if(grid){for(let j=1;j<grid;j++)box(matFrame,f,center,lo+(hi-lo)*j/grid,windowW,.052,.09,-recess+.04);for(const q of [-.25,.25])box(matFrame,f,center+windowW*q,(lo+hi)/2,.048,hi-lo,.07,-recess+.035);}else box(matFrame,f,center,lo+(hi-lo)*.72,windowW,.09,.13,-recess+.04);
 }
 function steppedCornice(f,y,m=limestoneHi){for(const [d,h,off] of [[.28,.25,.10],[.55,.18,.16],[.73,.14,.19]])box(m,f,f.length/2,y+h*.5,f.length+.12,h,d,off);}
 function arch(f,c,y,w,h,wall,glazing,frame){
  // Actual masonry ring with curved arch aperture: geometry at face, offset depth.
  const r=w/2,spring=y+h-r; const n=20,positions=[];
  const v=(x,Y,off)=>{const p=f.a.clone().addScaledVector(f.u,x).addScaledVector(f.n,off);return [p.x,Y,p.z]};
  for(let i=0;i<n;i++){
   const a=Math.PI*i/n,b=Math.PI*(i+1)/n,rr=r+.34;
   const a0=v(c+r*Math.cos(a),spring+r*Math.sin(a),.12),a1=v(c+rr*Math.cos(a),spring+rr*Math.sin(a),.12),b0=v(c+r*Math.cos(b),spring+r*Math.sin(b),.12),b1=v(c+rr*Math.cos(b),spring+rr*Math.sin(b),.12);positions.push(...a0,...a1,...b1,...a0,...b1,...b0);
   // recessed fan-shaped glass; no obstruction by full rectangle at upper corners.
   const a2=v(c+(r-.08)*Math.cos(a),spring+(r-.08)*Math.sin(a),-.46),b2=v(c+(r-.08)*Math.cos(b),spring+(r-.08)*Math.sin(b),-.46),m2=v(c,spring,-.46);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...m2,...a2,...b2],3));g.computeVertexNormals();put(glazing,g);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.computeVertexNormals();put(wall,g);wall.side=T.DoubleSide;glazing.side=T.DoubleSide;
  box(glazing,f,c,(y+spring)/2,w-.14,spring-y,.12,-.46);for(const x of [-r,r])box(frame,f,c+x,(y+spring)/2,.13,spring-y,.28,-.35);box(frame,f,c,spring,w,.12,.19,-.35);
  for(const x of [-1,0,1])box(frame,f,c+x*w/4,(y+spring)/2,.10,spring-y,.18,-.34);
 }
 const cfg={
 '378107236':{h:35.6,kind:'mall',name:'NEW ONE / former Daimaru',floors:7,heightStatus:'nominal visually conditioned, official six/7 levels conflicting OSM ten'},
 '380339852':{h:30.3,kind:'deco',name:'181 former Shanghai Electric headquarters',floors:6,heightStatus:'nominal visually conditioned, original six completed; OSM seven'},
 '378107140':{h:126,kind:'tower',name:'201 former East China Electric dispatch tower',floors:33,heightStatus:'official municipal/ECADI 126m including roof form'}
 };
 // Root already covers some blocks in this range; fail closed if this call would duplicate a known source ID.
 for(const b of data.buildings){activeBuildingId=b.id;const cfgB=cfg[b.id],raw=b.ring,avg=raw.reduce((a,q)=>[a[0]+q[0]/raw.length,a[1]+q[1]/raw.length],[0,0]);const base=terrainPlan?.landGrade(...avg)??-.18; if(!Number.isFinite(base))throw Error('invalid land grade '+b.id);
  let ps=raw.map(p=>P(p,base)); const area=polygonArea(ps);if(Math.abs(area)<1)throw Error('invalid footprint');const countBefore=primitiveCount;
  const segments=ps.map((a,i)=>segment(a,ps[(i+1)%ps.length],area));
  if(cfgB.kind==='mall'){
   // OSM southwest facade splits one nearly-collinear chamfer into edges 8/9.
   // Use one continuous corner plane through surveyed OSM segment endpoints; mapped corners retained by roof.
   const segs=segments.filter((f,i)=>i!==9);segs[8]=segment(ps[8],ps[10],area);
   for(let i=0;i<segs.length;i++){const f=segs[i];const corner=i===8;const front=[6,7,8,9,10].includes(i);const top=base+34.0;
    if(corner){const c=f.length/2,w=Math.min(f.length*.65,9.3),lo=base+1.0,hi=base+12.0,rad=w/2,spring=hi-rad;
     // Exact only to the photographed southwest entrance. No billboard projected east.
     box(limestone,f,(c-w/2)/2,base+6.6,c-w/2,13.2,.42,-.16);box(limestone,f,(c+w/2+f.length)/2,base+6.6,f.length-c-w/2,13.2,.42,-.16);
     arch(f,c,lo,w,hi-lo,limestoneHi,mallGlass,mallFrame);
     // Wedge stone panels outside the arch curve fill the spandrel without blocking its glazing.
     const n=18;for(let k=0;k<n;k++){let x0=c-rad+2*rad*k/n,x1=c-rad+2*rad*(k+1)/n;let x=(x0+x1)/2;let archTop=spring+Math.sqrt(Math.max(0,rad*rad-(x-c)**2))+.28;box(limestone,f,x,(archTop+base+13.2)/2,x1-x0+.03,base+13.2-archTop,.40,-.18);}
     box(limestone,f,c,base+23.4,f.length,20.4,.4,-.14);const mediaW=f.length*.79,mediaH=16.8;box(mallFrame,f,c,base+22.0,mediaW+.28,mediaH+.3,.18,.11);box(screen,f,c,base+22.0,mediaW,mediaH,.11,.24);
    }else{
     const n=Math.max(1,Math.round(f.length/4.2)),bw=f.length/n,ys=[0,8.35,14.18,20.0,25.82,30.0,33.8];
     for(let j=0;j<n;j++){let a=j*bw,z=(j+.5)*bw;
      // Grand retail bays at grade, then tall vertically grouped paired windows.
      facePanels(f,a,a+bw,base,base+8.35,bw*.76,limestoneDark,front?mallShop:mallGlass,mallFrame,100+j+i*21,{lit:mallLight,double:true,recess:.55,grid:3});
      for(let k=1;k<ys.length-1;k++)facePanels(f,a,a+bw,base+ys[k],base+ys[k+1],bw*(k===1?.66:.69),limestone,(j+i)%4===0?mallGlass2:mallGlass,mallFrame,j+i*43+k,{double:true,recess:.42,grid:4});
      // Paired shafts on major facade pilasters; subtle relief rather than painted stripes.
      if(j>0){box(limestoneHi,f,a,base+19.2,.39,21.5,.51,.19);for(let zOff of [-.23,.23])box(limestoneHi,f,a+zOff,base+19.2,.09,21.45,.37,.09);box(limestoneHi,f,a,base+8.56,.74,.38,.72,.24);box(limestoneHi,f,a,base+29.85,.73,.34,.64,.20);}
      if(front){box(limestoneHi,f,z,base+8.35,bw,.28,.59,.22);box(limestoneHi,f,z,base+8.62,bw,.17,.48,.16);}box(limestoneHi,f,z,base+29.97,bw,.22,.39,.09);
     }
    }
    steppedCornice(f,base+33.8);box(limestoneHi,f,f.length/2,base+34.7,f.length+.06,1.05,.42,.04);
    box(lightStrip,f,f.length/2,base+33.9,f.length-.03,.075,.05,.51);
   }
   surface(roof,ps,base+34.1);surface(limestoneDark,inward(ps,.91),base+35.0);
  }else if(cfgB.kind==='deco'){
   // 1931 six-level original: stone base with large windows, upper vertical tiled piers,
   // charcoal recessed bands, stepped geometric parapet and raised east corner crown.
   for(let i=0;i<segments.length;i++){const f=segments[i],n=Math.max(1,Math.round(f.length/3.5)),bw=f.length/n;
    for(let j=0;j<n;j++){let a=j*bw,c=a+bw/2;facePanels(f,a,a+bw,base,base+5.2,bw*.64,electricBase,electricGlass,mallFrame,j+i*13,{lit:mallLight,recess:.45});
     for(let k=0;k<5;k++)facePanels(f,a,a+bw,base+5.2+k*4.55,base+5.2+(k+1)*4.55,bw*.59,electricTile,electricGlass,electricShadow,j+i*13+k,{lit:mallLight,double:false,recess:.40});
     if(j>0){box(electricTrim,f,a,base+16.9,.53,23.2,.44,.17);box(electricTile,f,a-.11,base+17.1,.15,22.9,.52,.25);box(electricShadow,f,c,base+26.8,bw*.6,.36,.19,.16);}
     // small upper stepped parapet blocks, intentionally varied corner prominence.
     box(electricTrim,f,c,base+28.6,bw-.18,.66,.48,.13);box(electricTile,f,c,base+29.04,bw*.72,.28,.40,.09);
     if(i===1||i===2){box(electricTrim,f,c,base+29.6,bw*.91,.72,.44,.12);box(electricTrim,f,c,base+30.05,bw*.56,.23,.39,.10);}
    }
    box(electricTrim,f,f.length/2,base+5.08,f.length,.26,.44,.10);box(electricTile,f,f.length/2,base+28.0,f.length,.36,.42,.10);
   }surface(roof,ps,base+28.15);
  }else {
   // Official height 126m. Contemporary photo shows vertical bay pairs, tall
   // column strips, upper balcony/crown shelf, open rectangular crown frame.
   for(let i=0;i<segments.length;i++){const f=segments[i],n=Math.max(3,Math.round(f.length/4.2)),bw=f.length/n;
    for(let j=0;j<n;j++){let a=j*bw,c=a+bw*.5;const h0=base+4.0,body=108;
     box(towerPier,f,a+bw*.07,base+55.8,bw*.14,111.5,.52,.18);
     box(towerPier,f,a+bw*.93,base+55.8,bw*.14,111.5,.52,.18);
     box(towerSpandrel,f,c,base+2,bw*.72,4,.45,-.03);
     for(let k=0;k<30;k++){let y0=h0+k*(body/30),y1=h0+(k+1)*(body/30);facePanels(f,a+bw*.13,a+bw*.87,y0,y1,bw*.60,towerSpandrel,towerGlass,towerPier,j+i*41+k,{lit:towerLight,double:true,recess:.38});}
     box(towerGlass,f,c,base+114.1,bw*.69,3.8,.12,-.26);
    }
    box(towerPier,f,f.length/2,base+111.7,f.length+.20,.42,.62,.18);box(towerPier,f,f.length/2,base+116.0,f.length+.25,.65,.76,.22);
   }
   surface(roof,ps,base+116.35);
   // Open, asymmetric roof frame observed on actual far tower; no speculative M-logo.
   const top=inward(ps,.46);const af=segment(top[0],top[1],polygonArea(top));const L=af.length;
   for(const f of [af,segment(top[3],top[0],polygonArea(top))]){box(towerPier,f,.50,base+120.75,1,9.2,1.05,0);box(towerPier,f,f.length-.50,base+120.75,1,9.2,1.05,0);box(towerPier,f,f.length/2,base+125.25,f.length,1.5,1.06,0);box(towerPier,f,f.length/2,base+118.25,f.length,.7,.84,0);}
  }
  reports.push({id:b.id,name:cfgB.name,base,nominalHeight:cfgB.h,heightStatus:cfgB.heightStatus,area:Math.abs(area),mappedVertices:ps.length,primitives:primitiveCount-countBefore,osmVersion:b.version});
 }
 // Batch by material, preserving geometry, avoiding thousands of individual draw calls.
 let triangles=0;for(const [m,gs] of batches){if(!gs.length)continue;const prepared=gs.map(g=>g.index?g.toNonIndexed():g);for(const g of prepared){if(!g.getAttribute('uv'))g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(g.getAttribute('position').count*2),2));}
  const merged=mergeGeometries(prepared,false);if(!merged)throw Error('West terminus geometry merge failed '+m.name);const mesh=new T.Mesh(merged,m);mesh.name=m.name;group.add(mesh);triangles+=merged.getAttribute('position').count/3;for(const g of new Set([...prepared,...gs]))g.dispose();}
 function setMode(mode){const f=mode==='night'?1:mode==='dusk'?.62:0;mallLight.emissiveIntensity=1.5*f;lightStrip.emissiveIntensity=2.7*f;towerLight.emissiveIntensity=.9*f;screen.emissiveIntensity=1.1*f;}
 setMode('day');const result={group,reports,triangles,draws:group.children.length,primitives:primitiveCount,setMode,setEnabled(v){group.visible=!!v;},audit(){return {visible:group.visible,triangles,draws:group.children.length,primitives:primitiveCount,buildings:reports};}};return result;
}
