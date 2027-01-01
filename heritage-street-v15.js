import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {worldEN} from './heritage-geometry.js';
import road3 from './reference/bund-heritage-road-v3.json' with {type:'json'};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const interp=(rows,s,k)=>{let i=rows.findIndex(r=>r[0]>=s);if(i===0)return rows[0][k];if(i<0)return rows.at(-1)[k];let a=rows[i-1],b=rows[i],t=(s-a[0])/(b[0]-a[0]);return a[k]+t*(b[k]-a[k]);}
const fade=(s,a,b,d=10)=>clamp(Math.min((s-a)/d,(b-s)/d),0,1);
export function createStreetProfile(c,refined=false,highQuality=false){
 const south=c.trees.filter(t=>t.group==='southern').map(t=>[t.center[2],t.center[0]+t.radius+2.0]).sort((a,b)=>a[0]-b[0]);
 return {
  // Upper deck level zero is the *new* diagnostic datum. Translate the prior
  // central measured planter grade and southern registered camera heights to it.
  oldDeck:s=>s<100?interp(c.centralGuard,s,2):interp(c.southCamera.map(a=>[a[2],a[1]-1.65]),s,1),
  strength:s=>Math.max(fade(s,-45,86,14),fade(s,148,290,13)),
  grade(s){const old=s<=160?interp(c.roadRows,s,3):-3.4,w=this.strength(s);return w===0?0:(old-this.oldDeck(s))*w},
  edge(s,original,shore){let x=original;
   if(s>=-10&&s<=76)x=interp(c.centralGuard,s,1)-.18;
   if(s>=150&&s<=281)x=Math.min(shore-3.8,Math.max(original,refined?Math.max(...south.map(t=>t[1]-.30*Math.abs(s-t[0]))):interp(south,s,1)));
   return original+(x-original)*this.strength(s);
  },
  // Existing mapped road cross-section is not a survey; use prior geometry
  // only for the road elevation, preserving the new OSM carriageway alignment.
  refined,highQuality,controls:c
 };
}
export function addHeritageStreet(scene,path,c,profile,{canopy9=false,heroSplit=false,amberSplit=false}={}){
 const group=new T.Group();group.name='source-bounded near-field physical plants';const L=new T.TextureLoader();
 const bark=new T.MeshStandardMaterial({color:0xbab4a5,roughness:.89});
 for(const [key,f] of [['map','Diffuse'],['normalMap','nor_gl'],['roughnessMap','Rough']]){const t=L.load(path+'/street-bark-'+f+'.webp');t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(key==='map')t.colorSpace=T.SRGBColorSpace;bark[key]=t;}
 bark.normalScale.set(.66,.66);
 const leafy=[0,1,2].map(i=>{const t=L.load(path+'/street-twig-'+i+'.webp');t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.MeshStandardMaterial({color:0xffffff,map:t,alphaTest:.49,side:T.DoubleSide,roughness:.84,emissive:0x57583b,emissiveMap:t,emissiveIntensity:.22});});
 // The V9 mature crown uses the same rights-cleared original twig captures and
 // trunk bark, with darker interior layers and a modest warm-season variation.
 // No new tree center, species identity, or unobserved ground root is asserted.
 if(canopy9){for(let i=0;i<3;i++){const m=leafy[i].clone();m.color.setHex(0xc8c0a1);m.emissiveIntensity=.19;leafy.push(m);}for(let i=0;i<3;i++)leafy[i].emissiveIntensity=.26;}
 const mats=[...leafy,bark],parts=new Map(mats.map(m=>[m,[]])),heroParts=new Map(mats.map(m=>[m,[]])),amberParts=new Map(mats.map(m=>[m,[]]));const v=(e,s,h)=>worldEN(e,s,h);
 let seed=81451;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const range=(a,b)=>a+(b-a)*rnd();
 function tube(a,b,r0,r1){const dir=b.clone().sub(a);if(dir.length()<.015)return;const g=new T.CylinderGeometry(r1,r0,dir.length(),8,1,false);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()));g.translate(...a.clone().lerp(b,.5).toArray());const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*Math.max(.4,a.distanceTo(b)/1.2));parts.get(bark).push(g.toNonIndexed());}
 function twig(at,w,h,i,explicit=false){const g=new T.PlaneGeometry(w,h,1,1);g.rotateY(range(0,Math.PI*2));g.rotateX(range(-1.3,1.3));g.rotateZ(range(0,Math.PI*2));g.translate(...at.toArray());parts.get(leafy[canopy9&&explicit?i%leafy.length:i%3]).push(g.toNonIndexed());}
 let accepted=0,dropped=0,extraCrownTwigs=0,sourceBoundedCrown=0;
 for(const [treeIndex,t] of c.trees.entries()){const [e,y,s]=t.center;
   const hero=heroSplit&&[4,5].includes(treeIndex),amber=amberSplit&&treeIndex===6,start=(hero||amber)?new Map(mats.map(m=>[m,parts.get(m).length])):null;
   if(s>270||profile.strength(s)<.64||(profile.refined&&s<-18&&t.group==='central')){dropped++;continue;}
   // Source-crown center may be an offset from true root; emergence stays on
   // modeled lower ground. Do not silently relocate X/Z.
   const h=t.h,R=t.radius,root=v(e,s,profile.grade(s)-.04),fork=root.clone().add(new T.Vector3(range(-.16,.16),h*.29,range(-.16,.16))),waist=root.clone().lerp(fork,.48).add(new T.Vector3(.08,0,-.045));
   let trunkR=clamp(.035*h,.12,.32);tube(root,waist,trunkR*1.14,trunkR*.94);tube(waist,fork,trunkR*.94,trunkR*.72);
   const branches=t.group==='southern'?7:9,az=range(0,6.28);
   for(let j=0;j<branches;j++){const a=az+j*2.399963+range(-.28,.28),dir=new T.Vector3(Math.cos(a),0,Math.sin(a));const B=root.clone().addScaledVector(dir,R*range(.19,.35));B.y+=h*range(.42,.59);const C=root.clone().addScaledVector(dir,R*range(.53,.79));C.y+=h*range(.61,.85);
    tube(fork,B,trunkR*.50,trunkR*.26);tube(B,C,trunkR*.26,trunkR*.091);
    for(let k=0;k<8;k++){const a2=a+range(-1.5,1.5),D=B.clone().lerp(C,range(.3,1)),E=D.clone().add(new T.Vector3(Math.cos(a2)*R*range(.18,.44),h*range(-.03,.22),Math.sin(a2)*R*range(.18,.44)));
      let d=E.clone().sub(root);const rad=Math.hypot(d.x,d.z);if(rad>R){d.x*=R/rad;d.z*=R/rad;E.x=root.x+d.x;E.z=root.z+d.z;}E.y=Math.min(E.y,root.y+h*.95);
      tube(D,E,trunkR*.11,.014);
      for(let m=0;m<14;m++){const p=D.clone().lerp(E,range(.35,1)).add(new T.Vector3(range(-.28,.28),range(-.24,.24),range(-.28,.28)));const sz=profile.refined?range(.48,.83):range(.43,.77);twig(p,sz,sz*.91,j+k+m);}
    }
   }
   if(canopy9){
    // Mature height/radius evidence comes from independently cross-supported
    // source contours. Fill interior volume within that same envelope, using
    // irregular stratified clusters instead of inflating the authored footprint.
    // Larger supported crowns are denser; smaller street trees are airy, as
    // seen in the original central dusk images. Capped count for web budget.
    const dense=t.h>=7.4&&t.radius>=2.0,ns=t.group==='central'?(dense?900:310):300;
    const cy=h*.72,vr=h*.24,maxR=Math.max(.22,R-.25);
    for(let k=0;k<ns;k++){
     let a=range(0,6.283),zz=range(-.94,.97),rr=Math.sqrt(1-zz*zz)*Math.pow(rnd(),.48)*maxR;
     // Five irregular azimuth lobes preserve natural silhouette variation.
     rr*=.83+.14*Math.sin(a*5+az)+.03*Math.sin(a*11+az*.5);rr=Math.min(maxR,Math.max(0,rr));
     const p=root.clone().add(new T.Vector3(Math.cos(a)*rr,cy+vr*zz,Math.sin(a)*rr)),sz=dense?range(.53,.86):range(.42,.69);
     if(Math.hypot(p.x-root.x,p.z-root.z)+sz*.5>R+.05||p.y+sz*.5>root.y+h+.05||p.y-sz*.5<root.y+h*.40)continue;
     twig(p,sz,sz*.86,dense?k%3:3+k%3,true);extraCrownTwigs++;
    }
    sourceBoundedCrown++;
   }
   if(hero||amber)for(const m of mats)(hero?heroParts:amberParts).get(m).push(...parts.get(m).splice(start.get(m)));
   accepted++;
 }
 // Original imagery split between lower row and elevated planting strip.
 // Individual alpha-cutout botanical twigs are 3D geometry with parallax,
 // not camera-facing billboards of an entire tree. Exact species not inferred.
 let cover=0;
 for(const q of c.coverCells){const [e,s,g,h,support]=q;if(support<3||profile.strength(s)<.9)continue;
  // source bed Y is already normalized to the central deck.
  const base=g-profile.oldDeck(s);for(let n=0;n<9;n++){let p=v(e+range(-.15,.15),s+range(-.15,.15),base+(profile.refined?clamp(h*.24+range(-.07,.08),.09,.31):clamp(h*.61+range(-.22,.19),.1,1.02)));twig(p,range(.26,.39),range(.23,.36),n+cover);}cover++;
 }
 if(profile.refined){
  // Corroborated row-750 shrub spheres. Construct hundreds of actual
  // differently oriented twig planes over the measured ellipsoidal crown,
  // with interior volume coverage; no distant view-specific billboard.
  for(const [i,q] of c.shrubs.entries()){
    const [e,s]=q.centerXZ,rad=q.radiusM,h=q.heightM;
    const base=0.19;
    for(let k=0;k<220;k++){
      const a=range(0,6.283),t=range(-.93,.99),rr=range(.60,.99),r2=Math.sqrt(1-t*t)*rad*rr;
      const p=v(e+Math.cos(a)*r2,s+Math.sin(a)*r2,base+h*.47+t*h*.43);
      twig(p,range(.17,.28),range(.18,.29),i+k);
    }
  }
  // 86m original fitted ledge: face location/height from 13 source nodes;
  // width inferred in original fit, no copied radiance/owner photo texture.
  const stone=new T.MeshStandardMaterial({color:profile.highQuality?0xd4d0c8:0xbcb9b3,roughness:.83});
  for(const [key,f] of [['map','neutral'],['normalMap','normal'],['roughnessMap','roughness']]){
   const t=L.load(path+(profile.highQuality?'/street-seat-'+({neutral:'Diffuse',normal:'nor_gl',roughness:'Rough'}[f])+'.webp':'/granite_tile_04_'+f+'.webp'));t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(key==='map')t.colorSpace=T.SRGBColorSpace;stone[key]=t;
  }
  stone.normalScale.set(.27,.27);
  const soil=new T.MeshStandardMaterial({color:0x26301f,roughness:.97});
  let V=[],N=[],UV=[],I=[];const rows=c.seatProfile;
  function quad(a,b,d,e,top=false){let k=V.length/3;for(const p of [a,b,d,e]){V.push(...p.toArray());UV.push(p.z/.8,profile.highQuality?(top?p.x/.8:p.y/.8):p.y/.8+p.x/.8);}I.push(k,k+1,k+2,k,k+2,k+3);}
  function block(a,b){
   let A=a[1],B=b[1],sa=a[0],sb=b[0],ha=a[3],hb=b[3],w=.55;
   if(profile.highQuality){
    // True 25 mm top bevel and metric face charts. No skew term mixing x and y.
    const d=.025;
    quad(v(A,sa,-.01),v(B,sb,-.01),v(B,sb,hb-d),v(A,sa,ha-d));
    quad(v(A,sa,ha-d),v(B,sb,hb-d),v(B-d,sb,hb),v(A-d,sa,ha));
    quad(v(A-d,sa,ha),v(B-d,sb,hb),v(B-w+d,sb,hb),v(A-w+d,sa,ha),true);
    quad(v(A-w+d,sa,ha),v(B-w+d,sb,hb),v(B-w,sb,hb-d),v(A-w,sa,ha-d));
    quad(v(A-w,sa,ha-d),v(B-w,sb,hb-d),v(B-w,sb,-.01),v(A-w,sa,-.01));
   }else{
    quad(v(A,sa,-.01),v(B,sb,-.01),v(B,sb,hb-.02),v(A,sa,ha-.02));
    quad(v(A,sa,ha),v(B,sb,hb),v(B-w,sb,hb),v(A-w,sa,ha));
    quad(v(A-w,sa,ha-.02),v(B-w,sb,hb-.02),v(B-w,sb,-.01),v(A-w,sa,-.01));
   }
  }
  if(profile.highQuality){
    // Locally interpolate fitted profile, modest 7mm joints between inferred slabs.
    const sample=s=>[s,interp(rows,s,1),interp(rows,s,2),interp(rows,s,3)];
    for(let s=rows[0][0];s<rows.at(-1)[0];s+=1.2){
      let end=Math.min(s+1.193,rows.at(-1)[0]);for(let a=s;a<end;a+=.25)block(sample(a),sample(Math.min(end,a+.25)));
    }
   }else for(let i=0;i<rows.length-1;i++)block(rows[i],rows[i+1]);
  if(profile.highQuality){
    const R=road3.rows,ca=s=>profile.edge(s,interp(R,s,3),interp(R,s,4));
    // Southern source imagery shows a continuous hedge/stone seating edge.
    // The true southern cross-section is not fitted; this local bounded proxy
    // uses the visually observed form and previously estimated root clearance.
    for(let s=164;s<261;s+=1.2){
      const e=ca(s)+.36,b=Math.min(261,s+1.193),f=ca(b)+.36;
      block([s,e,0,.42],[b,f,0,.42]);
      const e0=ca(s)-.55;
      const j= Math.ceil((b-s)/.25);
      for(let k=0;k<j;k++){
        let zz=s+(k+.5)*(b-s)/j,ee=ca(zz)-.58;
        for(let l=0;l<38;l++){
         const a=range(0,6.283),t=range(-.88,.97),rr=Math.sqrt(1-t*t)*range(.68,.95);
         twig(v(ee+Math.cos(a)*rr*.47,zz+Math.sin(a)*rr*.31,.40+t*.30),range(.18,.28),range(.17,.27),k+l);
        }
      }
    }
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();stone.side=T.DoubleSide;const ledge=new T.Mesh(g,stone);ledge.castShadow=ledge.receiveShadow=true;group.add(ledge);
  // Fill the soil bed up to actual measured row behind the seat; keep the
  // full 0.55m ledge top exposed, and preserve the original root spacing.
  let pts=[],ids=[];for(let i=0;i<rows.length;i++){let s=rows[i][0],front=rows[i][1]-.56,rear=rows[i][1]-c.bedWidth[i];pts.push(...v(front,s,.15).toArray(),...v(rear,s,.15).toArray());if(i){let j=2*i;ids.push(j-2,j,j-1,j-1,j,j+1);}}
  if(profile.highQuality){
      const R=road3.rows,ce=s=>profile.edge(s,interp(R,s,3),interp(R,s,4));let last=-1;
      for(let s=164;s<=261;s+=.5){let e=ce(s),j=pts.length/3;pts.push(...v(e-.19,s,.13).toArray(),...v(e-1.11,s,.13).toArray());if(last>=0)ids.push(last,j,last+1,last+1,j,j+1);last=j;}
    }
    const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(pts,3));gg.setIndex(ids);gg.computeVertexNormals();soil.side=T.DoubleSide;const bed=new T.Mesh(gg,soil);bed.receiveShadow=true;group.add(bed);
  // Three previous bright-anchor locations independently supported and
  // photo-checked. Emitter positions exact to the candidate fit; fixtures approximate.
  const metal=new T.MeshStandardMaterial({color:0x343b37,roughness:.46,metalness:.65}),lens=new T.MeshStandardMaterial({color:0xf6d5aa,emissive:0xffc880,emissiveIntensity:canopy9?1.10:2,roughness:.3});
  for(const [i,q] of c.lamps.entries()){
   const [e,y,s]=q.centerXYZ,top=v(e,s,y-profile.oldDeck(s)),base=v(i===0?-27.44:e-1.65,s,profile.grade(s));const poleTop=base.clone();poleTop.y=top.y-.64;
   const len=base.distanceTo(poleTop),pole=new T.Mesh(new T.CylinderGeometry(.065,.098,len,10),metal);pole.position.copy(base.clone().lerp(poleTop,.5));pole.castShadow=true;group.add(pole);
   const C=new T.CubicBezierCurve3(poleTop,poleTop.clone().add(new T.Vector3(0,.66,0)),top.clone().add(new T.Vector3(.5,.2,0)),top);group.add(new T.Mesh(new T.TubeGeometry(C,16,.049,8,false),metal));
   const shade=new T.Mesh(new T.SphereGeometry(1,16,8),metal);shade.scale.set(.30,.105,.15);shade.position.copy(top).add(new T.Vector3(0,.12,0));group.add(shade);
   const bulb=new T.Mesh(new T.SphereGeometry(1,16,8),lens);bulb.scale.set(.23,.05,.12);bulb.position.copy(top);group.add(bulb);
   const light=new T.PointLight(0xffcf9a,canopy9?100:180,22,2);light.position.copy(top).add(new T.Vector3(0,-.08,0));group.add(light);
  }
 }
 // Merge into four render batches, bounding memory and avoiding per-leaf draw calls.
 for(const [m,arr] of parts){if(!arr.length)continue;const g=mergeGeometries(arr);arr.forEach(x=>x.dispose());let mesh=new T.Mesh(g,m);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);}
 if(heroSplit)for(const [m,arr] of heroParts){if(!arr.length)continue;const g=mergeGeometries(arr);arr.forEach(x=>x.dispose());let mesh=new T.Mesh(g,m);mesh.castShadow=mesh.receiveShadow=true;mesh.userData.heroOriginalV14=true;mesh.userData.heroOriginalV15=true;group.add(mesh);}
 if(amberSplit)for(const [m,arr] of amberParts){if(!arr.length)continue;const g=mergeGeometries(arr);arr.forEach(x=>x.dispose());let mesh=new T.Mesh(g,m);mesh.castShadow=mesh.receiveShadow=true;mesh.userData.heroOriginalV15=true;mesh.userData.heroAmberOriginalV15=true;group.add(mesh);}
 scene.add(group);return {group,stats:{trees:accepted,sourceTreesExcluded:dropped,coverCells:cover,triangles:group.children.reduce((n,x)=>n+(x.geometry?(x.geometry.index?.count||x.geometry.attributes.position.count)/3:0),0),fittedShrubs:profile.refined?c.shrubs.length:0,fittedLamps:profile.refined?c.lamps.length:0,ledgeLengthM:profile.refined?86:0,optionalSoutherlyEdgeM:profile.highQuality?97:0,canopy9,extraCrownTwigs,sourceBoundedCrown}};
}
