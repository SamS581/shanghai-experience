/** Create a separate optional review entry from exact source V44; do not modify it. */
import fs from 'node:fs';import crypto from 'node:crypto';
const source='act34-roam-v44-stream-cull.js',target='act34-roam-v44-hotel-lod-review.js';
const original=fs.readFileSync(source,'utf8');
const sha=crypto.createHash('sha256').update(original).digest('hex');
const PIN='eb8fb52dd40cc87ecabad9ae6c1c350dfef919882da9aa708656a35fe0abfb39';
if(sha!==PIN)throw Error('V44 review source digest mismatch '+sha);
let code=original;
const patch=(a,b)=>{if(code.split(a).length!==2)throw Error('V44 review patch anchor missing or repeated: '+a.slice(0,100));code=code.replace(a,b);};
patch("import {installStaticRangeCull}", "import {createHotelLODReview,fetchHotelLOD} from './hotel-lod-stream-v44.js';\nimport {installStaticRangeCull}");
const a="const ground=useV6?createV6Ground";
patch(a,`let hotelLOD=null,hotelLODError=null;
const requestHotelLOD=query.get('hotelLOD');
if(['review','auto','near'].includes(requestHotelLOD)){
 try{hotelLOD=await createHotelLODReview(wgroup,{retainOriginal:requestHotelLOD==='review',
    load:mode=>fetchHotelLOD(getStaticLoaders(R.renderer).gltf,mode,'hotel-lod-v42-assets/')});
    if(requestHotelLOD==='auto')hotelLOD.setPolicy('auto');
    const oldPose=R.drawPose.bind(R);
    R.drawPose=(e,s,h,bearing,pitch,mode='day',fov=42,waterTime=4.2)=>{
      const size=R.renderer.getDrawingBufferSize(new T.Vector2());
      hotelLOD.update({e,s,h,bearing,pitch,fov,width:size.x,height:size.y});
      return oldPose(e,s,h,bearing,pitch,mode,fov,waterTime);
    };
    const physical=R.drawPhysicalCamera.bind(R);
    R.drawPhysicalCamera=(...args)=>{hotelLOD.forceNearForProbe();return physical(...args);};
 }catch(e){hotelLODError=String(e);console.warn('Optional hotel LOD retained original V44',e);}
}
window.act34HotelLOD={status:()=>({requested:requestHotelLOD,error:hotelLODError,controller:hotelLOD?.audit()??null}),
 setPolicy:mode=>{if(!hotelLOD)throw Error('hotel LOD unavailable');return hotelLOD.setPolicy(mode);},
 prepareFar:()=>hotelLOD?.prepareFar()??Promise.resolve(false),releaseFar:()=>hotelLOD?.releaseFar()??false};
`+a);
patch('heritageLight.capture(mode);out=R.drawPose(...args);','const restoreHotel=hotelLOD?.forceNearForProbe();try{heritageLight.capture(mode);}finally{restoreHotel?.();}out=R.drawPose(...args);');
fs.writeFileSync(target,code);
const html=fs.readFileSync('act34-roam-v44-stream-cull.html','utf8').replace('staged-dist/act34-roam-v44-stream-cull.js','staged-dist/act34-roam-v44-hotel-lod-review.js');
if(html===fs.readFileSync('act34-roam-v44-stream-cull.html','utf8'))throw Error('V44 HTML anchor missing');
fs.writeFileSync('act34-roam-v44-hotel-lod-review.html',html);
console.log('Generated independent optional V44 review from',sha);
