import * as T from 'three';
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js';
import {createV74Loader,fetchPinnedNative} from './heritage-people-v74-native.js';
import {stationaryV90Layout,auditStationaryV90Layout,stationaryV90ReviewPose} from './heritage-stationary-v90-layout.mjs';

export const HSRD_CREDIT='HSRD-100 by Digital Reality Lab (https://www.digitalrealitylab.com/3d-human-datasets/), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Modified: Wavefront OBJ converted to ground-centered metre glTF; source pose, mesh and image retained, normals derived from source faces.';
// Optional stationary-source module, never alters existing moving/standing actor groups.
// Source geometry and material fixed, only rigid placed transform; no procedural imitation.
export function scanSoles(model,pin){
 model.updateMatrixWorld(true);const meshes=[];model.traverse(m=>{if(m.isMesh)meshes.push(m);if(m.isSkinnedMesh)throw Error('Stationary scan must be static');});
 if(meshes.length!==1)throw Error('Unexpected source scan mesh split');
 const mesh=meshes[0],g=mesh.geometry,mat=mesh.material;
 if(Array.isArray(mat)||!mat?.isMeshStandardMaterial||!mat.map||mat.transparent||mat.alphaTest!==0||Math.abs(mat.metalness)>1e-6||Math.abs(mat.roughness-.78)>1e-6)throw Error('Unexpected source scan material');
 const p=g.attributes.position;if(p.count!==pin.vertices||(g.index?.count??p.count)/3!==pin.triangles||!g.attributes.uv||!g.attributes.normal)throw Error('Stationary source geometry mismatch');
 const unique=new Map(),vv=new T.Vector3(),bb=new T.Box3(),maxRadius={v:0};
 for(let i=0;i<p.count;i++){vv.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);bb.expandByPoint(vv);maxRadius.v=Math.max(maxRadius.v,Math.hypot(vv.x,vv.z));if(vv.y<=.035){const q=vv.toArray();unique.set(q.join(','),q);}}
 if(Math.abs(bb.min.y)>2e-6||Math.abs(bb.max.y-pin.sourceHeight)>1e-5||maxRadius.v>pin.bodyRadius)throw Error('Source height/body envelope mismatch');
 const soles=[...unique.values()],support=soles.filter(q=>q[1]<=.005);if(soles.length!==pin.soleProbes||support.length!==pin.supportProbes)throw Error('Source contact geometry mismatch');
 const distance=(q,c)=>Math.hypot(q[0]-c[0],q[2]-c[2]);let centers=[support[0],support.reduce((a,b)=>distance(support[0],b)>distance(support[0],a)?b:a)],clusters;
 for(let k=0;k<12;k++){clusters=[[],[]];for(const q of support)clusters[distance(q,centers[0])<=distance(q,centers[1])?0:1].push(q);if(clusters.some(c=>c.length<8))throw Error('Insufficient native foot samples');centers=clusters.map(c=>[c.reduce((s,p)=>s+p[0],0)/c.length,0,c.reduce((s,p)=>s+p[2],0)/c.length]);}
 if(distance(centers[0],centers[1])<.10)throw Error('Native foot support clusters not distinct');
 return {mesh,mat,soles,support,clusters,centers,maxRadius:maxRadius.v};
}
export function placeScanOnNativeFloor(spec,source,groundAt){
 const co=Math.cos(spec.yaw),si=Math.sin(spec.yaw),world=q=>[spec.e-q[0]*co-q[2]*si,spec.s+q[0]*si-q[2]*co,q[1]];
 const probe=q=>{const [e,s,y]=world(q),floor=groundAt(e,s);if(!Number.isFinite(floor))throw Error('No native floor under source sole');return {e,s,y,floor,needed:floor-y};};
 const p=source.soles.map(probe),baseY=Math.max(...p.map(a=>a.needed))+.003;
 const foot=source.clusters.map(c=>{const r=c.map(q=>{const a=probe(q);return baseY+a.y-a.floor;});return {count:c.length,minClearanceM:Math.min(...r),maxClearanceM:Math.max(...r)};});
 const clearanceMin=Math.min(...p.map(a=>baseY+a.y-a.floor)),center=groundAt(spec.e,spec.s);
 if(foot.some(f=>f.minClearanceM<.002||f.minClearanceM>.018)||clearanceMin<.002||!Number.isFinite(center)||Math.abs(center-spec.expectedFloorY)>.025||Math.abs(baseY-center)>.018)throw Error('Native foot support outside proof limits');
 return {baseY,groundY:center,foot,clearanceMin,soleProbes:p.length,sourceFootCentersLocal:source.centers};
}
function contactShadow(spec,source,placement){
 // Small source-anchored contact lobe under each captured shoe. This supplements
 // physical root light/shadow only; exact radiometric contact not claimed.
 const geo=new T.PlaneGeometry(1.05,1.30),material=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,uniforms:{foot0:{value:new T.Vector2(source.centers[0][0],source.centers[0][2])},foot1:{value:new T.Vector2(source.centers[1][0],source.centers[1][2])}},vertexShader:`varying vec2 vUV;void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform vec2 foot0,foot1; varying vec2 vUV;float lobe(vec2 p,vec2 f){vec2 d=(p-f)/vec2(.115,.19);return exp(-2.2*dot(d,d));}void main(){vec2 p=(vUV-.5)*vec2(1.05,-1.30);float edge=smoothstep(0.,.08,min(.525-abs(p.x),.65-abs(p.y)));float a=max(lobe(p,foot0),lobe(p,foot1));gl_FragColor=vec4(0.,0.,0.,.24*a*edge);}`});
 const m=new T.Mesh(geo,material);m.rotation.x=-Math.PI*.5;m.position.y=placement.groundY-placement.baseY+.0015;m.name='V90 source-based stationary shoe contact';return m;
}
export async function prepareStationaryPeopleV90(parent,D,{requested=false,initialVisible=false,groundAt,mappedMargin,toWorld,baseURL=globalThis.location?.href,renderer=null,codec='source',codecPins=null,aliases=['stationary_a','stationary_b']}={}){
 if(!requested)return null;
 if(!D||!groundAt||!mappedMargin||!toWorld||!['source','bc7'].includes(codec))throw Error('Missing V90 source/route support');
 const L=stationaryV90Layout(D,aliases),plan=auditStationaryV90Layout(D,L,{groundAt,mappedMargin});if(!plan.valid)throw Error('V90 mapped route compatibility failed '+JSON.stringify(plan));
 const group=new T.Group();group.name='optional V90 HSRD stationary incidental people';group.visible=false;
 const abort=new AbortController(),loader=createV74Loader(),assets=[],draws=[],disposables=new Set();let closed=false,visible=false,ktx=null;
 if(codec==='bc7'){if(!renderer||!codecPins)throw Error('V90 optional BC7 proof pins unavailable');ktx=new KTX2Loader().setTranscoderPath('./decoders/basis/').detectSupport(renderer);loader.setKTX2Loader(ktx);}
 function dispose(){if(closed)return;closed=true;visible=false;abort.abort();globalThis.removeEventListener?.('pagehide',onHide);group.removeFromParent();for(const a of assets)a.scene.traverse(o=>{if(!o.isMesh)return;disposables.add(o.geometry);for(const mat of [o.material].flat()){for(const [k,v] of Object.entries(mat))if(k!=='envMap'&&v?.isTexture)disposables.add(v);disposables.add(mat);}});for(const d of disposables)d?.dispose?.();ktx?.dispose();group.clear();}
 function onHide(e){if(!e.persisted)dispose();}globalThis.addEventListener?.('pagehide',onHide);
 try{
  for(const a of L.actors){
   const pin=codec==='source'?a:codecPins?.[a.alias];if(!pin||codec==='bc7'&&(pin.sourceSha256!==a.sha256||pin.triangles!==a.triangles||!pin.cpuQualified))throw Error('V90 optional codec source pin mismatch');
   const asset=await fetchPinnedNative(pin,loader,{base:baseURL,signal:abort.signal});if(closed){asset.scene.traverse(o=>{if(o.isMesh){o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();}});throw Error('V90 retired during source decode');}assets.push(asset);
   const source=scanSoles(asset.scene,a);
   if(codec==='bc7'&&(source.mat.map.format!==T.RGBA_BPTC_Format||source.mat.map.colorSpace!==T.SRGBColorSpace))throw Error('V90 codec fallback is not the audited BC7 sRGB target');
   const placement=placeScanOnNativeFloor(a,source,groundAt),root=new T.Group();root.name='source-native stationary pose '+a.alias;root.position.set(...toWorld(a.e,a.s,placement.baseY));root.rotation.y=a.yaw;root.add(asset.scene);source.mesh.castShadow=true;source.mesh.receiveShadow=true;
   const contact=contactShadow(a,source,placement);root.add(contact);group.add(root);disposables.add(contact.geometry);disposables.add(contact.material);
   root.updateMatrixWorld(true);
   draws.push({alias:a.alias,e:a.e,s:a.s,yaw:a.yaw,sourceSHA256:a.sha256,loadedSHA256:pin.sha256,bytes:pin.bytes,triangles:a.triangles,sourceBodyRadiusM:source.maxRadius,textureFormat:source.mat.map.format,textureColorSpace:source.mat.map.colorSpace,placement,root});
  }
  parent.add(group);
  function audit(){return {requested,enabled:!closed&&visible,codec,loadedBytes:draws.reduce((s,a)=>s+a.bytes,0),stationaryCount:draws.length,movingPopulationChanged:false,attribution:HSRD_CREDIT,plan,actors:draws.map(({root,...a})=>a),estimatedTextureMipPayloadBytes:draws.length*(codec==='bc7'?22369648:89478484),memoryEstimateOnly:true};}
  function setVisible(on,viewer=null){if(closed)throw Error('V90 disposed');if(on&&viewer?.area==='land'&&L.collisionMargin(viewer.e,viewer.s)<.65)throw Error('Cannot enable stationary obstacles underneath current user');visible=!!on;group.visible=visible;return audit();}
  setVisible(initialVisible);
  return {group,L,audit,setVisible,dispose,collisionMargin:(e,s)=>visible?L.collisionMargin(e,s):Infinity,reviewPose:opts=>stationaryV90ReviewPose(D,L,{groundAt,mappedMargin,...opts})};
 }catch(e){dispose();throw e;}
}
