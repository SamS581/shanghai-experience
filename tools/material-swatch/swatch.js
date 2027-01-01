import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createMiraeDiagnosticGlass,createMiraeDiagnosticMetal} from '../../pudong-mirae-v9.js';
import {sourceRGBToRadiance,radianceToSourceRGB,attachMiraeHybridAppearance} from '../../pudong-mirae-hybrid-v92.js';
import {clearReferenceAnchor,miraeReferencePaths,referenceFogFraction,attachMiraeV93Appearance} from '../../pudong-mirae-hybrid-v93.js';
import ring from '../../reference/pudong-mirae-native-ring-v9.json' with {type:'json'};
import {toWorld} from '../../bund-frame.js';
const W=96,H=96,R=1.1,density=.00024,fogHex=0x9eb7c9,dayRGB=[80,94,101],withheldRGB=[72,86,100];
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(W,H);r.setPixelRatio(1);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=R;document.querySelector('#renderer').append(r.domElement);
const gl=r.getContext(),fogColor=new T.Color(fogHex),fogLinear=fogColor.toArray();
const rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,depthBuffer:true});
const scene=new T.Scene(),camera=new T.PerspectiveCamera(20,1,.08,18000);
const composer=new EffectComposer(r);composer.setSize(W,H);const rp=new RenderPass(scene,camera),bloom=new UnrealBloomPass(new T.Vector2(W,H),.04,.68,.52),output=new OutputPass();composer.addPass(rp);composer.addPass(bloom);composer.addPass(output);
const pmrem=new T.PMREMGenerator(r);const room=new RoomEnvironment();const env=pmrem.fromScene(room,.04);room.dispose();
const pos=ring.ring.map(q=>new T.Vector3(...toWorld(...q.native,90)));const dayRef=new T.Vector3(...miraeReferencePaths.day.position);
let edgeIndex=-1,best=-Infinity,center,normal;
for(let k=0;k<pos.length;k++){if(!([0,1,2,3,4,5,6,30,31,32,33,34,35,36,37,38,39,40].includes(k)))continue;const a=pos[k],b=pos[(k+1)%pos.length],m=a.clone().add(b).multiplyScalar(.5),d=b.clone().sub(a).normalize(),n=new T.Vector3(-d.z,0,d.x);const score=n.dot(dayRef.clone().sub(m).normalize());if(score>best){best=score;edgeIndex=k;center=m;normal=n;}}
const referenceView=dayRef.clone().sub(center).normalize(),zUp=new T.Vector3(0,1,0);
const phase={value:0},appearance={bright:sourceRGBToRadiance([246,137,170]),dark:sourceRGBToRadiance([128,24,58]),duty:.192};
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),mix=(a,b,f)=>a.map((v,i)=>v*(1-f)+b[i]*f);
const linearRGB=(rgb)=>new T.Color().setRGB(...rgb);
const displayFog=fogColor.getRGB(new T.Color(),T.SRGBColorSpace).toArray().map(x=>255*x);
const radianceSource=sourceRGBToRadiance(dayRGB,R),radianceWithheld=sourceRGBToRadiance(withheldRGB,R);
function basic(v){return new T.MeshBasicMaterial({color:linearRGB(v),side:T.DoubleSide});}
function emissive(v){return new T.MeshStandardMaterial({color:0x000000,emissive:linearRGB(v),emissiveIntensity:1,roughness:.5,metalness:0,side:T.DoubleSide});}
function physical(roughness,metalness){return new T.MeshStandardMaterial({color:linearRGB([.18,.18,.18]),roughness,metalness,side:T.DoubleSide});}
function attachSource(m,version,role,day){if(version===92)attachMiraeHybridAppearance(m,phase,role,appearance);else attachMiraeV93Appearance(m,phase,role,appearance);return m;}
const cases=[
 {id:'neutral18_basic_50_clear',kind:'basic',rgb:[.18,.18,.18],dist:50,fog:false},
 {id:'neutral18_basic_985_fog',kind:'basic',rgb:[.18,.18,.18],dist:985,fog:true},
 {id:'native_source_anchor_basic_50_clear',kind:'basic',rgb:radianceSource,dist:50,fog:false,target:dayRGB},
 {id:'native_source_anchor_emissive_985_fog',kind:'emissive',rgb:radianceSource,dist:985,fog:true,target:dayRGB},
 {id:'withheld_target_anchor_basic_985_clear',kind:'basic',rgb:radianceWithheld,dist:985,fog:false,target:withheldRGB},
 {id:'native_source_anchor_emissive_985_clear',kind:'emissive',rgb:radianceSource,dist:985,fog:false,target:dayRGB},
 {id:'dehazed_native_anchor_emissive_985_fog',kind:'emissive',rgb:clearReferenceAnchor(dayRGB,center.toArray(),'day'),dist:985,fog:true,target:dayRGB},
 {id:'same_native_anchor_50_fog',kind:'emissive',rgb:radianceSource,dist:50,fog:true,target:dayRGB},
 {id:'bright_neon_emissive_50_clear',kind:'emissive',rgb:[4,.04,.45],dist:50,fog:false},
 {id:'bright_cyan_emissive_985_fog',kind:'emissive',rgb:[.04,2,4],dist:985,fog:true},
];
for(const roughness of [.18,.8])for(const metalness of [0,1])for(const angle of [0,60])cases.push({id:`standard_r${roughness}_m${metalness}_a${angle}_lights`,kind:'standard',roughness,metalness,angle,dist:50,fog:false,lit:true});
for(const roughness of [.18,.8])for(const angle of [0,60])cases.push({id:`standard_r${roughness}_m1_a${angle}_IBL_room`,kind:'standard',roughness,metalness:1,angle,dist:50,fog:false,lit:true,ibl:true});
for(const version of [91,92,93])for(const dist of [50,985])for(const fog of [false,true])cases.push({id:`mirae_v${version}_${dist}_${fog?'fog':'clear'}`,kind:'mirae-glass',version,dist,fog,lit:true,target:dayRGB,reference:true});
for(const version of [92,93])for(const angle of [0,60])cases.push({id:`mirae_v${version}_985_angle${angle}`,kind:'mirae-glass',version,dist:985,fog:true,lit:true,target:dayRGB,angle});
cases.push({id:'mirae_v93_985_bright_sky_neighbor',kind:'mirae-glass',version:93,dist:985,fog:true,lit:true,target:dayRGB,reference:true,background:[1.5,1.8,2],small:true});
cases.push({id:'native_source_anchor_985_bright_sky_neighbor',kind:'emissive',rgb:radianceSource,dist:985,fog:true,target:dayRGB,background:[1.5,1.8,2],small:true});
function clear(){for(const c of [...scene.children])scene.remove(c);scene.fog=null;scene.background=new T.Color(0);scene.environment=null;scene.environmentIntensity=1;}
function setup(c){clear();const src=dayRGB;let m;
 if(c.kind==='basic')m=basic(c.rgb);
 else if(c.kind==='emissive')m=emissive(c.rgb);
 else if(c.kind==='standard')m=physical(c.roughness,c.metalness);
 else if(c.kind==='mirae-glass'){m=createMiraeDiagnosticGlass(phase,true);if(c.version>=92)attachSource(m,c.version,'glass',src);}
 else throw Error('unknown kind');
 const geo=new T.PlaneGeometry(4,4);const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++){uv.setXY(i,105+4*uv.getX(i),88+4*uv.getY(i));}
 if(c.kind==='mirae-glass'&&c.version>=92){geo.setAttribute('aMiraeDay',new T.Float32BufferAttribute(Array.from({length:4},()=>radianceSource).flat(),3));geo.setAttribute('aMiraeNight',new T.Float32BufferAttribute(Array.from({length:4},()=>sourceRGBToRadiance([106,127,113])).flat(),3));geo.setAttribute('aMiraeWeight',new T.Float32BufferAttribute(Array.from({length:4},()=>[.88,.84]).flat(),2));}
 const mesh=new T.Mesh(geo,m);mesh.position.copy(center);mesh.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),normal);scene.add(mesh);
 // Real pinned preview' day directional and hemi settings, without external asset.
 if(c.lit){const sun=new T.DirectionalLight(0xffe6cf,3*.76),az=260*Math.PI/180,el=16*Math.PI/180;sun.position.set(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(700);scene.add(sun);scene.add(new T.HemisphereLight(0xc8dfff,0x64605a,3*.78));}
 if(c.ibl){scene.environment=env.texture;scene.environmentIntensity=1;}
 if(c.background)scene.background=linearRGB(c.background);
 const view=c.reference?referenceView:normal.clone().applyAxisAngle(zUp,(c.angle||0)*Math.PI/180);camera.position.copy(center).addScaledVector(view,c.dist);camera.lookAt(center);camera.fov=2*Math.atan((c.small?12:3.1)/c.dist)*180/Math.PI;camera.updateProjectionMatrix();camera.updateMatrixWorld();
 if(c.fog)scene.fog=new T.FogExp2(fogHex,density);
 const mid=center.clone().applyMatrix4(camera.matrixWorldInverse),depth=-mid.z;
 return {mesh,m,geo,depth,viewCos:normal.dot(view)};
}
const buf=new Uint16Array(4),screenBuf=new Uint8Array(4);
function raw(){r.setRenderTarget(rt);r.clear();r.render(scene,camera);r.readRenderTargetPixels(rt,W/2,H/2,1,1,buf);r.setRenderTarget(null);return [...buf].map(q=>T.DataUtils.fromHalfFloat(q)).slice(0,3);}
function screen(){gl.readPixels(W/2,H/2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,screenBuf);return Array.from(screenBuf).slice(0,3);}
function drawDisplay(mode,bloomOn,direct=false){r.toneMapping=mode;bloom.enabled=bloomOn;r.setRenderTarget(null);if(direct){r.clear();r.render(scene,camera);}else composer.render();return screen();}
const columns=['Direct ACES','Linear OutputPass ACES','ACES + preview bloom','Linear OutputPass AgX'];
const sw=128,rowH=126,left=335,head=38,sheet=document.querySelector('#sheet');sheet.width=left+sw*columns.length;sheet.height=head+rowH*cases.length;const ctx=sheet.getContext('2d');ctx.fillStyle='#171b20';ctx.fillRect(0,0,sheet.width,sheet.height);ctx.font='12px system-ui';ctx.fillStyle='#e2e8ef';columns.forEach((v,i)=>ctx.fillText(v,left+sw*i+4,18));
const results=[];
for(let i=0;i<cases.length;i++){const c=cases[i],o=setup(c),oldFog=scene.fog;scene.fog=null;r.toneMapping=T.ACESFilmicToneMapping;const clearRaw=raw();scene.fog=oldFog;const linear=raw();const f=c.fog?1-Math.exp(-((density*o.depth)**2)):0;
 const knownLinear=mix(clearRaw,fogLinear,f),expectedComposer=radianceToSourceRGB(linear,R),expectedDirect=mix(radianceToSourceRGB(clearRaw,R),displayFog,f);
 const row=head+i*rowH;ctx.fillStyle=i%2?'#212932':'#1c222a';ctx.fillRect(0,row,sheet.width,rowH);ctx.fillStyle='#e2e8ef';ctx.fillText(c.id,8,row+16);ctx.fillStyle='#b9c9d9';ctx.fillText(`raw ${linear.map(x=>x.toFixed(4)).join(' / ')}  f=${f.toFixed(4)}`,8,row+34);
 const vals={};for(const [j,key,mode,bOn,dir] of [[0,'directACES',T.ACESFilmicToneMapping,false,true],[1,'composerACES',T.ACESFilmicToneMapping,false,false],[2,'composerBloomACES',T.ACESFilmicToneMapping,true,false],[3,'composerAgX',T.AgXToneMapping,false,false]]){if(mode===undefined)continue;vals[key]=drawDisplay(mode,bOn,dir);ctx.drawImage(r.domElement,left+sw*j+7,row+2,W,H);ctx.fillStyle='#dde5ec';ctx.fillText(vals[key].join(', '),left+sw*j+7,row+114);}
 ctx.fillStyle='#c9d3dc';ctx.fillText(`CPU OutputPass ${expectedComposer.map(x=>x.toFixed(1)).join(', ')}`,8,row+51);
 results.push({case:c.id,kind:c.kind,version:c.version??null,roughness:c.roughness??null,metalness:c.metalness??null,ibl:!!c.ibl,distanceM:o.depth,viewCos:o.viewCos,inputRadiance:c.rgb??null,sourceDisplayTarget:c.target??null,clearRaw,linearFogged:linear,expectedLinearFogged:knownLinear,expectedDirectACES:expectedDirect,expectedComposerACES:expectedComposer,fogFactor:f,outputs:vals});
 o.geo.dispose();o.m.dispose();
}
window.swatchReport={revision:T.REVISION,pinnedPackage:'0.188.0',context:{webgl2:r.capabilities.isWebGL2,renderer:gl.getParameter(gl.RENDERER),vendor:gl.getParameter(gl.VENDOR),glVersion:gl.getParameter(gl.VERSION),halfFloatTarget:rt.texture.type,composerBufferType:composer.readBuffer.texture.type,composerBufferColorSpace:composer.readBuffer.texture.colorSpace,outputColorSpace:r.outputColorSpace,agxSupported:typeof T.AgXToneMapping==='number',toneMappingExposure:R,previewBloom:{strength:.04,radius:.68,threshold:.52},environment:'RoomEnvironment diagnostic only, not real Shanghai HDR'},sourceEvidence:{dayRGB,withheldComparisonRGB:withheldRGB,sourceAnchor:radianceSource,sourceDayTexturePayloadSHA256:'a3c29347970faf48d121c514bfab4d743d3d829bb1169a1a5a29db8d1e2651d2',conditionalDayNotFitByV93:true,edgeIndex,worldCenter:center.toArray(),normal:normal.toArray(),referencePaths:miraeReferencePaths,referenceFogFraction:referenceFogFraction(center.toArray(),'day')},cases:results};
composer.dispose();rt.dispose();env.dispose();pmrem.dispose();r.dispose();window.swatchDone=true;
