/** PHB2 source-supported native Palace cross-section bay, review only.
 * Retain existing window aperture/glazing and exact source wall. Reversible
 * component ownership; new geometry has no reused V85 lightmap or wash.
 */
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {palaceSurveyHeightV76,palaceSurveyPlanV76} from './palace-survey-v76.js';
import {createMetricUV3} from './palace-brick-v1.js';
import src from './reference/nanjing-hotel-approach-hn1.json' with {type:'json'};
import ev from './reference/palace-hero-extension-v2.json' with {type:'json'};
import p85 from './reference/palace-survey-light-v85-pins.json' with {type:'json'};
import pcf from './reference/palace-ceramic-fascia-v1-evidence.json' with {type:'json'};
import {toWorld} from './bund-frame.js';
const L=69.9678161728662,plan=palaceSurveyPlanV76(L),runs=ev.clipIntervals;
const rows=[[6.03,2.77],[10.61,2.82],[15.20,2.78]].map(([lo,h])=>[palaceSurveyHeightV76(lo).y,palaceSurveyHeightV76(lo+h).y]);
const friezeDatums=[10.35,14.6];
const sha=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)),x=>x.toString(16).padStart(2,'0')).join(''),hash=a=>sha(a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength));
const vec=(x,y,z)=>new T.Vector3(x,y,z),EPS=1e-5;
const fields=ev.spanFields,span=q=>Object.fromEntries(fields.map((k,i)=>[{startVertex:'start',vertexCount:'count',sourcePositionSHA256:'positionSHA256',sourceNormalSHA256:'normalSHA256',sourceComponentId:'component'}[k]??k,q[i]]));
const wholeRemove=ev.wholeRemove.map(span),clipOldBands=ev.clipOldBands.map(q=>({...span(q.span),exactBounds:q.exactBounds}));
export const PHB2_DESIGN=Object.freeze({regularBays:ev.matchingRegularBays,specialsPreserved:ev.specialsPreserved,runs,rows,friezeDatums,pediments:ev.families.filter(q=>q.pediment).map(q=>q.bay),relief:ev.boundedAuthoring});
function frame(group){const f=group?.userData?.nanjingHotelAudit?.targetFaces?.find(t=>t.kind==='palace');if(!f?.engineeringSurveyV76||Math.abs(f.length-L)>1e-6)throw Error('PHB2 exact V76 frame required');const A=vec(...toWorld(...src.palace.fromEN,f.grade)),B=vec(...toWorld(...src.palace.toEN,f.grade)),U=B.clone().sub(A).normalize(),N=U.clone().cross(vec(0,1,0));return {A,U,N,grade:f.grade,toWorld:(x,y,z)=>A.clone().addScaledVector(U,x).addScaledVector(N,z).add(vec(0,y,0)),local:p=>{const q=p.clone().sub(A);return [q.dot(U),q.y,q.dot(N)]}};}
function area(poly){let a=0;for(let i=0;i<poly.length;i++){let p=poly[i],q=poly[(i+1)%poly.length];a+=p[0]*q[1]-p[1]*q[0];}return a*.5;}
/** Profile sweep; closed solid. Explicit cap/side orientation, source curved
 * cross-sections sampled into physical faces, no floating edge tubes. */
function sweep(axis,sections,polys,hard=false){const p=[],n=[],ix=[];const at=(t,q)=>axis==='x'?[t,q[0],q[1]]:[q[0],t,q[1]],M=polys[0].length;for(let i=0;i<sections.length;i++)for(let q of polys[i])p.push(...at(sections[i],q));const P=i=>vec(...p.slice(i*3,i*3+3));
 const tri=(a,b,c,out)=>{const u=P(b).sub(P(a)),v=P(c).sub(P(a));if(u.cross(v).dot(out)<0)[b,c]=[c,b];ix.push(a,b,c);};
 for(let k=0;k<sections.length-1;k++)for(let j=0;j<M;j++){const j2=(j+1)%M,a=k*M+j,b=k*M+j2,c=(k+1)*M+j,d=(k+1)*M+j2,z=polys[k],s=area(z)>0?1:-1,da=z[j2][0]-z[j][0],db=z[j2][1]-z[j][1],out=axis==='x'?vec(0,s*db,-s*da):vec(s*db,0,-s*da);tri(a,b,c,out);tri(b,d,c,out);}
 for(let k of [0,sections.length-1]){const poly=polys[k],offset=p.length/3,capOut=axis==='x'?vec(k===0?-1:1,0,0):vec(0,k===0?-1:1,0);for(let q of poly)p.push(...at(sections[k],q));for(let [a,b,c] of T.ShapeUtils.triangulateShape(poly.map(q=>new T.Vector2(...q)),[]))tri(offset+a,offset+b,offset+c,capOut);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const result=g.toNonIndexed();if(hard)result.computeVertexNormals();return result;}
function ellipseProfile(points){return points.map(p=>p.slice());}
function box(x,y,z,sx,sy,sz){const g=new T.BoxGeometry(sx,sy,sz);g.translate(x,y,z);return g.toNonIndexed();}
function ringShape(C,lo,hi,w,insetX,insetY,z){return [[C-w/2+insetX,lo+insetY,z],[C+w/2-insetX,lo+insetY,z],[C+w/2-insetX,hi-insetY,z],[C-w/2+insetX,hi-insetY,z]];}
function ringLoft(C,lo,hi,w){const rings=[[0,0,-.015],[.035,.035,-.035],[.060,.047,-.075],[.084,.062,-.14],[.110,.082,-.21],[.145,.093,-.31],[.16,.11,-.39]].map(q=>ringShape(C,lo,hi,w,...q));let p=[],ix=[];for(const r of rings)for(const v of r)p.push(...v);for(let k=0;k<rings.length-1;k++)for(let j=0;j<4;j++){const a=k*4+j,b=k*4+(j+1)%4,c=(k+1)*4+j,d=(k+1)*4+(j+1)%4;ix.push(a,b,c,b,d,c);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g.toNonIndexed();}
function phase(g,role){const p=g.attributes.position,n=g.attributes.normal,uv=[],uv1=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));const u=ay>ax&&ay>az?x:ax>az?z:x,v=ay>ax&&ay>az?z:y;uv.push(u/1.6,v/1.6);uv1.push(u/1.6,v/1.6);}g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('uv1',new T.Float32BufferAttribute(uv1,2));if(role==='ceramic')g.setAttribute('uv3',createMetricUV3(g,[.87,1.44]).attribute);return g;}
function localTransform(g,f){const m=new T.Matrix4().makeBasis(f.U,vec(0,1,0),f.N);m.setPosition(f.A);g.applyMatrix4(m);return g;}
/** Full three-storey bay model. Bounds and apertures from exact V76,
 * ratio-derived pale frieze and wrap widths, authored relief <= native
 * historic maximum. New materials never inherit old V85 receiver atlas. */
export function buildPalaceHeroExtensionV2(group){const f=frame(group),parts={clay:[],ceramic:[],frame:[]},stats={courses:0,bandCount:0,apertures:0,pediments:0,resolvedReliefs:0};function add(role,g){parts[role].push(phase(localTransform(g,f),role));}
 const curve=[[.015,.13],[.040,.245],[.073,.315],[.112,.377],[.16,.419],[.22,.44],[.28,.422],[.34,.38],[.405,.30],[.46,.21],[.515,.11],[.55,.025],[.55,.006],[.015,.006]];
 function arch(C,d,hx,hy,innerX,innerY,z,depth,bevel){const S=new T.Shape();S.moveTo(C+hx,d);for(let j=1;j<=32;j++){const a=j*Math.PI/32;S.lineTo(C+hx*Math.cos(a),d+hy*Math.sin(a));}if(innerX>0){S.lineTo(C-innerX,d);for(let j=31;j>=0;j--){const a=j*Math.PI/32;S.lineTo(C+innerX*Math.cos(a),d+innerY*Math.sin(a));}}else S.lineTo(C+hx,d);S.closePath();const g=new T.ExtrudeGeometry(S,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,steps:1});g.translate(0,0,z);return g.index?g.toNonIndexed():g;}
 function pediment(C,bay){const d=10.35+.02;add('clay',arch(C,d,1.065,.70,.885,.585,.42,.125,.012));add('clay',arch(C,d,.885,.585,.785,.50,.40,.09,.009));add('clay',arch(C,d,.785,.50,0,0,.33,.06,.008));
  // N11 resolves two symmetric curled carved reliefs only for first two
  // near-frontal source bays. Other regular pediment interiors remain plain
  // bounded recesses rather than claiming unseen copied ornament.
  if(bay===0||bay===1){for(const sign of [-1,1]){const pts=[];for(let i=0;i<=26;i++){const t=i/26*1.35*Math.PI,r=.14*(1-i/31);pts.push(vec(C+sign*(.39+r*Math.cos(t)),d+.21+r*.66*Math.sin(t),0));}const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts),32,.026,8,false);g.scale(1,1,.40);g.translate(0,0,.396);add('clay',g.toNonIndexed());}stats.resolvedReliefs++;}
  add('clay',box(C,d+.028,.43,2.18,.065,.24));stats.pediments++;}
 for(const family of ev.families){const C=family.center,W=plan.bays[family.bay].w;for(let j=0;j<rows.length;j++){const [lo,hi]=rows[j],n=6,step=(hi-lo)/n;
  for(let sign of [-1,1]){const prof=s=>curve.map(([u,z])=>[C+sign*(W/2+u),Math.max(.006,z*s)]);add('clay',sweep('y',[lo-.015,hi+.015],[prof(.91),prof(.91)]));
   for(let k=0;k<n;k++){const a=lo+k*step+(k?.007:0),b=lo+(k+1)*step-(k<n-1?.007:0);add('clay',sweep('y',[a,a+.022,b-.022,b],[prof(.91),prof(1),prof(1),prof(.91)]));stats.courses++;}}
  const sp=[[-.42,.006],[-.42,.12],[-.39,.16],[-.35,.20],[-.30,.26],[-.25,.33],[-.20,.38],[-.15,.42],[-.105,.48],[-.065,.53],[-.015,.54],[.035,.54],[.055,.46],[.055,.006]];
  const sx=2.83/2,profile=depth=>sp.map(([h,z])=>[lo+h,z*depth]);add('clay',sweep('x',[C-sx,C-sx+.14,C+sx-.14,C+sx],[profile(.70),profile(1),profile(1),profile(.70)]));
  const top=[[-.021,.008],[-.021,.16],[.008,.19],[.04,.28],[.076,.32],[.125,.34],[.17,.29],[.18,.006]],tp=top.map(([h,z])=>[hi+h,z]);add('clay',sweep('x',[C-W/2-.45,C+W/2+.45],[tp,tp]));add('frame',ringLoft(C,lo,hi,W));stats.apertures++;
  if(j===0&&family.pediment)pediment(C,family.bay);
 }}
 const lower=[[-.79,.006],[-.79,.13],[-.77,.16],[-.745,.16],[-.72,.24],[-.69,.27],[-.655,.27],[-.63,.18],[-.58,.18],[-.56,.30],[-.53,.34],[-.49,.34],[-.465,.235],[-.405,.235],[-.37,.31],[-.34,.34],[-.31,.34],[-.285,.44],[-.25,.46],[-.215,.46],[-.19,.34],[-.14,.34],[-.11,.40],[-.085,.56],[-.058,.59],[-.025,.59],[.015,.52],[.045,.47],[.065,.40],[.065,.006]];
 const pale=[[.045,.006],[.045,.36],[.625,.36],[.625,.006]],top=[[.59,.006],[.59,.37],[.61,.44],[.635,.50],[.66,.52],[.68,.46],[.68,.006]];
 function exactEndpoint(poly,b){const [lo,hi]=b,mn=Math.min(...poly.map(q=>q[0])),mx=Math.max(...poly.map(q=>q[0]));return poly.map(([y,z])=>[lo[1]+(y-mn)/(mx-mn)*(hi[1]-lo[1]),z<.0065?lo[2]:hi[2]]);}
 for(const [j,d] of friezeDatums.entries()){const profiles=[lower,pale,top];for(const [l,r] of runs){const t=.65,x=[l,l+t,r-t,r];for(let k=0;k<3;k++){const profile=profiles[k],p=profile.map(([y,z])=>[d+y,z]),end=exactEndpoint(profile,clipOldBands[j*3+k].exactBounds);if(k!==1)add('clay',sweep('x',x,[end,p,p,end],true));else{
  // End return red clay matches old native pier-overlap/strip chroma;
  // pale face continuous through interior regular run, no per-bay seams.
  add('clay',sweep('x',[l,l+t],[end,p],true));add('ceramic',sweep('x',[l+t,r-t],[p,p],true));add('clay',sweep('x',[r-t,r],[p,end],true));
 }}stats.bandCount++;}}
 const geoms={};for(const [role,a] of Object.entries(parts)){geoms[role]=mergeGeometries(a,false);if(!geoms[role])throw Error('PHB2 geometry merge failed '+role);for(const q of a)q.dispose();geoms[role].computeBoundingBox();geoms[role].computeBoundingSphere();}
 return {geoms,stats,frame:f};
}
function clippedTriangle(vertices,f,side,edge){const out=[];let inside=v=>side*(v._x-edge)>=-EPS;for(let i=0;i<vertices.length;i++){const a=vertices[i],b=vertices[(i+1)%vertices.length],ia=inside(a),ib=inside(b);if(ia)out.push(a);if(ia!==ib){let t=(edge-a._x)/(b._x-a._x),v={_x:edge};for(const k of Object.keys(a))if(k!=='_x')v[k]=a[k].map((x,j)=>x+(b[k][j]-x)*t);out.push(v);}}return out;}
/** Keep all original vertices outside selected spans bitwise. Exact
 * source long strip box faces are clipped only at the two pilot edges;
 * new interpolated UVs retain original V85 coordinate interpolation,
 * no new material uses the atlas. */
async function filterSource(mesh,sourcePin,spans,clips,f){const g=mesh.geometry,attrs=g.attributes,p=attrs.position.array;for(const [k,h] of [['position',sourcePin.sourcePositionSHA256],['normal',sourcePin.sourceNormalSHA256],['uv',sourcePin.sourceUVSHA256],['uv1',sourcePin.sourceUV1SHA256]])if(await hash(attrs[k].array)!==h)throw Error('PHB2 source '+k+' mismatch');if(g.index||attrs.position.count!==sourcePin.vertices||!attrs.uv2?.normalized||await hash(attrs.uv2.array)!==pcf.nativeUV2SliceSHA[p85.target.indexOf(sourcePin)])throw Error('PHB2 exact baked source attributes required');
 const removals=new Uint8Array(p.length/9);for(const q of [...spans,...clips]){if(q.start%3||q.count%3||await hash(attrs.position.array.subarray(q.start*3,(q.start+q.count)*3))!==q.positionSHA256||await hash(attrs.normal.array.subarray(q.start*3,(q.start+q.count)*3))!==q.normalSHA256)throw Error('PHB2 exact component span corrupt '+q.component);for(let j=q.start/3;j<(q.start+q.count)/3;j++){if(removals[j])throw Error('PHB2 span overlap');removals[j]=clips.includes(q)?2:1;}}
 const arrays=Object.fromEntries(Object.keys(attrs).map(k=>[k,[]])),keys=Object.keys(attrs);let untouched=0,removed=0,clippedOut=0;
 function append(v){for(const k of keys)arrays[k].push(...v[k]);}
 const read=i=>{let v={};for(const k of keys){const a=attrs[k];v[k]=Array.from(a.array.subarray(i*a.itemSize,(i+1)*a.itemSize));}v._x=f.local(vec(...v.position))[0];return v;};
 for(let j=0;j<removals.length;j++){if(removals[j]===0){untouched++;for(const k of keys){const a=attrs[k],start=j*3*a.itemSize;arrays[k].push(...a.array.subarray(start,start+3*a.itemSize));}continue;}if(removals[j]===1){removed++;continue;}const tri=[read(3*j),read(3*j+1),read(3*j+2)];const outside=[[-Infinity,runs[0][0]],...runs.slice(0,-1).map((q,i)=>[q[1],runs[i+1][0]]),[runs.at(-1)[1],Infinity]];for(const [lo,hi] of outside){let poly=tri;if(Number.isFinite(lo))poly=clippedTriangle(poly,f,1,lo);if(Number.isFinite(hi)&&poly.length)poly=clippedTriangle(poly,f,-1,hi);for(let k=1;k+1<poly.length;k++){append(poly[0]);append(poly[k]);append(poly[k+1]);clippedOut++;}}}
 const newg=new T.BufferGeometry();for(const k of keys){const a=attrs[k],ctor=a.array.constructor;let z=arrays[k];if(!(a.array instanceof Float32Array)&&!(a.array instanceof Float64Array))z=z.map(Math.round);newg.setAttribute(k,new T.BufferAttribute(new ctor(z),a.itemSize,a.normalized));}newg.computeBoundingBox();newg.computeBoundingSphere();return {geometry:newg,stats:{untouchedTriangles:untouched,removedTriangles:removed,sourceClippedTriangles:removals.filter(x=>x===2).length,clippedOutsideTriangles:clippedOut,retainedTriangles:newg.attributes.position.count/3}};
}
function nativeMaps(m){return {map:m.map,normalMap:m.normalMap,roughnessMap:m.roughnessMap,normalScale:m.normalScale.clone(),roughness:m.roughness,metalness:m.metalness,side:T.DoubleSide};}
export async function preparePalaceHeroExtensionV2(group,{enabled=false}={}){const f=frame(group),selected=[];for(const i of [1,2]){const p=p85.target[i],matches=group.children.filter(o=>o.isMesh&&!Array.isArray(o.material)&&o.material.customProgramCacheKey().startsWith(p.key+':palace-v80-survey-baked-irradiance'));if(matches.length!==1)throw Error('PHB2 exact source material owner '+p.key);const original=matches[0],idx=i===1?25:26,fr=await filterSource(original,p,wholeRemove.filter(q=>q.meshIndex===idx),clipOldBands.filter(q=>q.meshIndex===idx),f);const replacement=new T.Mesh(fr.geometry,original.material);replacement.name='PHB2 retained exact native source '+idx;replacement.castShadow=original.castShadow;replacement.receiveShadow=original.receiveShadow;replacement.visible=false;selected.push({original,replacement,stats:fr.stats,originalVisible:original.visible});}
 const cream=group.children.find(o=>o.isMesh&&o.material.customProgramCacheKey().includes(':pcf1-ceramic'));if(!cream||cream.material.map?.channel!==3||!cream.material.map?.isTexture)throw Error('PHB2 existing PCF1 active physical ceramic required');
 const trim=selected[1].original.material,tint=pcf.candidateTrimLinearMultiplier,clayColor=trim.color.clone().multiply(new T.Color(...tint));const mats={clay:new T.MeshStandardMaterial({...nativeMaps(trim),color:clayColor}),ceramic:new T.MeshStandardMaterial({...nativeMaps(cream.material),color:cream.material.color.clone()}),frame:new T.MeshStandardMaterial({color:0x614d39,roughness:.65,metalness:.02,side:T.DoubleSide})};
 for(const m of Object.values(mats)){if(m.lightMap||m.aoMap)throw Error('PHB2 stale source irradiance');m.name='PHB2 new physically authored '+m.name;}
 const build=buildPalaceHeroExtensionV2(group),hero=new T.Group();hero.name='PHB2 source-calibrated continuous regular runs review';for(const [role,g] of Object.entries(build.geoms)){let m=new T.Mesh(g,mats[role]);m.name='PHB2 '+role;m.castShadow=true;m.receiveShadow=true;hero.add(m);}hero.visible=false;for(const q of selected)group.add(q.replacement);group.add(hero);
 let live=false;function setEnabled(on){live=!!on;for(const q of selected){q.original.visible=live?false:q.originalVisible;q.replacement.visible=live;}hero.visible=live;return audit();}
 function audit(){return {enabled:live,source:PHB2_DESIGN,parts:Object.fromEntries(Object.entries(build.geoms).map(([k,g])=>[k,g.attributes.position.count/3])),sourceRetained:selected.map(q=>q.stats),sourceUnchangedIdentity:selected.every(q=>q.original.geometry.attributes.position.count>0),newGeometryUnbaked:Object.values(mats).every(m=>!m.lightMap),stats:build.stats,limits:'Source relative visible ratios; continuous regular runs, exact old source cross-section returns at special boundaries; distinct specials/turret, exact aperture and glazing preserved. New geometry requires fresh physical fixture/UV2 bake, no old V85 map.'};}
 if(enabled)setEnabled(true);return {hero,selected,build,setEnabled,audit,dispose(){setEnabled(false);for(const q of selected){group.remove(q.replacement);q.replacement.geometry.dispose();}group.remove(hero);for(const m of hero.children)m.geometry.dispose();for(const m of Object.values(mats))m.dispose();}};
}
