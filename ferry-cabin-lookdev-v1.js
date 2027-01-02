/** FCV1 source-native cabin PBR look-dev, optional only. No photo pixels.
 * Actual opaque geometry directional visibility fields, separate physical
 * clear-glass compositing and explicit one-off actual-scene reflection.
 * Requires FC1+FRo1+FR1 selected; FM1 separately baked ON/OFF. */
import * as T from 'three';
import evidence from './reference/ferry-cabin-field-v1.json' with {type:'json'};
const NX=19,NZ=41,NY=5,HEIGHT=2460,MODES=['day','dusk','night'];
const PINS={white:'9da51821',roof:'afa6309d',trim:'ee5d5a3d',steel:'a352fd29',light:'32d82655',cabin:'96d523d9',seat:'9f9f1ac5',seatEdge:'007cc3e5',lower:'56a112fd',stair:'251ab5c5',history:'df2afc01'};
const DETAIL_PINS=new Set(['bd355a2d','bbab2a8f','40084d96','f23b998d','3e9ebb35','b4a1ccc9','e2990941','bd154f15','34f4c605','90bd8b6d']);
const MUSEUM_PINS=new Set(['9679a409','ffc7276d','22630a19','a66199c1','1db41609','a573e725','bc856d3d','31385265','3611ec79','7f858c61','d35f5c89','303cba29','fd007bc1','d7cb54b9','ea5f30d1','53f98c05','abc123b9','23c2bf8d','3772e3d1','13278751','a81f12d1']);
// Relative radiance in the root scene's authored linear display scale, source
// photos bound material contrast but do not measure irradiance. Day overcast
// and mixed practicals; twilight/night are explicit inferred mood values.
const INCIDENT={day:{sky:[1.45,1.51,1.56],river:[.51,.54,.52],bounce:[1.10,1.08,1.02],practical:[.075,.068,.058]},dusk:{sky:[.57,.66,.84],river:[.25,.29,.34],bounce:[.64,.58,.50],practical:[.095,.079,.062]},night:{sky:[.10,.14,.22],river:[.09,.12,.17],bounce:[.42,.36,.29],practical:[.145,.112,.082]}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function fnv(array){let h=2166136261,v=new Uint8Array(array.buffer,array.byteOffset,array.byteLength);for(const n of v)h=Math.imul(h^n,16777619)>>>0;return h.toString(16).padStart(8,'0');}
const pin=o=>fnv(o.geometry.attributes.position.array);
function once(s,k,v){if(s.split(k).length!==2)throw Error('FCV1 native shader marker changed '+k.slice(0,65));return s.replace(k,v);}
function texture(bytes,w,h){const t=new T.DataTexture(bytes,w,h,T.RGBAFormat,T.UnsignedByteType);t.colorSpace=T.NoColorSpace;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.generateMipmaps=false;t.needsUpdate=true;return t;}
export async function decodeFerryCabinField(museum=false){
 const d=evidence.fields[museum?'on':'off'];if(!d||evidence.fieldHeight!==HEIGHT||d.byteLength!==NX*HEIGHT*4)throw Error('FCV1 field dimensions mismatch');
 const compressed=Uint8Array.from(atob(d.base64),x=>x.charCodeAt(0));const ds=new DecompressionStream('deflate');const bytes=new Uint8Array(await new Response(new Blob([compressed]).stream().pipeThrough(ds)).arrayBuffer());
 if(bytes.length!==d.byteLength)throw Error('FCV1 decoded field length mismatch');
 // WebCrypto may be absent in an insecure origin; fail closed rather than
 // accepting altered baked bytes. localhost/static HTTPS are supported.
 if(!globalThis.crypto?.subtle)throw Error('FCV1 SHA256 verification unavailable');
 const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');if(hash!==d.sha256)throw Error('FCV1 decoded field hash mismatch');
 return {bytes,sha256:hash,triangles:d.triangles,sourceGeometrySHA256:d.sourceGeometrySHA256};
}
function coord(value,min,max,n){return clamp((value-min)/(max-min)*(n-1),0,n-1);}
export function cabinFieldSample(bytes,p,n){const level=p[1]<-.05?0:1,ys=evidence.levelY[level];const x=coord(p[0],-4.5,4.5,NX),z=coord(p[2],-10,10,NZ),y=coord(p[1],ys[0],ys.at(-1),NY),ix=Math.floor(x),iz=Math.floor(z),iy=Math.floor(y),jx=Math.min(ix+1,NX-1),jz=Math.min(iz+1,NZ-1),jy=Math.min(iy+1,NY-1),f=[x-ix,z-iz,y-iy];const normal=new T.Vector3(...n).normalize(),out=[0,0,0,0];
 const axis=[[normal.x>=0?0:1,normal.x*normal.x],[normal.z>=0?2:3,normal.z*normal.z],[normal.y>=0?4:5,normal.y*normal.y]];
 for(const [a,w] of axis)for(let k=0;k<8;k++){const X=k&1?jx:ix,Z=k&2?jz:iz,Y=k&4?jy:iy,weight=(k&1?f[0]:1-f[0])*(k&2?f[1]:1-f[1])*(k&4?f[2]:1-f[2])*w,row=(((a*2+level)*NY+Y)*NZ+Z),i=(row*NX+X)*4;for(let c=0;c<4;c++)out[c]+=bytes[i+c]/255*weight;}
 return out;
}
// Do not affect the vessel exterior shell, promenade, open deck, wheelhouse or
// native hull. Interior facing wall vertices and floor/ceiling only.
export function cabinInteriorMask(p,n){const [x,y,z]=p,[nx,ny,nz]=n,lower=y<-.05;if(lower){if(y< -2.731||y>-.10||Math.abs(x)>4.78||Math.abs(z)>10.02)return 0;if(Math.abs(x)>4.48&&nx*Math.sign(x)>.14)return 0;if(Math.abs(z)>9.65&&nz*Math.sign(z)>.14)return 0;if(y>-.30&&ny>.15)return 0;}
 else{if(y<-.015||y>2.83||Math.abs(x)>3.76||z< -7.38||z>7.82)return 0;if(Math.abs(x)>3.47&&nx*Math.sign(x)>.14)return 0;if(z< -7.06&&nz<-.14||z>7.55&&nz>.14)return 0;if(y>2.47&&ny>.15)return 0;}
 return 1;
}
const glsl=`
uniform sampler2D fcvField;
uniform vec3 fcvSky,fcvRiver,fcvBounce,fcvPractical;
uniform mat4 fcvVesselInverse;
uniform float fcvMode,fcvProbeDeck,fcvProbeReady;
varying vec3 fcvP,fcvN;
float fcvInside(){vec3 p=fcvP,n=normalize(fcvN);if(p.y<-.05){if(p.y< -2.731||p.y>-.10||abs(p.x)>4.78||abs(p.z)>10.02)return 0.;if(abs(p.x)>4.48&&n.x*sign(p.x)>.14)return 0.;if(abs(p.z)>9.65&&n.z*sign(p.z)>.14)return 0.;if(p.y>-.30&&n.y>.15)return 0.;}else{if(p.y<-.015||p.y>2.83||abs(p.x)>3.76||p.z< -7.38||p.z>7.82)return 0.;if(abs(p.x)>3.47&&n.x*sign(p.x)>.14)return 0.;if((p.z< -7.06&&n.z<-.14)||(p.z>7.55&&n.z>.14))return 0.;if(p.y>2.47&&n.y>.15)return 0.;}return 1.;}
float fcvDeck(){return step(-.05,fcvP.y);}
vec4 fcvAt(float a,vec3 p){float level=fcvDeck();float lo=mix(-2.60,.12,level),hi=mix(-.25,2.44,level);float x=clamp((p.x+4.5)/9.,0.,1.)*18.;float z=clamp((p.z+10.)/20.,0.,1.)*40.;float y=clamp((p.y-lo)/(hi-lo),0.,1.)*4.;float i=floor(y),j=min(4.,i+1.);float row=(a*2.+level)*205.+i*41.;float row2=(a*2.+level)*205.+j*41.;return mix(texture2D(fcvField,vec2((x+.5)/19.,(row+z+.5)/2460.)),texture2D(fcvField,vec2((x+.5)/19.,(row2+z+.5)/2460.)),fract(y));}
vec4 fcvFieldAt(vec3 p,vec3 n){n=normalize(n);vec3 w=n*n;return fcvAt(n.x>=0.?0.:1.,p)*w.x+fcvAt(n.z>=0.?2.:3.,p)*w.z+fcvAt(n.y>=0.?4.:5.,p)*w.y;}
vec3 fcvIncident(vec4 f){return 3.14159265*(f.r*fcvSky+f.g*fcvRiver+f.b*fcvBounce+fcvPractical*(.40+.60*f.a));}
float fcvOpening(vec3 d){vec3 n=normalize(fcvN);vec4 f=fcvFieldAt(fcvP+n*.10,d);return clamp(f.r+f.g,0.,1.);}
float fcvDirectionalGain(vec3 vd){if(fcvInside()<.5)return 1.;vec3 worldD=inverseTransformDirection(vd,viewMatrix);vec3 d=normalize(mat3(fcvVesselInverse)*worldD);return .055+.80*fcvOpening(d);}
float fcvLightGain(vec3 lp,vec4 field){if(fcvInside()<.5)return 1.;vec3 worldP=(vec4(lp,0.)*viewMatrix).xyz+cameraPosition;vec3 p=(fcvVesselInverse*vec4(worldP,1.)).xyz;float level=fcvDeck();bool upper=p.y>2.30&&p.y<2.66&&abs(p.x)<.24&&abs(p.z)<6.;bool lower=p.y>-.32&&p.y<-.18&&abs(p.x)<.24&&abs(p.z)<6.;if(upper||lower){return ((upper&&level>.5)||(lower&&level<.5))?1.:.025;}return .025+.50*clamp(field.r+field.g,0.,1.);}
float fcvReflectionMask(){return fcvInside()*fcvProbeReady*(1.-step(.25,abs(fcvDeck()-fcvProbeDeck)));}
`;
export function patchFerryCabinShader(sh,uniforms,localMatrix,floor=false){
 Object.assign(sh.uniforms,uniforms,{fcvLocalMatrix:{value:localMatrix}});
 sh.vertexShader=once(sh.vertexShader,'#include <common>','#include <common>\nuniform mat4 fcvLocalMatrix; varying vec3 fcvP,fcvN;');
 sh.vertexShader=once(sh.vertexShader,'#include <project_vertex>','#include <project_vertex>\nfcvP=(fcvLocalMatrix*vec4(transformed,1.)).xyz;fcvN=normalize(mat3(fcvLocalMatrix)*objectNormal);');
 sh.fragmentShader=once(sh.fragmentShader,'#include <common>','#include <common>\n'+glsl);
 let begin=T.ShaderChunk.lights_fragment_begin;begin=once(begin,'IncidentLight directLight;','IncidentLight directLight;\nfloat fcvMask=fcvInside();vec3 fcvNorm=normalize(fcvN);vec4 fcvCurrent=fcvMask>.5?fcvFieldAt(fcvP+fcvNorm*.10,fcvNorm):vec4(0.);');
 const amb='vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );',hemi='irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );';
 begin=once(begin,amb,amb+'\nirradiance=mix(irradiance,fcvIncident(fcvCurrent),fcvMask);');begin=once(begin,hemi,hemi.replace(';',' * (1.-fcvMask);'));
 for(const [line,fn] of [['getPointLightInfo( pointLight, geometryPosition, directLight );','fcvLightGain(pointLight.position,fcvCurrent)'],['getSpotLightInfo( spotLight, geometryPosition, directLight );','fcvLightGain(spotLight.position,fcvCurrent)'],['getSunLightInfo( sunLight, directLight );','fcvDirectionalGain(directLight.direction)'],['getDirectionalLightInfo( directionalLight, directLight );','fcvDirectionalGain(directLight.direction)']])begin=once(begin,line,line+'\nif(directLight.visible) directLight.color *= '+fn+';');
 sh.fragmentShader=once(sh.fragmentShader,'#include <lights_fragment_begin>',begin);
 // PMREM is used solely for bounded captured specular. No double-counting
 // diffuse irradiance and no new exterior reflections from mixed meshes.
 let maps=T.ShaderChunk.lights_fragment_maps;maps=once(maps,'irradiance += getIBLIrradiance( geometryNormal );','irradiance += getIBLIrradiance( geometryNormal ) * 0.;');maps=once(maps,'radiance += iblRadiance;','radiance += iblRadiance * fcvReflectionMask();');maps=once(maps,'clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );','clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness ) * fcvReflectionMask();');
 sh.fragmentShader=once(sh.fragmentShader,'#include <lights_fragment_maps>',maps);if(floor){sh.fragmentShader=once(sh.fragmentShader,'#include <common>','#include <common>\nuniform sampler2D fcvFloorRough;');sh.fragmentShader=once(sh.fragmentShader,'#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.49*texture2D(fcvFloorRough,fcvP.xz*1.65).g,fcvInside());');let norms=T.ShaderChunk.normal_fragment_maps;norms=once(norms,'dHdxy_fwd()','dHdxy_fwd()*mix(1.,.36,fcvInside())');sh.fragmentShader=once(sh.fragmentShader,'#include <normal_fragment_maps>',norms);}return sh;
}
// Thin dielectric two-interface incoherent reflection; no color-painted glass.
// Direct exterior remains in the real renderer framebuffer and is alpha
// composited, not projected screenshots. A real captured cube is optional.
export function thinGlassReflectance(cos,ior=1.5){const x=clamp(Math.abs(cos),0,1),f0=((ior-1)/(ior+1))**2,f=f0+(1-f0)*(1-x)**5;return 2*f/(1+f);}
function glassMaterial(local,shared,closed){const m=new T.ShaderMaterial({name:'FCV1 neutral thin dielectric glass',transparent:true,side:closed?T.FrontSide:T.DoubleSide,forceSinglePass:true,depthWrite:false,depthTest:true,toneMapped:true,uniforms:{...shared,fcvLocalMatrix:{value:local}},vertexShader:`uniform mat4 fcvLocalMatrix;varying vec3 gP,gN,gLocal;void main(){gP=(modelMatrix*vec4(position,1.)).xyz;gN=normalize(mat3(modelMatrix)*normal);gLocal=(fcvLocalMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform samplerCube fcvCube;uniform float fcvProbeDeck,fcvProbeReady;varying vec3 gP,gN,gLocal;void main(){vec3 V=normalize(cameraPosition-gP),N=normalize(gN);if(dot(V,N)<0.)N=-N;float c=clamp(dot(V,N),0.,1.);float f=.04+.96*pow(1.-c,5.);float r=2.*f/(1.+f);float deck=step(-.05,gLocal.y);float avail=fcvProbeReady*(1.-step(.25,abs(deck-fcvProbeDeck)));float refl=r*avail;float absorb=.012+.018*pow(1.-c,2.);float a=clamp(refl+absorb*(1.-refl),.001,1.);vec3 reflected=vec3(0.);if(avail>.5)reflected=textureCube(fcvCube,reflect(-V,N)).rgb;gl_FragColor=vec4(max(vec3(0.),reflected*refl/a),a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});return m;}
function microTextures(){const w=256,d=new Uint8Array(w*w*4),rough=new Uint8Array(d.length);let seed=0xE2B9DA;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let k=0;k<w*w;k++){const p=(rnd()+rnd()+rnd()-1.5),v=Math.round(clamp(128+p*21,0,255)),r=Math.round(clamp(218+p*21,0,255));for(let j=0;j<3;j++){d[k*4+j]=v;rough[k*4+j]=r;}d[k*4+3]=rough[k*4+3]=255;}
 const t=(a)=>{const m=texture(a,w,w);m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(28,66);m.minFilter=T.LinearMipmapLinearFilter;m.generateMipmaps=true;m.needsUpdate=true;return m;};return {bump:t(d),rough:t(rough)};}
function takeRendererState(r){return {target:r.getRenderTarget(),face:r.getActiveCubeFace(),mip:r.getActiveMipmapLevel(),viewport:r.getViewport(new T.Vector4()),scissor:r.getScissor(new T.Vector4()),scissorTest:r.getScissorTest(),autoClear:r.autoClear,tone:r.toneMapping,exposure:r.toneMappingExposure,clear:r.getClearColor(new T.Color()),alpha:r.getClearAlpha(),xr:r.xr.enabled,shadowAuto:r.shadowMap?.autoUpdate,shadowNeeds:r.shadowMap?.needsUpdate};}
function restoreRenderer(r,s){r.setRenderTarget(s.target,s.face,s.mip);r.setViewport(s.viewport);r.setScissor(s.scissor);r.setScissorTest(s.scissorTest);r.autoClear=s.autoClear;r.toneMapping=s.tone;r.toneMappingExposure=s.exposure;r.setClearColor(s.clear,s.alpha);r.xr.enabled=s.xr;if(r.shadowMap){r.shadowMap.autoUpdate=s.shadowAuto;r.shadowMap.needsUpdate=s.shadowNeeds;}}
function groupVisible(v,name){const g=v.getObjectByName(name);return !!g?.visible;}
function rootLocalMatrix(v,o){return new T.Matrix4().copy(v.matrixWorld).invert().multiply(o.matrixWorld);}
export async function prepareFerryCabinLookdev(base,{museum=false,enabled=false}={}){
 const v=base?.vessel;if(v?.name!=='Shanghai Ferry 11 contemporary candidate F04'||!v.userData.f06||!v.userData.fc1?.audit().enabled||!v.userData.fro1?.audit().enabled||!groupVisible(v,'FR1 source-conditioned white ferry perimeter rail')||v.userData.fcv1||groupVisible(v,'FM1 source-supported lower central ferry museum')!==!!museum)throw Error('FCV1 requires selected FC1, FRo1, FR1 and exact requested museum state');
 v.updateMatrixWorld(true);const targets=[];
 for(const [key,name] of Object.entries({white:'F04 white',roof:'F04 roof',trim:'F04 trim',steel:'F04 steel',light:'F04 light',cabin:'F04 cabin',seat:'F04 seat',seatEdge:'F04 seatEdge',lower:'F04 lower native floor'})){const o=v.getObjectByName(name);if(!o||pin(o)!==PINS[key])throw Error('FCV1 source stream mismatch '+key);targets.push({o,key});}
 for(let i=0;i<16;i++){const o=v.getObjectByName('F04 stair tread '+i);if(!o||pin(o)!==PINS.stair)throw Error('FCV1 native stair mismatch');targets.push({o,key:'stair'});}
 const hist=v.children.filter(o=>o.isMesh&&pin(o)===PINS.history);if(hist.length!==1)throw Error('FCV1 history source mismatch');targets.push({o:hist[0],key:'history'});
 const detail=v.getObjectByName('F06 passenger appearance (no navigation mesh changes)');if(!detail)throw Error('FCV1 F06 source detail missing');const detailMeshes=detail.children.filter(o=>o.isMesh);if(detailMeshes.length!==DETAIL_PINS.size||new Set(detailMeshes.map(pin)).size!==DETAIL_PINS.size||detailMeshes.some(o=>!DETAIL_PINS.has(pin(o))))throw Error('FCV1 detail source mismatch');for(const o of detailMeshes)targets.push({o,key:'detail'});
 if(museum){let group=v.getObjectByName('FM1 source-supported lower central ferry museum');const mm=[];group.traverse(o=>{if(o.isMesh&&!o.material.transparent)mm.push(o);});if(mm.length!==MUSEUM_PINS.size||new Set(mm.map(pin)).size!==MUSEUM_PINS.size||mm.some(o=>!MUSEUM_PINS.has(pin(o))))throw Error('FCV1 museum source mismatch');for(const o of mm)targets.push({o,key:'museum'});}
 // Glass: actual side window shape mesh, source closed skylight panes, native
 // two closed gate windows. No unrelated display/exhibit transparent surfaces.
 const side=v.getObjectByName('F04 glass'),roof=v.getObjectByName('F04 skyGlass');if(!side?.material.transparent||!roof?.material.transparent||pin(side)!=='515c8189'||pin(roof)!=='baceba29'||roof.geometry.attributes.position.count!==744)throw Error('FCV1 glass source mismatch');
 const glass=[{o:side,closed:false},{o:roof,closed:true}];base.gates.traverse(o=>{if(o.isMesh&&o.material.transparent){if(pin(o)!=='4fd9a13d')throw Error('FCV1 gate glazing source mismatch');glass.push({o,closed:true});}});if(glass.length!==4)throw Error('FCV1 exact native gate glass missing');
 for(const {o} of targets)if(!o.material.isMeshPhysicalMaterial||o.material.transparent||o.material.envMap!==null||o.material.onBeforeCompile!==T.Material.prototype.onBeforeCompile)throw Error('FCV1 unsupported source material '+o.name);
 const decoded=await decodeFerryCabinField(museum),field=texture(decoded.bytes,NX,HEIGHT),micro=microTextures();
 const shared={fcvField:{value:field},fcvSky:{value:new T.Vector3()},fcvRiver:{value:new T.Vector3()},fcvBounce:{value:new T.Vector3()},fcvPractical:{value:new T.Vector3()},fcvVesselInverse:{value:new T.Matrix4()},fcvMode:{value:0},fcvProbeDeck:{value:0},fcvProbeReady:{value:0},fcvCube:{value:null},fcvFloorRough:{value:micro.rough}};
 const mods=targets.map(({o,key})=>{const src=o.material,m=src.clone(),matrix=rootLocalMatrix(v,o);const floor=key==='lower'||key==='cabin';m.onBeforeCompile=sh=>patchFerryCabinShader(sh,shared,matrix,floor);m.customProgramCacheKey=()=> 'FCV1-native-directional-cabin-pbr-v1-'+(floor?'floor':'opaque');m.envMap=null;m.envMapIntensity=key==='lower'||key==='cabin'?.92:key==='steel'?.72:key==='seat'||key==='seatEdge'?.48:.40;
 // Floor roughness and existing bump amplitude are changed inside the
 // shader mask only; native lower outdoor deck material remains exact.
 // Keep exact source pigments, existing fine material texture and upholstery.
 return {o,key,src,m,geometry:o.geometry};});
 const panes=glass.map(({o,closed})=>({o,src:o.material,m:glassMaterial(rootLocalMatrix(v,o),shared,closed),geometry:o.geometry,key:'glass'}));
 let active=false,disposed=false,mode='day',cache=null,captureBusy=false,error=null,captures=0;
 function putMode(){const q=INCIDENT[mode];for(const k of ['sky','river','bounce','practical'])shared['fcv'+k[0].toUpperCase()+k.slice(1)].value.set(...q[k]);shared.fcvMode.value=MODES.indexOf(mode);}
 function removeReflection(){shared.fcvProbeReady.value=0;shared.fcvCube.value=null;for(const m of mods){if(m.m.envMap){m.m.envMap=null;m.m.needsUpdate=true;}}}
 function dropCache(){removeReflection();cache?.cube.dispose();cache?.pmrem.dispose();cache=null;}
 function swap(on){for(const r of [...mods,...panes])if(r.o.material!==(active?r.m:r.src))throw Error('FCV1 another material review altered source');for(const r of [...mods,...panes])r.o.material=on?r.m:r.src;active=on;}
 function inputsValid(){return v.userData.fc1?.audit().enabled&&v.userData.fro1?.audit().enabled&&groupVisible(v,'FR1 source-conditioned white ferry perimeter rail')&&groupVisible(v,'FM1 source-supported lower central ferry museum')===!!museum&&[...mods,...panes].every(r=>r.geometry===r.o.geometry);}
 function update(){if(disposed)return false;v.updateMatrixWorld(true);shared.fcvVesselInverse.value.copy(v.matrixWorld).invert();if(active&&!inputsValid()){swap(false);dropCache();error='FCV1 source variant changed; return to exact selected source before reprepare';return false;}
 if(cache){const p=new T.Vector3().setFromMatrixPosition(v.matrixWorld),q=new T.Quaternion().setFromRotationMatrix(v.matrixWorld);if(p.distanceTo(cache.position)>4||q.angleTo(cache.orientation)>.035||cache.mode!==mode){dropCache();}}
 return active;}
 function setMode(name){if(!MODES.includes(name))throw Error('FCV1 unknown mood');if(name!==mode){mode=name;dropCache();putMode();}return update();}
 function setEnabled(on){if(disposed)throw Error('FCV1 disposed');on=!!on;if(on&&!inputsValid())throw Error('FCV1 source variant not selected');if(active!==on)swap(on);if(!on)dropCache();update();return active;}
 function capture({renderer,scene,deck='upper',hidden=[],size=64,far=1400}={}){
  if(disposed||!active||captureBusy||!inputsValid()||!renderer?.isWebGLRenderer||!scene?.isScene||!['upper','lower'].includes(deck)||![64,128].includes(size)||!Number.isFinite(far)||far<150||far>1800)throw Error('FCV1 capture requires active exact cabin and bounded idle actual renderer');
  if(renderer.getRenderTarget()!==null||renderer.getContext().isContextLost()||!renderer.extensions.has('EXT_color_buffer_float'))throw Error('FCV1 actual HDR capture unavailable');
  const hiddenSet=new Set(hidden.filter(Boolean)),ancestors=new Set();for(let x=v;x;x=x.parent)ancestors.add(x);for(const o of hiddenSet)if(!o.isObject3D||ancestors.has(o)||o.isScene)throw Error('FCV1 invalid hidden object');
  const covered=o=>{for(let x=o;x;x=x.parent)if(hiddenSet.has(x))return true;return false;};scene.traverseVisible(o=>{if((o.isWater||o.isReflector||o.isRefractor)&&!covered(o))throw Error('FCV1 recursive reflector must be explicitly hidden');});
  const state=takeRendererState(renderer),visibility=new Map([...hiddenSet,...panes.map(r=>r.o)].map(o=>[o,o.visible]));captureBusy=true;let cube=null,pmrem=null,generator=null;dropCache();
  try{for(const o of visibility.keys())o.visible=false;renderer.xr.enabled=false;renderer.autoClear=true;renderer.toneMapping=T.NoToneMapping;renderer.toneMappingExposure=1;renderer.setScissorTest(false);if(renderer.shadowMap)renderer.shadowMap.autoUpdate=false;
   cube=new T.WebGLCubeRenderTarget(size,{type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,depthBuffer:true});
   const camera=new T.CubeCamera(.08,far,cube);camera.position.copy(v.localToWorld(new T.Vector3(0,deck==='upper'?1.35:-1.35,0)));camera.update(renderer,scene);
   generator=new T.PMREMGenerator(renderer);pmrem=generator.fromCubemap(cube.texture);if(!pmrem?.texture?.isTexture)throw Error('FCV1 actual captured PMREM missing');
   cache={cube,pmrem,deck,mode,position:new T.Vector3().setFromMatrixPosition(v.matrixWorld),orientation:new T.Quaternion().setFromRotationMatrix(v.matrixWorld),anchor:camera.position.clone()};cube=null;pmrem=null;shared.fcvCube.value=cache.cube.texture;shared.fcvProbeDeck.value=deck==='upper'?1:0;shared.fcvProbeReady.value=1;for(const r of mods){r.m.envMap=cache.pmrem.texture;r.m.needsUpdate=true;}captures++;error=null;return {success:true,mode,deck,size,far,anchor:cache.anchor.toArray(),actualScene:true};
  }catch(e){cube?.dispose();pmrem?.dispose();dropCache();error=String(e);return {success:false,error};}finally{generator?.dispose();for(const [o,w] of visibility)o.visible=w;restoreRenderer(renderer,state);captureBusy=false;}
 }
 function audit(){return {enabled:active,mode,museum,fieldSHA256:decoded.sha256,sourceGeometrySHA256:decoded.sourceGeometrySHA256,sourceOpaqueTriangles:decoded.triangles,fieldBytes:decoded.bytes.length,directionalSamples:6,sourceMaterialObjects:mods.length,glassObjects:panes.length,geometryChanged:false,drawsAdded:0,routeChanged:false,defaultChanged:false,reflectionReady:!!cache,reflectionDeck:cache?.deck??null,reflectionMode:cache?.mode??null,captures,liveReflectionPass:false,reflectionInvalidationM:4,reflectionInvalidationRadians:.035,error,limitations:'Native visibility field approximates diffuse and directional leakage, not calibrated HDR/photometry. Actual-scene cube optional and bounded to selected current deck/mood/pose; direct transparent view is real root scene; no fake blue plane or photo pixels. Actual visual gate pending.'};}
 putMode();v.userData.fcv1={version:'FCV1'};update();if(enabled)setEnabled(true);
 return {setEnabled,setMode,update,capture,audit,dispose(){if(disposed)return;if(active)swap(false);dropCache();for(const r of [...mods,...panes])r.m.dispose();field.dispose();micro.bump.dispose();micro.rough.dispose();delete v.userData.fcv1;disposed=true;}};
}
