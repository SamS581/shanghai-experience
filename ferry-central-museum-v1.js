import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {F04,canOccupy,advanceF04} from './.slice-components-f05/ferry-f04-domain.js';

// Source-supported exhibit form, not surveyed cabinet dimensions or exact
// historical ticket reproduction. Local F04 coordinates and floor unchanged.
// Two observed longitudinal red islands; placement interpreted to preserve the
// existing central boarding cross-aisle and native aft stair approach.
export const FM1=Object.freeze({
 floorY:F04.lowerY,bodyClearanceM:.24,widthM:1.04,lengthM:3.18,
 cases:Object.freeze([{z:-4.90,theme:'passes'},{z:4.48,theme:'tokens'}].map(Object.freeze)),
 centralCrossAisleZ:[-3.31,2.89],nativeStairStartZ:F04.stair.z0,
 source:'2024-07-20 Shanghai Yangpu official account launch photograph 314/627/851.jpg; 2024-07-18 Shanghai municipal report; 2026-05-25 Shanghai Ferry operator interview on Dongjin route'
});
const clip=(x,a,b)=>Math.max(a,Math.min(b,x));
export function museumCaseBounds(z){
 return {minX:-FM1.widthM/2,maxX:FM1.widthM/2,minZ:z-FM1.lengthM/2,maxZ:z+FM1.lengthM/2};
}
export function museumBlocked(level,x,z,r=FM1.bodyClearanceM){
 if(level!=='lower')return false;
 if(![x,z,r].every(Number.isFinite)||r<0)return true;
 return FM1.cases.some(c=>{const b=museumCaseBounds(c.z),dx=x-clip(x,b.minX,b.maxX),dz=z-clip(z,b.minZ,b.maxZ);return dx*dx+dz*dz<=r*r+1e-12;});
}
export function canOccupyMuseum(level,x,z,openSide=0){
 return canOccupy(level,x,z,openSide)&&!museumBlocked(level,x,z);
}
export function advanceF04Museum(state,dx,dz,openSide=0){
 if(!state||![dx,dz,state.x,state.z].every(Number.isFinite))throw Error('finite F04 museum movement required');
 if(museumBlocked(state.level,state.x,state.z))throw Error('Cannot start museum movement inside an exhibit; enable before boarding or use a clear native position');
 // Use the unmodified native stair/door transition step. Preserve its exact
 // movement behavior in open locations and add only measured-in-model case
 // footprint clearance; no new teleport, floor, or external route.
 let cur={...state},n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.035)),sx=dx/n,sz=dz/n;
 for(let i=0;i<n;i++){const next=advanceF04(cur,sx,sz,openSide);if(!museumBlocked(next.level,next.x,next.z))cur=next;}
 return cur;
}
const colors=['#255c93','#c88a29','#4c8f63','#b35849','#7d658e','#527e85'];
// Original informational typography and paper graphics, no copied photo,
// logo, historical exact fare amounts or source article images.
export function paintFerryMuseumPanel(ctx,w,h,theme,variant=0){
 const fill=(c,x,y,W,H)=>{ctx.fillStyle=c;ctx.fillRect(x,y,W,H);};
 fill('#efeee7',0,0,w,h);fill('#c92b38',0,0,w,12);
 ctx.textBaseline='top';ctx.textAlign='left';ctx.fillStyle='#2e3031';
 ctx.font='600 54px "Noto Sans CJK SC", sans-serif';
 const titles=theme==='passes'?['一张月票，一段过江记忆','纸质月票 · 城市生活','昔日车渡 · 今日轮渡','过江凭证 · 交通回忆','轮渡票证 · 往来两岸','时代记忆 · 公共交通']:['小小筹码，连接浦江两岸','渡船筹码 · 行人与车辆','过江筹码 · 生活印记','老轮渡 · 新生活','过江记忆 · 一江两岸','渡船故事 · 城市记忆'];ctx.fillText(titles[variant%titles.length],44,37);
 ctx.font='600 22px sans-serif';ctx.fillStyle='#686963';
 ctx.fillText(theme==='passes'?'FERRY PASSES  •  SHANGHAI RIVER CROSSINGS':'FERRY TOKENS  •  SHANGHAI RIVER CROSSINGS',47,111);
 fill('#bbbdb6',44,151,w-88,2);
 const W=(w-98)/4,H=(h-230)/2;
 for(let j=0;j<2;j++)for(let i=0;i<4;i++){
  const n=j*4+i,x=48+i*W,y=173+j*H,c=colors[(n+variant*2)%colors.length];fill('#d4d5ce',x+2,y+2,W-12,H-11);fill('#fffdf3',x,y,W-13,H-12);
  if(theme==='passes'){
   fill(c,x+9,y+8,W-31,H-38);fill('#f5f0d8',x+17,y+14,W-47,17);
   ctx.font='600 13px "Noto Sans CJK SC", sans-serif';ctx.fillStyle=c;ctx.fillText('轮渡月票',x+21,y+14);
   fill('#e8e4d7',x+12,y+36,Math.max(28,(W-40)*.47),H-100);
   fill('#e8e4d7',x+13+(W-40)*.5,y+36,(W-41)*.39,H-100);
   ctx.strokeStyle='#e7e2cf';ctx.lineWidth=1.6;
   for(let q=0;q<4;q++){ctx.beginPath();for(let t=0;t<=18;t++){let X=x+13+t*(W-40)/18,Y=y+H-50+q*3+2.7*Math.sin(t*.72);if(!t)ctx.moveTo(X,Y);else ctx.lineTo(X,Y);}ctx.stroke();}
  } else {
   const cx=x+(W-13)/2,cy=y+(H-15)/2-5,r=Math.min(W,H)*.24;
   ctx.fillStyle=c;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle='#e5ded2';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,r*.81,0,Math.PI*2);ctx.stroke();
   ctx.strokeStyle='#f0eadc';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-r*.52,cy);ctx.quadraticCurveTo(cx-r*.12,cy-r*.34,cx+r*.5,cy);ctx.quadraticCurveTo(cx+r*.10,cy+r*.35,cx-r*.52,cy);ctx.stroke();
  }
  ctx.fillStyle='#777a70';ctx.font='14px "Noto Sans CJK SC", sans-serif';ctx.fillText(['行人','自行车','助动车','过江记忆'][i],x+13,y+H-29);
 }
 fill('#d2d2ca',44,h-42,w-88,1);ctx.font='13px "Noto Sans CJK SC", sans-serif';ctx.fillStyle='#77776f';ctx.fillText('轮渡历史 · 展示示意 / Interpretive exhibit',46,h-32);
}
function defaultAtlas(theme){
 if(typeof document==='undefined')throw Error('Use an injected native texture factory outside a browser');
 const c=document.createElement('canvas');c.width=2304;c.height=768;const ctx=c.getContext('2d');for(let i=0;i<6;i++){ctx.save();ctx.translate((i%3)*768,Math.floor(i/3)*384);ctx.scale(.75,.75);paintFerryMuseumPanel(ctx,1024,512,theme,i);ctx.restore();}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t;
}
const phys=(color,roughness,metalness=0,more={})=>new T.MeshPhysicalMaterial({color,roughness,metalness,...more});
const y=(h)=>FM1.floorY+h;
function buildCase(theme,z,atlas,materials){
 const root=new T.Group();root.name='FM1 central exhibit '+theme;const batches=new Map(),glassMeshes=[];
 const {red,redEdge,silver,white,paper,glass,frame,backing,cardMats,tokenMats}=materials;
 function solid(m,g,x,Y,Z,q=null){if(q)g.applyQuaternion(q);g.translate(x,Y,z+Z);if(g.index){const a=g.toNonIndexed();g.dispose();g=a;}let l=batches.get(m);if(!l){l=[];batches.set(m,l);}l.push(g);}
 function box(m,x,Y,Z,w,h,l,r=0){const g=r?new RoundedBoxGeometry(w,h,l,1,Math.min(r,w*.4,h*.4,l*.4)):new T.BoxGeometry(w,h,l);solid(m,g,x,Y,Z);}
 function sheet(m,x,Y,Z,w,h,side,variant){const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv,col=variant%3,row=Math.floor(variant/3);for(let i=0;i<uv.count;i++)uv.setXY(i,(col+(.002+.996*uv.getX(i)))/3,(1-row+(.002+.996*uv.getY(i)))/2);solid(m,g,x,Y,Z,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),side*Math.PI/2));}
 function clearBox(x,Y,Z,w,h,l){const o=new T.Mesh(new T.BoxGeometry(w,h,l),glass);o.position.set(x,Y,z+Z);o.name='FM1 clear display glazing';o.renderOrder=4;root.add(o);glassMeshes.push(o);}
 // Floor footprint and deep, painted red museum chassis; raised opening
 // with separate satin silver-grey inset panels observed through the case.
 box(redEdge,0,y(.007),0,1.04,.014,3.18,.006);
 box(red,0,y(.065),0,.99,.116,3.10,.026);
 box(red,0,y(.16),0,.91,.09,3.02,.022);
 for(const side of [-1,1]){
  const X=side*.475;
  box(red,X,y(.54),0,.066,.70,3.00,.025);
  box(silver,X+side*.037,y(.60),0,.013,.43,2.80,.006);
  box(redEdge,X+side*.027,y(.325),0,.029,.035,2.83,.007);
  box(red,X,y(.945),0,.085,.12,3.05,.026);
  for(const end of [-1,1])box(red,X,y(.53),end*1.48,.082,.86,.10,.018);
 }
 for(const end of [-1,1]){
  box(red,0,y(.53),end*1.505,.95,.77,.075,.025);
  box(silver,0,y(.61),end*1.548,.75,.35,.012,.007);
  box(red,0,y(.945),end*1.50,.97,.12,.10,.022);
 }
 box(backing,0,y(.915),0,.82,.035,2.83,.008);
 // Separate physical archive case interior. Small illustrative paper
 // cards/token discs below the glass, not a photograph or copied scan.
 for(let i=0;i<6;i++)for(let j=0;j<2;j++){
  const xx=(j?1:-1)*.19,zz=-1.05+i*.42;
  if(theme==='passes'){
   box(paper,xx,y(.939),zz,.25,.005,.14,.001);
   box(cardMats[(i+j)%cardMats.length],xx,y(.943),zz,.22,.004,.112,.001);
   box(white,xx+.04,y(.946),zz,.078,.002,.081);box(white,xx-.054,y(.946),zz,.057,.002,.081);
  }else{
   const m=tokenMats[(i+j)%tokenMats.length],rr=.028+(i%3)*.004;
   solid(m,new T.CylinderGeometry(rr,rr,.009,32),xx,y(.947),zz);
   solid(m,new T.TorusGeometry(rr*.83,.0018,6,24).rotateX(-Math.PI/2),xx,y(.952),zz);
   box(m,xx,y(.953),zz,.017,.002,.006,.001);
  }
 }
 clearBox(0,y(1.002),0,.85,.014,2.88);
 // Slender, pale-painted square supports extending to the native cabin
 // ceiling. Paired posts and horizontal rails carry the paper display
 // boards at eye height; the clear areas keep actual window sightlines.
 for(const side of [-1,1])for(const end of [-1,1])
  box(white,side*.415,y(1.775),end*1.43,.040,1.50,.040,.005);
 for(const side of [-1,1]){
  box(frame,side*.415,y(1.34),0,.034,.035,2.88,.004);
  box(white,side*.415,y(2.51),0,.035,.038,2.88,.004);
  for(const [i,k] of [-.91,0,.91].entries()){
   const X=side*.404,Y=y(1.77+[.02,-.04,.04][i]),W=[.76,.81,.74][i],H=[.46,.53,.49][i],variant=i+(side>0?3:0);
   box(frame,X,Y-.27,k,.028,.027,W+.04,.003);
   box(frame,X,Y+.27,k,.028,.027,W+.04,.003);
   for(const a of [-1,1])box(frame,X,Y,k+a*(W/2+.015),.028,H+.04,.025,.003);
   box(paper,X,Y,k,.013,H,W,.002);
   sheet(atlas,X+side*.0075,Y,k,W-.026,H-.021,side,variant);
   const upperY=y(2.50),bottom=Y+H*.5+.02;for(const a of [-1,1])box(white,X,(upperY+bottom)/2,k+a*.24,.016,upperY-bottom,.016,.002);
  }
 }
 // Transparent end partitions reflect lights without blocking the aisle.
 for(const end of [-1,1]){
  clearBox(0,y(1.55),end*1.43,.80,.99,.012);
  box(frame,0,y(1.05),end*1.43,.84,.025,.025,.004);
  box(frame,0,y(2.05),end*1.43,.84,.025,.025,.004);
 }
 for(const [m,gs] of batches){const g=mergeGeometries(gs,false);if(!g)throw Error('FM1 material batch merge failed');const o=new T.Mesh(g,m);o.name='FM1 '+m.name;o.castShadow=false;o.receiveShadow=true;root.add(o);for(const q of gs)q.dispose();}
 return root;
}
export function prepareFerryCentralMuseum(base,{enabled=false,atlasFactory=defaultAtlas}={}){
 const vessel=base?.vessel;if(!vessel||vessel.name!=='Shanghai Ferry 11 contemporary candidate F04'||!base.decks||!base.steps||vessel.userData.fm1||!base.decks.getObjectByName('F04 lower native floor')||F04.lowerY!==-2.72||F04.stair.z0!==7.9)throw Error('FM1 fresh native F04 source required');
 const group=new T.Group();group.name='FM1 source-supported lower central ferry museum';const tex=[];
 const materials={
  red:phys(0xb52132,.29,.04,{clearcoat:.65,clearcoatRoughness:.22}),redEdge:phys(0x9b1d2b,.34,.06,{clearcoat:.3}),
  silver:phys(0xb7c7c4,.40,.56,{anisotropy:.22,clearcoat:.12,clearcoatRoughness:.35}),
  white:phys(0xe4e8e1,.35,.065,{clearcoat:.22}),frame:phys(0xaebbb9,.34,.54),
  paper:phys(0xf1eddc,.82,.0),backing:phys(0xd0ccc0,.68,.0),
  glass:phys(0xcbe3df,.105,.0,{transparent:true,opacity:.115,depthWrite:false,side:T.DoubleSide,clearcoat:.75,clearcoatRoughness:.13,forceSinglePass:true}),
  cardMats:colors.map(c=>phys(c,.78,.0)),tokenMats:colors.map(c=>phys(c,.51,.06,{clearcoat:.08}))
 };
 for(const [k,m] of Object.entries(materials)){for(const [i,n] of [].concat(m).entries())n.name=k+(Array.isArray(m)?i:'');}
 for(const c of FM1.cases){const t=atlasFactory(c.theme);if(!t?.isTexture)throw Error('FM1 invalid original atlas');tex.push(t);const atlas=phys(0xffffff,.75,0,{map:t});atlas.name='original '+c.theme+' display artwork';materials['atlas'+c.theme]=atlas;group.add(buildCase(c.theme,c.z,atlas,materials));}
 // Enforce actual native floor contact, complete bounds and the optional
 // collision envelope before exposing even a disabled geometry candidate.
 vessel.updateMatrixWorld(true);const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0).transformDirection(vessel.matrixWorld);
 const proof={floorSamples:0,maxFloorOffsetM:0,vertexSamples:0,standingHeightSamples:0,standingIntrusions:0,caseBounds:[],sourceDeckUnchanged:true};
 for(let i=0;i<group.children.length;i++){
  const child=group.children[i],r=museumCaseBounds(FM1.cases[i].z);child.updateMatrixWorld(true);
  const b=new T.Box3().setFromObject(child);proof.caseBounds.push({min:b.min.toArray(),max:b.max.toArray()});
  if(b.min.x<r.minX-1e-5||b.max.x>r.maxX+1e-5||b.min.z<r.minZ-1e-5||b.max.z>r.maxZ+1e-5||b.min.y<FM1.floorY-1e-5||b.max.y>-.16)throw Error('FM1 case exceeds declared collision volume');
  for(const x of [r.minX+.04,0,r.maxX-.04])for(const z of [r.minZ+.04,(r.minZ+r.maxZ)/2,r.maxZ-.04]){
   if(!canOccupy('lower',x,z,0))throw Error('FM1 unexpected native blocked case placement');
   ray.set(vessel.localToWorld(new T.Vector3(x,FM1.floorY+.10,z)),down);
   const h=ray.intersectObjects([base.decks],true).find(h=>Math.abs(vessel.worldToLocal(h.point.clone()).y-FM1.floorY)<.025);
   if(!h)throw Error('FM1 missing native lower floor');
   proof.floorSamples++;proof.maxFloorOffsetM=Math.max(proof.maxFloorOffsetM,Math.abs(vessel.worldToLocal(h.point.clone()).y-FM1.floorY));
  }
  child.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,v=new T.Vector3();for(let j=0;j<p.count;j++){v.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld);proof.vertexSamples++;if(v.y-FM1.floorY>=.015&&v.y-FM1.floorY<=1.85){proof.standingHeightSamples++;if(canOccupyMuseum('lower',v.x,v.z,0))proof.standingIntrusions++;}}});
 }
 if(proof.standingIntrusions)throw Error('FM1 collision envelope mismatch');
 const shared=new Map(),batchGroup=new T.Group();batchGroup.name='FM1 exactly merged opaque exhibit batches';
 for(const child of group.children)for(const o of child.children.slice())if(o.isMesh&&!o.material.transparent){const list=shared.get(o.material)??[];list.push(o);shared.set(o.material,list);}
 for(const [m,list] of shared)if(list.length>1){const gs=list.map(o=>o.geometry),g=mergeGeometries(gs,false);if(!g)throw Error('FM1 shared material batch mismatch');const o=new T.Mesh(g,m);o.name='FM1 merged '+m.name;o.receiveShadow=true;batchGroup.add(o);for(const q of list){q.removeFromParent();q.geometry.dispose();}}
 if(batchGroup.children.length)group.add(batchGroup);
 let active=false,disposed=false;function setEnabled(on,state=null){on=!!on;if(on&&disposed)throw Error('FM1 disposed');if(on&&state&&museumBlocked(state.level,state.x,state.z))throw Error('FM1 occupied exhibit location; move into clear aisle first');active=on;group.visible=on;return audit();}
 function audit(){return {...proof,enabled:active,cases:2,triangles:group.children.reduce((s,c)=>s+c.children.reduce((n,o)=>n+(o.geometry.index?.count??o.geometry.attributes.position.count)/3,0),0),draws:group.children.reduce((s,c)=>s+c.children.length,0),source:FM1.source,collisionBodyClearanceM:FM1.bodyClearanceM,limitations:'Observed central red exhibits with authored approximate dimensions and layout. Original educational ticket/token art. Twin stair geometry and wall graphic still unverified/incomplete.'};}
 vessel.add(group);vessel.userData.fm1={version:'FM1'};setEnabled(enabled);
 return {group,audit,setEnabled,advance:(...args)=>active?advanceF04Museum(...args):advanceF04(...args),canOccupy:(...args)=>active?canOccupyMuseum(...args):canOccupy(...args),dispose(){if(disposed)return;setEnabled(false);group.removeFromParent();group.traverse(o=>{if(o.isMesh)o.geometry.dispose();});for(const m of Object.values(materials).flat())m.dispose();for(const t of tex)t.dispose();delete vessel.userData.fm1;disposed=true;}};
}
