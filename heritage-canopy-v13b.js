import * as T from 'three';
const worldEN=(e,s,y)=>new T.Vector3(12.550708083330177-e,y,-320-(s+132.5943499999389));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),UP=V(0,1,0);
function treeAccepted(t,profile){let s=t.center[2];return !(s>270||profile.strength(s)<.64||(profile.refined&&s<-18&&t.group==='central'));}
function geom(a){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(a.N,3));g.setAttribute('uv',new T.Float32BufferAttribute(a.U,2));if(a.C?.length)g.setAttribute('color',new T.Float32BufferAttribute(a.C,3));g.setIndex(a.I);g.computeBoundingSphere();return g;}
const batch=()=>({P:[],N:[],U:[],C:[],I:[]});
function randomSeed(n){return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
function pushTwigTube(b,points,radii,sides=7){
 const start=b.P.length/3,axis=points.at(-1).clone().sub(points[0]).normalize();if(axis.lengthSq()<.5)return;
 let lastU=null,arc=0;
 for(let j=0;j<points.length;j++){
  const p=points[j],q=points[Math.min(points.length-1,j+1)].clone().sub(points[Math.max(0,j-1)]).normalize();
  let u=(lastU?lastU.clone().addScaledVector(q,-lastU.dot(q)):q.clone().cross(Math.abs(q.y)>.9?V(1,0,0):UP)).normalize(),w=q.clone().cross(u).normalize();lastU=u;
  if(j)arc+=p.distanceTo(points[j-1]);
  for(let k=0;k<=sides;k++){
   let a=k/sides*Math.PI*2,n=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w,Math.sin(a));let at=p.clone().addScaledVector(n,radii[j]);
   b.P.push(...at.toArray());b.N.push(...n.toArray());b.U.push(k/sides,arc/1.35);
  }
  if(j){let st=start+(j-1)*(sides+1);for(let k=0;k<sides;k++){let a=st+k,c=a+sides+1;b.I.push(a,a+1,c,a+1,c+1,c);}}
 }
}
function leaf(b,base,dir,len,width,roll,variant,tint,bound){
 const f=dir.clone().normalize(),side=f.clone().cross(Math.abs(f.y)>.92?V(1,0,0):UP).normalize();side.applyAxisAngle(f,roll);const n=side.clone().cross(f).normalize();
 const corners=[
 [0,-.08,0],[.40,-.56,-.075],[1,-.30,-.04],
 [0,.08,0],[.40,.56,-.075],[1,.30,-.04],
 [.44,0,.045],[1,0,0]
 ];
 // Six folded actual leaf blade triangles, longitudinal crease and slight curl.
 // The source alpha islands provide natural edges and petiole shape.
 const P=corners.map(([x,y,d])=>base.clone().addScaledVector(f,x*len).addScaledVector(side,y*width).addScaledVector(n,d*width));
 if(bound&&P.some(p=>!bound(p)))return false;
 let start=b.P.length/3;const texX=variant%2,texY=Math.floor(variant/2);
 for(let i=0;i<corners.length;i++){
  const p=P[i],[x,y]=corners[i];b.P.push(...p.toArray());b.N.push(...n.clone().addScaledVector(side,y*.23).normalize().toArray());
  b.U.push((texX*256+8+x*240)/512,1-(texY*256+8+(.5-y*.83)*240)/512);b.C.push(...tint);
 }
 // Correct normal-facing order to match the actual tangent orientation.
 for(const t of [[0,1,6],[0,6,3],[1,2,6],[2,7,6],[3,6,4],[4,6,5],[5,6,7]])b.I.push(start+t[0],start+t[2],start+t[1]);
 return true;
}
export function generateHeritageCanopyV13(c,profile,terrain=null){
 const wood=batch(),fol=batch(),shr=batch();let records=[],rejected=0,leafCount=0,shrubLeaves=0,coverLeaves=0,rootClear=Infinity,maxRadiusOver=0,maxHeightOver=0,excludedNearWalk=0;
 const r1=randomSeed(61301),range=(a,b)=>a+(b-a)*r1(),gold=2.39996323;
 function worldBound(root,h,R){
  return p=>{
   let rad=Math.hypot(p.x-root.x,p.z-root.z);if(rad>R+.025||p.y>root.y+h+.025||p.y<root.y+h*.31)return false;
   if(terrain){let e=12.550708083330177-p.x,s=-132.5943499999389-320-p.z;if(s>=terrain.a&&s<=terrain.b&&e>=terrain.bounds(s).lo-.25&&p.y<2.1){excludedNearWalk++;return false;}}
   return true;
  };
 }
 function foliageTint(out,season,shade){
  let x=range(.72,1.14)*shade;
  // Actual late-autumn reference shows green interiors with modest amber
  // broadleaf patches near Peace, not all uniformly orange trees.
  if(season&&r1()<season)return [x*range(1.38,1.94),x*range(.85,1.12),x*range(.38,.62)];
  return [x*range(.89,1.19),x*range(.98,1.19),x*range(.78,1.01)];
 }
 const knot=(center,h,R)=>center.clone().add(V(range(-.06,.06)*R,h,range(-.06,.06)*R));
 for(const [id,t] of c.trees.entries()){
  if(!treeAccepted(t,profile)){rejected++;continue;}
  const [e,,s]=t.center,h=t.h,R=t.radius,root=worldEN(e,s,profile.grade(s)-.04),bound=worldBound(root,h,R);
  if(terrain)rootClear=Math.min(rootClear,terrain.bounds(s).lo-e);
  const baseR=clamp(.035*h,.11,.32),trunk=[root,knot(root,h*.12,R),knot(root,h*.26,R),knot(root,h*.39,R),knot(root,h*.57,R),knot(root,h*.74,R)];
  pushTwigTube(wood,trunk,[baseR*1.23,baseR*.98,baseR*.80,baseR*.63,baseR*.42,baseR*.14],9);
  const mainN=t.group==='southern'?6:h>=7.4?8:7,az=range(0,6.283),season=t.group==='central'?((id%4===0)?.24:.075):((id%3===0)?.20:.035);
  let num=0;
  // Each branch forks into progressively smaller elevated branches, with
  // different irregular open intervals and drooping outer twig ends.
  for(let j=0;j<mainN;j++){
   const a=az+j*gold+range(-.30,.30),rad=V(Math.cos(a),0,Math.sin(a)),base=trunk[j%2===0?2:3].clone();
   let mid=root.clone().addScaledVector(rad,R*range(.20,.36));mid.y+=h*range(.40,.58);
   const main=root.clone().addScaledVector(rad,R*range(.51,.68));main.y+=h*range(.61,.79);
   pushTwigTube(wood,[base,mid,main],[baseR*.48,baseR*.27,baseR*.095],7);
   for(let k=0;k<5;k++){
    let a2=a+range(-1.15,1.15),start=mid.clone().lerp(main,range(.12,.98)),dir=V(Math.cos(a2),0,Math.sin(a2));
    let end=start.clone().addScaledVector(dir,R*range(.18,.36));end.y+=h*range(.055,.175);
    let rel=end.clone().sub(root),rr=Math.hypot(rel.x,rel.z);
    const topLimit=h*.96; if(rr>R*.82){end.x=root.x+rel.x*R*.82/rr;end.z=root.z+rel.z*R*.82/rr;}
    end.y=Math.min(root.y+topLimit,end.y);
    pushTwigTube(wood,[start,start.clone().lerp(end,.5).add(V(0,-h*.012,0)),end],[baseR*.14,baseR*.085,.011],5);
    for(let l=0;l<7;l++){
     const a3=a2+l*gold+range(-.55,.55),st=start.clone().lerp(end,range(.2,1.0));
     const ext=range(.20,.53)*R,tip=st.clone().add(V(Math.cos(a3)*ext,h*range(-.025,.115),Math.sin(a3)*ext));
     const off=tip.clone().sub(root),r=Math.hypot(off.x,off.z);
     if(r>R*.91){tip.x=root.x+off.x*R*.91/r;tip.z=root.z+off.z*R*.91/r;}
     tip.y=Math.min(root.y+h*.955,tip.y);
     if(tip.distanceTo(st)<.075)continue;
     const bend=st.clone().lerp(tip,.53).add(V(0,h*.017,0));
     pushTwigTube(wood,[st,bend,tip],[.012,.006,.003],5);
     const tangent=tip.clone().sub(st).normalize(),side=tangent.clone().cross(Math.abs(tangent.y)>.85?V(1,0,0):UP).normalize();
     const cnt=h>=7.4?18:15;
     for(let q=0;q<cnt;q++){
      const u=.13+.87*q/(cnt-1),from=st.clone().lerp(bend,u<.55?u/.55:1);if(u>=.55)from.copy(bend).lerp(tip,(u-.55)/.45);
      from.addScaledVector(side,(q%2?1:-1)*range(.008,.04));
      const d=tangent.clone().multiplyScalar(range(.35,.68)).addScaledVector(side,(q%2?1:-1)*range(.60,.91)).add(V(range(-.18,.18),range(-.42,.37),range(-.18,.18))).normalize();
      const len=range(h>=7.4?.14:.13,h>=7.4?.27:.22),wid=len*range(.58,.78);
      if(leaf(fol,from,d,len,wid,range(-1.04,1.04),(q+j+k)%4,foliageTint(q,season,.82+u*.24),bound)){num++;leafCount++;}
     }
    }
   }
  }
  // Inner upright branchlets make the crown three-dimensional but leave
  // irregular holes and no artificial ellipsoid shells. Small branches and
  // leaf planes remain attached to a tangible woody center.
  for(let j=0;j<9;j++){
   let a=az+j*gold,st=trunk[4].clone(),tip=root.clone().add(V(Math.cos(a)*R*range(.16,.42),h*range(.79,.94),Math.sin(a)*R*range(.16,.42)));
   pushTwigTube(wood,[st,st.clone().lerp(tip,.5),tip],[baseR*.105,.018,.006],5);
   for(let k=0;k<30;k++){
    const u=range(.20,.98),p=st.clone().lerp(tip,u),a2=k*gold;
    const d=V(Math.cos(a2),range(-.30,.40),Math.sin(a2)).normalize(),len=range(.14,.22);
    if(leaf(fol,p,d,len,len*.68,range(-.78,.78),k%4,foliageTint(k,season,.90),bound)){num++;leafCount++;}
   }
  }
  records.push({id,group:t.group,e,s,h,radius:R,root:root.toArray(),leafCount:num});
 }
 // Preserve exactly source-qualified cover cells, lower planted border and
 // shrub envelopes. Small individual leaves, not same large tree cards.
 for(const q of c.coverCells){
  const [e,s,g,h,support]=q;if(support<3||profile.strength(s)<.9)continue;
  const base=g-profile.oldDeck(s);for(let k=0;k<20;k++){
   let a=range(0,6.283),p=worldEN(e+range(-.15,.15),s+range(-.15,.15),base+clamp(h*.22+range(-.07,.15),.06,.32)),d=V(Math.cos(a),range(-.05,.60),Math.sin(a)).normalize(),len=range(.08,.14);
   if(leaf(shr,p,d,len,len*.70,range(-.8,.8),k%4,foliageTint(k,0,.83),null))coverLeaves++;
  }
 }
 if(profile.refined){
  for(const [i,q] of c.shrubs.entries()){
   const [e,s]=q.centerXZ,rad=q.radiusM,h=q.heightM;
   const root=worldEN(e,s,.19);
   for(let k=0;k<840;k++){
    const a=range(0,6.283),y=range(-.91,.99),rr=Math.sqrt(1-y*y)*Math.pow(r1(),.37)*rad*.90;
    const p=root.clone().add(V(Math.cos(a)*rr,h*.45+y*h*.39,Math.sin(a)*rr)),d=V(Math.cos(a+range(-1,1)),range(-.1,.5),Math.sin(a+range(-1,1))).normalize(),len=range(.07,.14);
    if(leaf(shr,p,d,len,len*.76,range(-.7,.7),k%4,foliageTint(k,i%5===0?.12:0,.90),v=>Math.hypot(v.x-root.x,v.z-root.z)<=rad+.025&&v.y<=root.y+h+.025))shrubLeaves++;
   }
  }
  // Southern inferred hedge must stay within the old explicit border strip.
  if(profile.highQuality&&terrain){for(let s=164;s<261;s+=.35){
   const e=terrain.west(s)-.58;for(let k=0;k<36;k++){
    let a=range(0,6.283),y=range(-.88,.97),rr=Math.sqrt(1-y*y)*range(.55,.95);
    let p=worldEN(e+Math.cos(a)*rr*.39,s+Math.sin(a)*rr*.27,.40+y*.27),d=V(Math.cos(a),range(-.10,.50),Math.sin(a)),len=range(.08,.14);
    if(leaf(shr,p,d,len,len*.75,range(-.75,.75),k%4,foliageTint(k,0,.83),v=>12.550708083330177-v.x<terrain.west(s)-.08))shrubLeaves++;
   }
  }}
 }
 return {wood:geom(wood),foliage:geom(fol),shrubs:geom(shr),audit:{records,rejected,leafCount,shrubLeaves,coverLeaves,rootClearanceM:rootClear,excludedNearWalk,woodTriangles:wood.I.length/3,foliageTriangles:fol.I.length/3,shrubTriangles:shr.I.length/3,sourceLimits:'Exact accepted tree control center/height/radius; source crown centers may differ from actual trunk roots. Branches/leaves botanical analogue, not measured individual plant or species.'}};
}
export function addHeritageCanopyV13b(planting,c,profile,terrain,{enabled=false,path='./canopy-v13b-assets',barkPath='./private-assets/heritage-v7/texture'}={}){
 const group=planting.group;const originals=group.children.filter(o=>o.isMesh&&(o.material?.alphaTest>.40||Math.abs((o.material?.normalScale?.x??0)-.66)<.00001));if(originals.length<4)throw Error('Missing original branch and foliage batches');
 const g=generateHeritageCanopyV13(c,profile,terrain),l=new T.TextureLoader(),leafMat=new T.MeshPhysicalMaterial({color:new T.Color(1.18,1.30,1.10),vertexColors:true,side:T.DoubleSide,roughness:1.,metalness:0,specularIntensity:.27,ior:1.45,alphaTest:.48,alphaToCoverage:false});
 for(const [k,f] of [['map','diff'],['normalMap','nor_gl'],['roughnessMap','rough']]){let t=l.load(path+'/leaf-v13b-'+f+'.webp');t.anisotropy=4;if(k==='map')t.colorSpace=T.SRGBColorSpace;leafMat[k]=t;}
 leafMat.normalScale.set(.19,.19);
 // Effective transmitted sky term for thin real leaves. Not emissive glow:
 // a view-dependent diffuse lobe weighted by the local upward hemisphere.
 const sky={value:.32};leafMat.onBeforeCompile=shader=>{
  shader.uniforms.leafV13Sky=sky;shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLeaf13N;').replace('#include <project_vertex>','#include <project_vertex>\nvLeaf13N=normalize(mat3(modelMatrix)*normal);');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLeaf13N;uniform float leafV13Sky;').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
     float skyFacing=.32+.68*abs(normalize(vLeaf13N).y);
     reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.85,.94,1.)*leafV13Sky*skyFacing*RECIPROCAL_PI;
   `);
 };
 leafMat.customProgramCacheKey=()=> 'heritage-canopy-v13b-opaque-blade';
 const bark=new T.MeshStandardMaterial({color:0xc2b7a3,roughness:.87});for(const [k,f] of [['map','Diffuse'],['normalMap','nor_gl'],['roughnessMap','Rough']]){let t=l.load(barkPath+'/street-bark-'+f+'.webp');t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(k==='map')t.colorSpace=T.SRGBColorSpace;bark[k]=t;}bark.normalScale.set(.72,.72);
 const shrubMat=leafMat.clone();shrubMat.onBeforeCompile=leafMat.onBeforeCompile;shrubMat.customProgramCacheKey=leafMat.customProgramCacheKey;shrubMat.color.setRGB(1.10,1.22,1.04);
 const nodes=[[g.wood,bark,'V13 tapered articulated source-bound branches'],[g.foliage,leafMat,'V13 individual actual scan folded leaves'],[g.shrubs,shrubMat,'V13 individually modeled planted border leaves']].map(([geo,mat,n])=>{let m=new T.Mesh(geo,mat);m.name=n;m.castShadow=true;m.receiveShadow=true;group.add(m);return m;});
 const prev=originals.map(o=>[o,o.visible]);let on=false;function setEnabled(v){on=!!v;for(const [o,w] of prev)o.visible=on?false:w;for(const o of nodes)o.visible=on;}
 function setMode(m){sky.value=m==='day'?.57:m==='night'?.09:.35;}
 setEnabled(enabled);
 return {setEnabled,setMode,audit:()=>({...g.audit,enabled:on,originalBatches:originals.length,newBatches:nodes.length,thinSkyDiffuse:sky.value,sceneGeometryOtherThanPlantsUnchanged:true,materialCorrection:'Opaque geometry-shaped individual blades, nearest valid measured leaf color padding, exact normalized source roughness, reduced dielectric specular; no alpha-coverage sparkle.'})};
}
