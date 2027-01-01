// Experimental integrated terrain seam controls. Pure numeric plan plus
// separately rendered context mesh. No modifications to the pinned V6 module.
import * as T from 'three';
import {toWorld,bundFrame} from './bund-frame.js';
const W=-250,FAR=-640,EPS=1e-8,MAX_BODY=.6;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function interpolateRows(rows,s,fn){
 let j=rows.findIndex(r=>r[0]>=s);if(j<=0)return fn(rows[j<0?rows.length-1:0]);
 let a=rows[j-1],b=rows[j],t=(s-a[0])/(b[0]-a[0]);return fn(a)*(1-t)+fn(b)*t;
}
function makeMesh(strips,material,name){
 const pos=[],idx=[];for(const [a,b] of strips){let k=pos.length/3;for(const p of [a[0],a[1],b[0],b[1]])pos.push(...toWorld(p[0],p[1],p[2]));idx.push(k,k+1,k+2,k+1,k+3,k+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();material.side=T.DoubleSide;
 const mesh=new T.Mesh(g,material);mesh.name=name;mesh.receiveShadow=true;return mesh;
}
// The old V6 source-grade envelope extends through S290, but its actual mapped
// road rows end at S270. Taper only inside the final supported 12m to exactly
// join the root context. No new mapped road extension or terrain survey.
export function boundedProfile(raw,rows){
 const a=rows[0][0],b=rows.at(-1)[0],p=Object.create(raw);
 const fade=s=>clamp(Math.min((s-a)/12,(b-s)/12),0,1);
 p.strength=s=>raw.strength(s)*fade(s);
 p.grade=s=>raw.grade(s)*fade(s);
 p.edge=(s,old,shore)=>old+(raw.edge(s,old,shore)-old)*fade(s);
 return p;
}
export function createJoinedTerrainPlan(profile,rows,baselineRows,controls){
 let a=rows[0][0],b=rows.at(-1)[0],shore=bundFrame.shoreline,err=0;
 for(const r of rows)err=Math.max(err,Math.abs(interpolateRows(shore,r[0],x=>x[1])-r[4]));
 if(err>EPS)throw Error('near-field shore does not share the root metric edge: '+err);
 const west=s=>interpolateRows(rows,s,r=>profile.edge(r[0],r[3],r[4])),east=s=>interpolateRows(rows,s,r=>r[4]),originalWest=s=>interpolateRows(baselineRows,s,r=>r[3]);
 function landGrade(e,s){if(s<a||s>b)return 0;return profile.grade(s)*clamp((e-FAR)/(W-FAR),0,1);}
 const seatFront=s=>{
  if(s>=-10&&s<=76)return interpolateRows(controls.seatProfile,s,r=>r[1]);
  if(s>=164&&s<=261)return west(s)+.36;
  return -Infinity;
 };
 function bounds(s){
  const lo=Math.max(west(s),originalWest(s),seatFront(s)),hi=east(s);
  // Root rail sits .2 m landward of mapped edge; add body clearance from cap
  // half-width ~.385m. A common proof ray is deliberately farther away.
  return {lo,hi,valid:hi-lo>2*MAX_BODY+.5};
 }
 function clearance(e,s){
  if(s<a||s>b)return {valid:false,reason:'outside candidate rows'};
  const q=bounds(s),margin=Math.min(e-q.lo,q.hi-.5-e);
  return {...q,marginM:margin,valid:q.valid&&margin>=MAX_BODY};
 }
 const routeStart=bundFrame.frame.anchorEN[1],routeEnd=routeStart+160;
 // A 3m mapped-shore-offset proposed centerline maintains actual geographic
 // reveal anchor; no alteration to the 738.7m real ferry distance.
 const center=s=>[east(s)-3,s];
 function path(){
  const p=[];for(let s=routeStart;s<routeEnd;s+=.5){let [e,z]=center(s);p.push({e,s:z,...clearance(e,z)});}
  let [e,s]=center(routeEnd);p.push({e,s,...clearance(e,s)});
  return p;
 }
 return {a,b,W,FAR,profile,rows,baselineRows,shore,shoreErrorM:err,west,east,landGrade,seatFront,bounds,clearance,routeStart,routeEnd,center,path};
}
// Root flat land sheet is replaced with disjoint static meshes only. Interior
// E[-250, mapped edge] is exclusively the pinned heritage ground. Root context
// supplies the remaining westward terrain and outside-station bands.
export function makeWestContextTerrain(plan,landMat,wallMat){
 const {a,b,W,FAR,profile,shore,west,east}=plan,strip=[],walls=[];
 const level=-.18;
 function segment(s0,s1,section0,section1){for(let i=0;i<section0.length-1;i++){
   strip.push([[[section0[i][0],s0,section0[i][1]],[section0[i+1][0],s0,section0[i+1][1]]],[[section1[i][0],s1,section1[i][1]],[section1[i+1][0],s1,section1[i+1][1]]]]);
 }}
 function inside(s){return [[FAR,level],[W,profile.grade(s)-.13]];}
 // Adjacent outside row has a flat cross section; interpolate to exact
 // boundary at a or b. At that boundary the V6 grade is zero and upper deck
 // begins at y=0. Distinct west lower/upper heights form a real end seam.
 function outside(s,edge,ref){
  const e=ref===null?west(s):west(ref),cl=clamp(e,W+.01,edge-.01);
  if(s===a||s===b){const y=profile.grade(s)-.13;return [[FAR,level],[W,y],[cl,y],[cl,0],[edge,0]];}
  return [[FAR,level],[W,level],[cl,level],[cl,level],[edge,level]];
 }
 for(let i=0;i<shore.length-1;i++){
  const [s0,e0]=shore[i],[s1,e1]=shore[i+1];
  if(s0>=a&&s1<=b){segment(s0,s1,inside(s0),inside(s1));}
  else{
   let ref=s1===a?a:s0===b?b:null;
   segment(s0,s1,outside(s0,e0,ref),outside(s1,e1,ref));
   // Existing root rail/seawall is authoritative inside the candidate.
   // Preserve only generic remote shore wall outside it, avoiding duplicate
   // faces directly underneath the one root granite seawall.
   walls.push([[[e0,s0,-3.65],[e0,s0,level]],[[e1,s1,-3.65],[e1,s1,level]]]);
  }
 }
 return [makeMesh(strip,landMat,'joined context land excluding heritage footprint'),makeMesh(walls,wallMat,'outer shore wall beyond one root rail')];
}
// Root's underlying water is one rectangular plane. Local lower plaza floor
// reaches below its nominal water level, so remove only the land-covered
// rectangular strip from the existing plane, retaining its original shaders,
// position, entire river crossing, and distant water extent. No second water.
export function cutWestLandFromWater(water,plan){
 water.updateMatrixWorld(true);
 const local=(e,s)=>{let r=new T.Vector3(...toWorld(e,s,water.position.y));water.worldToLocal(r);return new T.Vector2(r.x,r.y);};
 const bb=water.geometry.boundingBox||(()=>{water.geometry.computeBoundingBox();return water.geometry.boundingBox;})();
 const rect=new T.Shape([new T.Vector2(bb.min.x,bb.min.y),new T.Vector2(bb.max.x,bb.min.y),new T.Vector2(bb.max.x,bb.max.y),new T.Vector2(bb.min.x,bb.max.y)]);
 const hole=[local(plan.FAR,plan.a),...plan.rows.map(r=>local(r[4],r[0])),local(plan.FAR,plan.b)];
 if(T.ShapeUtils.isClockWise(hole)===T.ShapeUtils.isClockWise(rect.getPoints()))hole.reverse();
 rect.holes.push(new T.Path(hole));
 const old=water.geometry,g=new T.ShapeGeometry(rect);water.geometry=g;old.dispose();
 // Water shader computes world-coordinate projection; the transform and all
 // uniforms are intentionally unchanged.
 return {holeSamples:hole.length,nearRange:[plan.a,plan.b],triangles:g.index.count/3};
}

// V6 standalone deliberately dropped ALL road mirroring to avoid a floating
// sheet over the lowered road. In the joined reveal/crosswalk, many road
// segments still lie on Y=0; retain the exact existing one Reflector and add
// only triangles whose 3 vertices actually lie at its nominal asphalt grade.
export function levelRoadReflectionGeometry(ground,mirror){
 const asphalt=ground.children.find(o=>o.isMesh&&o.material?.userData?.repeat===5.0&&o.geometry?.attributes.uv);
 if(!asphalt||!mirror)throw Error('Missing asphalt/Reflector for level road recovery');
 const a=asphalt.geometry.attributes.position,n=asphalt.geometry.attributes.normal,uv=asphalt.geometry.attributes.uv,P=[],N=[],U=[];
 for(let i=0;i<a.count;i+=3){if([i,i+1,i+2].some(k=>Math.abs(a.getY(k)+.009)>.001))continue;
  for(let k=i;k<i+3;k++){P.push(a.getX(k),0,a.getZ(k));N.push(n.getX(k),n.getY(k),n.getZ(k));U.push(uv.getX(k),uv.getY(k));}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.rotateX(Math.PI/2);
 return {geometry:g,levelRoadTriangles:P.length/9,totalAsphaltTriangles:a.count/3};
}
