import './pudong-preview-v24.js';
import * as T from 'three';
import {installF10Water,loadF10Textures} from './ferry-water-f10.js';
import {installF10WaterV2} from './ferry-water-f10-v2.js';
import {installF09WakeV2} from './ferry-wake-f09-v2.js';
import {buildContemporaryF04} from './ferry-contemporary-f04.js';
import {applyF06Appearance} from './ferry-appearance-f06.js';
import {F04 as D,canOccupy,navFloor} from './ferry-f04-domain.js';
import {crossingF05,dockedSide} from './ferry-side-berth-f05-domain.js';
import {fromWorld} from './bund-frame.js';
import source2 from './reference/f10-conditional-source2-camera.json' with {type:'json'};
const R=window.pudongReview;if(!R)throw Error('Missing east-only baseline');
const ferry=buildContemporaryF04();applyF06Appearance(ferry);R.scene.add(ferry.vessel);ferry.vessel.visible=false;
const f09=installF09WakeV2(R.water,{enabled:false,traffic:false});
const textures=await loadF10Textures();let f10=installF10Water(R.water,{textures,enabled:true,mode:'dusk'}),variant='v1',lastPhase='dusk';
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),deckY=R.water.position.y-D.waterY;
const q=new URLSearchParams(location.search);
function mode(m){lastPhase=m;f10.setMode(m);}
function selectV2(v){if(v===variant)return;f10.restore();variant=v;f10=(v==='v2'?installF10WaterV2:installF10Water)(R.water,{textures,enabled:v!=='old',mode:lastPhase});}
function sourceView(){ferry.vessel.visible=false;f09.setEnabled(false);mode('night');let a=R.drawPhysicalCamera(source2.camera,'night');return {...a,kind:'conditional actual CC0 source2 camera',sourcePose:source2.camera,waterMode:f10.audit()};}
function deckView(seconds,x=4.42,z=1.8,bearing=82,elevation=-8,phase='dusk'){
 let t=seconds/82,p=crossingF05(t);if(!canOccupy('upper',x,z,dockedSide(t)))throw Error('invalid F04 eye position');
 ferry.vessel.visible=true;ferry.vessel.position.set(p.x,deckY,p.z);ferry.vessel.rotation.y=p.yaw;ferry.update(t,dockedSide(t));ferry.vessel.updateMatrixWorld(true);
 let local=new T.Vector3(x,navFloor('upper',x,z),z),world=ferry.vessel.localToWorld(local);ray.set(new T.Vector3(world.x,world.y+.13,world.z),down);
 let hits=ray.intersectObjects([ferry.decks,ferry.steps],true),h=hits.find(q=>Math.abs(q.point.y-world.y)<.13);if(!h)throw Error('missing native F04 eye floor');
 let ey=h.point.y+D.eye,localEN=fromWorld(world.x,ey,world.z),az=bearing;
 f09.setEnabled(true);f09.update(seconds,{traffic:false});mode(phase);
 let a=R.drawPose(localEN[0],localEN[1],ey,az,elevation,phase,54,seconds);
 return {...a,kind:'actual native upper-ring deck',seconds,x,z,nativeFloor:h.point.y,eyeHeight:ey-h.point.y,waterMode:f10.audit(),bearing:az,elevation};
}
function farView(){ferry.vessel.visible=false;f09.setEnabled(false);mode('dusk');let a=R.drawPose(0.0,-130.0,1.65,95,13,'dusk',42,41);return {...a,kind:'skyline high angle control',waterMode:f10.audit()};}
window.f10Review={select:on=>f10.setEnabled(on),selectV2,sourceView,deckView,farView,audit:()=>f10.audit(),domainAudit:()=>f09.audit()};
// Initial root preview already rendered. No duplicate expensive source render.
