import * as T from 'three';
import {toWorld,bundFrame} from './bund-frame.js';
import {createHeritage,worldEN} from './.slice-hn1/heritage-geometry-hn1.js';
import {createNanjingHotelApproach,HOTEL_EDGE_EVIDENCE,hotelFacadePlan} from './.slice-hn1/nanjing-hotel-approach.js';
import {customs13} from './.slice-c13/customs13.js';
import {customsLight} from './.slice-c13/customs13-light.js';
import {createHeritageGround as createV6Ground} from './.slice-components-v6/heritage-ground.js';
import {createStreetProfile} from './.slice-components-v6/heritage-street.js';
import {boundedProfile,createJoinedTerrainPlan} from './joined-terrain.js';
import {addWestContext} from './act34-west-context.js';
import {addNanjingApproach} from './nanjing-approach-v1.js';
import road from './.slice-components/reference/bund-heritage-road.json' with {type:'json'};
import roadV6 from './.slice-components-v6/reference/bund-heritage-road-v3.json' with {type:'json'};
import {createPeaceHotelV39} from './peace-hotel-reflection-v39.js';
import {createPeaceHotelPC1} from './peace-hotel-reflection-pc1.js';
import {applyPalaceCornerPC1Core} from './palace-corner-pc1.js';
import {preparePalaceV37} from './palace-surface-v39.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import source from './.slice-hn1/reference/bund-heritage-source.json' with {type:'json'};
import {getStaticLoaders} from './tools/static-loaders.js';
const q=new URLSearchParams(location.search),candidate=q.get('pc1')==='1';
const controls=await (await fetch('./private-assets/heritage-v6/v4-sources/street-controls.json')).json();
const rows=roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)),base=road.rows.filter(r=>r.slice(1).every(Number.isFinite)),profile=boundedProfile(createStreetProfile(controls,true,true),rows),terrain=createJoinedTerrainPlan(profile,rows,base,controls);
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight);r.setPixelRatio(1);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.08;document.body.appendChild(r.domElement);
const useKTX=q.get('png')!=='1',cleanTextures={};
{
 const loader=useKTX?getStaticLoaders(r,'./decoders/').ktx2:new T.TextureLoader();
 for(let slot of ['color','normal','roughness']){
  const tex=await loader.loadAsync('./hr2-materials/hr2-granite-'+slot+(useKTX?'.ktx2':'.png'));tex.colorSpace=slot==='color'?T.SRGBColorSpace:T.NoColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;cleanTextures[slot]=tex;
 }
}
const palaceMaps={},loader=new T.TextureLoader();for(const slot of ['cream','clay','normal','roughness']){const tex=await loader.loadAsync('./palace-v37-assets/'+slot+'.webp');tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=['cream','clay'].includes(slot)?T.SRGBColorSpace:T.NoColorSpace;tex.anisotropy=8;palaceMaps[slot]=tex;}
const palaceControl=preparePalaceV37({enabled:true,textures:palaceMaps,cleanMineral:cleanTextures});
const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,innerWidth/innerHeight,.08,2600);scene.background=new T.Color(0x7d99af);scene.fog=new T.FogExp2(0x40516e,.00022);scene.environmentIntensity=.65;
const pmrem=new T.PMREMGenerator(r),externalEnvironments={};for(const mood of ['day','dusk']){let tex=await new HDRLoader().loadAsync('./private-assets/lighting-v30/derived/'+mood+'-relative.hdr');tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.LinearSRGBColorSpace;externalEnvironments[mood]=pmrem.fromEquirectangular(tex);tex.dispose();}pmrem.dispose();
const study=(candidate?createPeaceHotelPC1:createPeaceHotelV39)({scene,useLocalProbe:false,cleanTextures,palaceControl,upperHR3:true,externalEnvironments});
const sun=new T.DirectionalLight(0xffe6cf,.08),hemi=new T.HemisphereLight(0xc0d4e4,0x64605a,.95);scene.add(sun,hemi);const az=265*Math.PI/180,el=-3*Math.PI/180;sun.position.set(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(700);
let fails=[];let resolve;const ready=new Promise(r=>resolve=r);T.DefaultLoadingManager.onLoad=resolve;T.DefaultLoadingManager.onError=x=>fails.push(x);
const textures='./private-assets/heritage-v7/texture',context=addWestContext(scene,{terrainPlan:terrain,excludeIds:['178407330','178407333']});
const buildings=createHeritage(scene,{texturePath:textures,detail:true,block3:true,frontage10:true,bankRelief:true,bankStonePath:'./bank12-stone',customsStudy:customs13,nanjingHotelStudy:study.factory,groundElevation:s=>profile.grade(s)});
const pc1Grade=profile.grade(source.buildings.find(b=>b.id==='177998982').ring.reduce((s,p)=>s+p[1],0)/source.buildings.find(b=>b.id==='177998982').ring.length),core=candidate?applyPalaceCornerPC1Core(buildings,{worldEN,grade:pc1Grade}):null;
const ground=createV6Ground(scene,textures,{wet:true,block3:true,street:profile});
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);function floor(e,s){ray.set(new T.Vector3(...toWorld(e,s,8)),down);return ray.intersectObjects([ground],true)[0]?.point.y;}
scene.updateMatrixWorld(true);
const nj=addNanjingApproach(scene,ground,floor,{path:'./bank12-stone'});scene.updateMatrixWorld(true);
const mirror=scene.getObjectByName('wet-ground-actual-mirrored-view');if(mirror)mirror.visible=false;const c13=customsLight(buildings);const probes=[];
function setMode(m){context.setMode(m);buildings.userData.setV9Mode?.(m);buildings.userData.setNanjingHotelMode?.(m);c13(m);nj.setMode(m);
 // Source daytime sun from longitudinal west direction, physically shared on both candidates.
 const altitude=(m==='day'?36:-3)*Math.PI/180,azm=(m==='day'?226:265)*Math.PI/180;
 sun.position.set(-Math.sin(azm)*Math.cos(altitude),Math.sin(altitude),Math.cos(azm)*Math.cos(altitude)).multiplyScalar(700);
 sun.intensity=m==='day'?2.35:.12;sun.color.set(m==='day'?0xffe6c6:0xb6c9e6);
 hemi.intensity=m==='day'?1.45:1.04;hemi.color.set(m==='day'?0xd5e5f7:0xc0d4e4);hemi.groundColor.set(0x74706b);
 scene.background.set(m==='day'?0x9ebbd6:0x7d99af);scene.fog.color.set(m==='day'?0x9ebbd6:0x40516e);
 scene.environment=externalEnvironments[m].texture;probes.push({mode:m,externalEnvironment:true});
}
function pose(e,s,bearing,pitch){let y=floor(e,s);if(!Number.isFinite(y))throw Error('Missing floor at '+e+' '+s);return {e,s,y:y+1.65,bearing,pitch}}
const stations={start:pose(-157.1615090275173,-119.60254962969637,78,4),translated:pose(-120.21212922546597,-127.57646537065015,78,4)};
for(let kind of ['peace','palace']){let k=HOTEL_EDGE_EVIDENCE[kind],A=k.fromEN,B=k.toEN,L=Math.hypot(B[0]-A[0],B[1]-A[1]),P=hotelFacadePlan(kind,L),x=kind==='peace'?P.portals[1].x:P.portal.x,t=x/L,target=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t],n=nj.path.reduce((a,b)=>Math.hypot(b.e-target[0],b.s-target[1])<Math.hypot(a.e-target[0],a.s-target[1])?b:a);
 let bearing=Math.atan2(target[0]-n.e,-(target[1]-n.s))*180/Math.PI;stations[kind+'Entry']=pose(n.e,n.s,bearing,7);
}
const p=stations.peaceEntry,a=p.bearing*Math.PI/180;
for(let [name,d,l] of [['door-near',3.3,0],['door-translated',2.2,2.1],['door-oblique',2.5,-2.5],['retail-east',0,8],['retail-west',0,-8]]){
 const e=p.e+Math.sin(a)*d+Math.cos(a)*l,s=p.s-Math.cos(a)*d+Math.sin(a)*l;
 if(!nj.allowed(e,s))throw Error('HR2 camera outside native route: '+name);
 stations[name]=pose(e,s,p.bearing,8);
}
const casePose=(node,bearing,pitch,fov=51)=>({...pose(node.e,node.s,bearing,pitch),fov});
stations['nanjingMid-day']=casePose(nj.path[80],80,4);
stations['nanjingMid-dusk']=casePose(nj.path[80],80,4);
stations['translated']=casePose(nj.path[106],84,7);
const near=nj.path[145],target=[-82.6,-120.0],bearing=Math.atan2(target[0]-near.e,-(target[1]-near.s))*180/Math.PI;
stations['turret-look']=casePose(near,bearing,30,63);
const bund={e:12.55,s:-132.59};stations['bund-corner']=casePose(bund,Math.atan2(target[0]-bund.e,-(target[1]-bund.s))*180/Math.PI,10,51);
function audit(){let n=0,fail=[],minMargin=Infinity,maxStep=0,prev=null;for(let p of nj.path){let h=floor(p.e,p.s);n++;if(h==null||!nj.allowed(p.e,p.s))fail.push({p,h});if(prev!==null&&h!==undefined)maxStep=Math.max(maxStep,Math.abs(h-prev));prev=h;let m=nj.rows.reduce((a,r)=>Math.hypot(p.e-r.center[0],p.s-r.center[1])<Math.hypot(p.e-a.center[0],p.s-a.center[1])?r:a);let l=(p.e-m.center[0])*m.normal[0]+(p.s-m.center[1])*m.normal[1];minMargin=Math.min(minMargin,l-m.limits[0],m.limits[1]-l);}
 return {core,n,fail,minMargin,maxStep,nj:nj.audit(),hotel:buildings.userData.nanjingHotelAudit||null,probes,cleanTextureFormats:Object.fromEntries(Object.entries(cleanTextures).map(([k,t])=>[k,{format:t.format,compressed:!!t.isCompressedTexture,colorSpace:t.colorSpace}])),scope:'west-only source-native V39/PC1 exact camera and matched actual HDR IBL, not full east city or reflection water'};
}
function render(name,mode='dusk'){const p=stations[name];if(!p)throw Error('Unknown view');setMode(mode);camera.fov=p.fov||51;camera.updateProjectionMatrix();camera.position.set(...toWorld(p.e,p.s,p.y));let a=p.bearing*Math.PI/180,b=p.pitch*Math.PI/180;camera.lookAt(camera.position.clone().add(new T.Vector3(-Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b))));r.render(scene,camera);return {name,mode,candidate,worldEN:[p.e,p.s,p.y],eyeHeight:p.y-floor(p.e,p.s),bearing:p.bearing,pitch:p.pitch,triangles:r.info.render.triangles,calls:r.info.render.calls}}
await ready;if(fails.length)throw Error('Missing texture '+fails.join(','));scene.updateMatrixWorld(true);window.pc1Review={stations,audit,render}; 
