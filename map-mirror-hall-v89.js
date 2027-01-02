// MAP one-way mirror hall experiment: source-native geometry + cached static scene radiance/depth.
// A review capture uses three fixed probe cameras ONCE per lighting state. Runtime material never renders a scene.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {toWorld} from './bund-frame.js';
export const MAP_PROBE_VERSION='MAP-M1-v89';
export const MAP_SOURCE_V89_SHA='657f2a806c565273b423b5d70281dd5be86f7120e05bb86a18c5910b8dca95fd';
const GROUP='Source-bounded Convention Centre and MAP V3',P=(e,s,y=0)=>new T.Vector3(...toWorld(e,s,y));
const A=P(513.87,-87.79),B=P(514.13,-33.26),U=B.clone().sub(A).normalize(),N=new T.Vector3(U.z,0,-U.x).normalize();if(N.x<0)N.negate();
const C=A.clone().lerp(B,.5),L=A.distanceTo(B),FRONT=C.clone().addScaledVector(N,-.285),UP=new T.Vector3(0,1,0);
const specs=[{name:'MAP lower long mirror gallery',level:'lower',y:8.9,h:6,key:'waterfront-glass-v3-true-true-false',hash:'2a4031b1cd5b47435bdf0f1e597bc4b5787dcf4e1942957ecce18988120ec692',frame:'0f163b92a7d0c7cdc3d477f18bc58587f90e8a786ece88650e09f6365ad42fe9'},{name:'MAP upper long mirror gallery',level:'upper',y:19.1,h:11,key:'waterfront-glass-v3-true-false-false',hash:'48d13ba781139eb5245bccf67e977ae1f6a5c2ff1800e0638f16dbd954561d53',frame:'5f29042edd7ab93c3a72120ff39884ed4792076c78e086a92538b76debaab350'}];
const identity=new T.Matrix4(),modeIndex={day:0,dusk:1,night:2},RGBM_RANGE=16,WIDTH=512,HEIGHT=256,NPROBE=3;
const hex=buf=>Array.from(new Uint8Array(buf)).map(v=>v.toString(16).padStart(2,'0')).join('');
export async function shaBytes(bytes){return hex(await crypto.subtle.digest('SHA-256',bytes));}
async function geometryHash(g,hash){const arrays=Object.keys(g.attributes).sort().map(k=>g.attributes[k].array);if(g.index)arrays.push(g.index.array);const n=arrays.reduce((s,a)=>s+a.byteLength,0),b=new Uint8Array(n);let q=0;for(const a of arrays){const v=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);b.set(v,q);q+=v.length;}return hash(b);}
export function mapPlan(){return {center:C.toArray(),front:FRONT.toArray(),u:U.toArray(),n:N.toArray(),mappedEdgeLength:L,clearW:53,frameBays:18,paneWidth:53/18,frameWidth:.065,frameDepth:.10,levels:specs.map(({level,y,h})=>({level,y,h,low:y-h/2,high:y+h/2})),source:'Owner 53x5.2m clear halls, 6/11m high; TJAD max 3m glass width and 12m height. 18 even bays inferred from 3m upper bound, not surveyed frame count.'};}
export function createMapProbeCameras(width=WIDTH,height=HEIGHT){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<64||height<64||width>2048||height>2048)throw Error('Invalid MAP probe size');
 const result=[];for(let i=0;i<NPROBE;i++){const c=new T.PerspectiveCamera(68,width/height,.3,1800),origin=FRONT.clone().addScaledVector(U,((i+.5)/NPROBE-.5)*53).addScaledVector(N,.15);origin.y=15.25;c.position.copy(origin);const p=12*Math.PI/180;c.lookAt(origin.clone().addScaledVector(N,Math.cos(p)).addScaledVector(UP,Math.sin(p)));c.updateMatrixWorld(true);result.push(c);}
 return result;
}
const VP=c=>c.projectionMatrix.clone().multiply(c.matrixWorldInverse);
function frameGeom(s){const gs=[];for(let j=0;j<=18;j++){const pos=C.clone().addScaledVector(U,-26.5+53*j/18).addScaledVector(N,-.10);pos.y=s.y;const R=new T.Matrix4().makeBasis(U,UP,N);R.setPosition(pos);gs.push(new T.BoxGeometry(.065,s.h,.10).applyMatrix4(R));}const g=mergeGeometries(gs,false);gs.forEach(o=>o.dispose());g.computeBoundingSphere();return g;}
export async function mapNativePlan(scene,{hash=shaBytes}={}){
 scene.updateMatrixWorld(true);const group=scene.getObjectByName(GROUP);if(!group?.isGroup||!group.matrixWorld.equals(identity))throw Error('Exact V3 MAP world frame unavailable');
 const rows=[];for(const s of specs){const panes=group.children.filter(o=>o.isMesh&&o.material?.name===s.name),frames=group.children.filter(o=>o.isMesh&&o.material?.name==='MAP anodized pale gallery frame');if(panes.length!==1||frames.length!==2)throw Error('MAP exact gallery material ownership mismatch');const pane=panes[0];if(pane.geometry.index?.count!==36||!pane.visible||!pane.matrixWorld.equals(identity)||pane.material.customProgramCacheKey()!==s.key||await geometryHash(pane.geometry,hash)!==s.hash)throw Error('MAP source pane fingerprint mismatch '+s.level);
 let frame=null;for(const f of frames)if(await geometryHash(f.geometry,hash)===s.frame)frame=f;if(!frame||frame.geometry.index?.count!==576||!frame.visible||!frame.matrixWorld.equals(identity))throw Error('MAP source frame fingerprint mismatch '+s.level);
 let consumers=0;scene.traverse(o=>{if(o.isMesh&&o.material===pane.material)consumers++;});if(consumers!==1)throw Error('MAP pane material shared outside target');
 // Actual pane front-face source projection: source positions are fixed, not a camera-facing plane.
 const p=pane.geometry.attributes.position,n=pane.geometry.attributes.normal,front=[];for(let i=0;i<p.count;i++){const v=new T.Vector3().fromBufferAttribute(p,i),nn=new T.Vector3().fromBufferAttribute(n,i);if(nn.dot(N)>.999){const d=v.clone().sub(FRONT);front.push([d.dot(U),v.y,d.dot(N)]);}}
 if(front.length!==4||Math.max(...front.map(x=>Math.abs(x[2])))>.001||Math.abs(Math.max(...front.map(x=>x[0]))-26.5)>.001||Math.abs(Math.min(...front.map(x=>x[0]))+26.5)>.001)throw Error('MAP pane front plane changed');rows.push({s,pane,frame,front});}
 return {group,rows,plan:mapPlan()};
}
function texture(data,width,height){const t=new T.DataTexture(data,width*NPROBE,height,T.RGBAFormat,T.UnsignedByteType);t.flipY=false;t.colorSpace=T.NoColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=T.NearestFilter;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.needsUpdate=true;return t;}
function matrixNear(a,b,eps=1e-8){return a.length===b.length&&a.every((x,i)=>Number.isFinite(x)&&Math.abs(x-b[i])<eps);}
export async function validateMapAtlas(meta,color,depth,{hash=shaBytes}={}){
 if(meta?.version!==MAP_PROBE_VERSION||meta.sourceV89SHA!==MAP_SOURCE_V89_SHA||!(meta.mode in modeIndex)||meta.width!==WIDTH||meta.height!==HEIGHT||meta.probes?.length!==NPROBE||meta.rgbmRange!==RGBM_RANGE||meta.orientation!=='bottom-left')throw Error('Invalid MAP probe metadata');
 const n=WIDTH*HEIGHT*NPROBE*4;if(!(color instanceof Uint8Array)||!(depth instanceof Uint8Array)||color.length!==n||depth.length!==n||await hash(color)!==meta.colorSHA256||await hash(depth)!==meta.depthSHA256)throw Error('MAP probe asset hash or size mismatch');
 const cameras=createMapProbeCameras();for(let i=0;i<NPROBE;i++){const c=cameras[i],m=meta.probes[i];if(!matrixNear(m.vp,VP(c).toArray())||!matrixNear(m.invVP,VP(c).invert().toArray())||!matrixNear(m.position,c.position.toArray()))throw Error('MAP probe source camera changed');}
 return {meta,color,depth,colorTexture:texture(color,WIDTH,HEIGHT),depthTexture:texture(depth,WIDTH,HEIGHT),dispose(){this.colorTexture.dispose();this.depthTexture.dispose();}};
}
// CPU native counterpart of the GLSL reprojection gate. Coordinates are exact
// source camera transforms; sky only samples direction, not a fake plane.
export function reprojectMapHit({surface,direction,camera,sampleDepth,maxResidual=3.0}){
 const p=surface.clone(),d=direction.clone().normalize(),m=VP(camera),inv=m.clone().invert(),o=camera.position;
 if(d.dot(N)<.20||p.y<5.89||d.y<-.01)return {valid:false,reason:'outside reflected source hemisphere'};
 const project=q=>{const h=new T.Vector4(...q.toArray(),1).applyMatrix4(m);return h.w>0?new T.Vector2(h.x/h.w*.5+.5,h.y/h.w*.5+.5):null;};const inside=u=>u&&u.x>.003&&u.x<.997&&u.y>.003&&u.y<.997;
 let t=Math.max(50,(30-p.x)/d.x),uv=null,residual=Infinity;for(let i=0;i<3;i++){uv=project(p.clone().addScaledVector(d,t));if(!inside(uv))return {valid:false,reason:'outside capture FOV'};const z=sampleDepth(uv);
  if(z==null){const sky=project(o.clone().addScaledVector(d,900));if(!inside(sky)||sampleDepth(sky)!=null)return {valid:false,reason:'sky edge disocclusion'};return {valid:true,sky:true,uv:sky.toArray(),residual:0};}
  if(!Number.isFinite(z)||z<0||z>=1)return {valid:false,reason:'invalid depth'};const hit=new T.Vector4(uv.x*2-1,uv.y*2-1,z*2-1,1).applyMatrix4(inv);if(Math.abs(hit.w)<1e-8)return {valid:false,reason:'invalid homogeneous hit'};const a=new T.Vector3(hit.x/hit.w,hit.y/hit.w,hit.z/hit.w).sub(p);t=a.dot(d);residual=a.clone().addScaledVector(d,-t).length();if(t<25||t>1600)return {valid:false,reason:'outside source depth'};
 }
 return {valid:residual<maxResidual,sky:false,uv:uv?.toArray(),residual,t};
}
const SHADER=String.raw`
uniform sampler2D mapM1Color,mapM1Depth;uniform mat4 mapM1VP[3],mapM1InvVP[3];uniform vec3 mapM1Eye[3],mapM1Center,mapM1Normal,mapM1U;uniform float mapM1Valid,mapM1Mood;
vec2 mapM1UV(vec2 uv,int k){return vec2((float(k)+clamp(uv.x,.001,.999))/3.,clamp(uv.y,.001,.999));}
float mapM1D(vec2 uv,int k){vec4 c=texture2D(mapM1Depth,mapM1UV(uv,k));if(c.a<.5)return 1.;vec3 n=floor(c.rgb*255.+.5);return dot(n,vec3(65536.,256.,1.))/16777215.;}
vec3 mapM1CTexel(vec2 uv,int k){vec4 c=texture2D(mapM1Color,mapM1UV(uv,k));return c.rgb*c.a*16.;}
vec3 mapM1C(vec2 uv,int k){vec2 size=vec2(512.,256.),p=uv*size-.5,i=floor(p),f=fract(p);vec2 a=(i+.5)/size,b=(i+1.5)/size;return mix(mix(mapM1CTexel(vec2(a.x,a.y),k),mapM1CTexel(vec2(b.x,a.y),k),f.x),mix(mapM1CTexel(vec2(a.x,b.y),k),mapM1CTexel(vec2(b.x,b.y),k),f.x),f.y);}
bool mapM1Project(vec3 p,int k,out vec2 uv){vec4 x=mapM1VP[k]*vec4(p,1.);if(x.w<=.00001)return false;uv=x.xy/x.w*.5+.5;return all(greaterThan(uv,vec2(.003)))&&all(lessThan(uv,vec2(.997)));}
vec4 mapM1Probe(vec3 p,vec3 d,int k){float t=max(50.,(30.-p.x)/d.x);vec2 uv=vec2(0.);float err=1e6;
 for(int j=0;j<3;j++){if(!mapM1Project(p+t*d,k,uv))return vec4(0.);float z=mapM1D(uv,k);if(z>=1.-1./16777215.){vec2 sky;if(!mapM1Project(mapM1Eye[k]+900.*d,k,sky)||mapM1D(sky,k)<1.-1./16777215.)return vec4(0.);float edge=min(min(sky.x,1.-sky.x),min(sky.y,1.-sky.y));return vec4(mapM1C(sky,k),smoothstep(.004,.045,edge));}vec4 hit=mapM1InvVP[k]*vec4(uv*2.-1.,z*2.-1.,1.);if(abs(hit.w)<.000001)return vec4(0.);vec3 h=hit.xyz/hit.w-p;t=dot(h,d);err=length(h-t*d);if(t<25.||t>1600.)return vec4(0.);}
 float edge=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));return vec4(mapM1C(uv,k),(1.-smoothstep(1.0,3.0,err))*smoothstep(.004,.045,edge));}
vec4 mapM1Reflection(vec3 p,vec3 n,vec3 v){if(mapM1Valid<.5||mapM1Mood>1.5||dot(n,mapM1Normal)<.98||dot(v,mapM1Normal)<.20||cameraPosition.y>5.85||p.y<5.89)return vec4(0.);vec3 d=reflect(-v,mapM1Normal);if(dot(d,mapM1Normal)<.20||d.y<-.01||d.x<.19)return vec4(0.);
 float q=clamp((dot(p-mapM1Center,mapM1U)/53.+.5)*3.-.5,0.,2.);int k=int(floor(q));int kk=min(2,k+1);float w=smoothstep(.15,.85,fract(q));vec4 a=mapM1Probe(p,d,k),b=mapM1Probe(p,d,kk);float x=a.a*(1.-w),y=b.a*w;if(x+y<.001)return vec4(0.);return vec4((a.rgb*x+b.rgb*y)/(x+y),clamp(x+y,0.,1.));}
`;
function once(src,needle,patch){if(src.split(needle).length!==2)throw Error('MAP exact source shader section changed: '+needle.slice(0,60));return src.replace(needle,patch);}
export async function prepareMapMirrorV89(scene,{hash=shaBytes}={}){
 const native=await mapNativePlan(scene,{hash}),cam=createMapProbeCameras(),blank=texture(new Uint8Array(WIDTH*HEIGHT*NPROBE*4),WIDTH,HEIGHT),assets=new Map();let enabled=false,mode='dusk',disposed=false;
 const uniform={mapM1Color:{value:blank},mapM1Depth:{value:blank},mapM1VP:{value:cam.map(VP)},mapM1InvVP:{value:cam.map(c=>VP(c).invert())},mapM1Eye:{value:cam.map(c=>c.position.clone())},mapM1Center:{value:C.clone()},mapM1Normal:{value:N.clone()},mapM1U:{value:U.clone()},mapM1Valid:{value:0},mapM1Mood:{value:1}};
 const rows=native.rows.map(r=>({...r,sourceFrame:r.frame.geometry,frameView:frameGeom(r.s),material:r.pane.material,hook:r.pane.material.onBeforeCompile,key:r.pane.material.customProgramCacheKey}));
 function update(){const a=assets.get(mode);uniform.mapM1Valid.value=enabled&&!!a?1:0;uniform.mapM1Mood.value=modeIndex[mode];uniform.mapM1Color.value=a?.colorTexture??blank;uniform.mapM1Depth.value=a?.depthTexture??blank;}
 function setMode(next){if(!(next in modeIndex))throw Error('MAP mode');mode=next;update();return audit();}
 function setEnabled(on){if(disposed)throw Error('Disposed MAP mirror review');on=!!on;if(on===enabled)return audit();
  for(const r of rows){const m=r.material;if(r.pane.material!==m||r.pane.geometry.index?.count!==36||r.frame.geometry!==(enabled?r.frameView:r.sourceFrame))throw Error('MAP review source ownership changed');if(on){
   m.onBeforeCompile=function(sh,renderer){r.hook.call(this,sh,renderer);for(const [k,v] of Object.entries(uniform))sh.uniforms[k]=v;
    sh.fragmentShader=once(sh.fragmentShader,'varying vec3 wp,wn;varying vec2 guv;uniform float wfq;', 'varying vec3 wp,wn;varying vec2 guv;uniform float wfq;\n'+SHADER);
    const old='totalEmissiveRadiance=glassCol*.68+lit*wfq*'+(r.s.level==='lower'?'1.25':'1.70')+';';
    // Passive reflective glass is source-observed at day/early blue hour; night LED program retains the existing original neutral cyan appearance.
    const replacement=old+`\n vec4 mr=mapM1Reflection(wp,n,v);float early=1.-step(1.5,mapM1Mood);float rho=.54+.46*pow(1.-clamp(dot(n,v),0.,1.),5.);vec3 screenOff=glassCol*.68+lit*wfq*.035;totalEmissiveRadiance=mix(totalEmissiveRadiance,screenOff,early);vec3 passive=mr.rgb*rho+glassCol*.10+lit*wfq*.035;float valid=mr.a*early;totalEmissiveRadiance=mix(totalEmissiveRadiance,passive,valid);diffuseColor.rgb*=1.-valid*.94;`;
    sh.fragmentShader=once(sh.fragmentShader,old,replacement);
   };m.customProgramCacheKey=()=>r.s.key+':map-mirror-hall-M1';r.frame.geometry=r.frameView;
  }else{m.onBeforeCompile=r.hook;m.customProgramCacheKey=r.key;r.frame.geometry=r.sourceFrame;}m.needsUpdate=true;}
  enabled=on;update();return audit();}
 async function setAtlas(meta,color,depth){const a=await validateMapAtlas(meta,color,depth,{hash});assets.get(meta.mode)?.dispose();assets.set(meta.mode,a);update();return audit();}
 async function loadAtlas(url,manifestSHA){const base=new URL(url,location.href);if(base.origin!==location.origin||!/^([a-f0-9]{64})$/.test(manifestSHA??''))throw Error('Local private MAP manifest SHA required');const response=await fetch(base,{cache:'no-store',redirect:'error'});if(!response.ok)throw Error('MAP probe manifest unavailable');const bytes=await response.arrayBuffer();if(await hash(bytes)!==manifestSHA)throw Error('MAP probe manifest SHA mismatch');const meta=JSON.parse(new TextDecoder().decode(bytes));const names=[meta.colorFile,meta.depthFile];if(!names.every(x=>typeof x==='string'&&/^[a-zA-Z0-9._-]+$/.test(x)))throw Error('Unsafe MAP asset filename');const b=await Promise.all(names.map(async x=>{const r=await fetch(new URL(x,base),{cache:'no-store',redirect:'error'});if(!r.ok)throw Error('MAP probe asset unavailable');return new Uint8Array(await r.arrayBuffer());}));return setAtlas(meta,...b);}
 function audit(){return {enabled,mode,probeModes:[...assets.keys()],reflectionAtlasAvailable:!!assets.get(mode),runtimeRenderPasses:0,sourceDuskProgram:'2024 early blue hour source dark inactive mirror halls; screen-off fallback even if probe absent; 2026 later nighttime source bright screens retained',sourcePaneGeometryUnchanged:true,sourcePlan:native.plan,frames:rows.map(r=>({level:r.s.level,originalTriangles:r.sourceFrame.index.count/3,newTriangles:r.frameView.index.count/3,sourceIdentity:r.frame.geometry===r.sourceFrame})),materialRestore:!enabled&&rows.every(r=>r.material.onBeforeCompile===r.hook&&r.material.customProgramCacheKey===r.key&&r.frame.geometry===r.sourceFrame),limits:'Mode-specific static source-native west-bank radiance/depth; analytic reflection direction and bounded depth reprojection; misses use native material. No dynamic exhibition artwork or arbitrary photographic overlay. Night authored neutral native LED retained; exact pane coating unknown.'};}
 return {setEnabled,setMode,setAtlas,loadAtlas,audit,dispose(){if(!disposed){setEnabled(false);blank.dispose();for(const a of assets.values())a.dispose();for(const r of rows)r.frameView.dispose();disposed=true;}}};
}
