import * as T from 'three';
import {peopleV65NearLayout} from './heritage-people-v65-near-density-layout.mjs';
import phone from './reference/v70-native-phone-prop.json' with {type:'json'};
import totes from './reference/v70-native-tote-props.json' with {type:'json'};
import sourcePins from './heritage-v19-source-pins.json' with {type:'json'};
// Source N13/N14 show anonymous visitors pausing, chatting and using phones.
// This optional activity uses the existing licensed native Phone animation;
// no copied person appearance, no extra actor, no movement route changes.
export function peopleV70HumanLookLayout(D){
 const L=peopleV65NearLayout(D),walk=L.actors.find(a=>a.model==='mia_smart'),stand=L.actors.find(a=>a.model==='emma_casual');
 if(!walk||!stand||walk.loop<0||stand.loop>=0)throw Error('Unexpected V65 source activity slots');
 const originalScale=walk.scale;walk.model='emma_casual';walk.scale=stand.scale;stand.model='mia_smart';stand.scale=originalScale;stand.clip='Phone';stand.phase=5.6;
 // Stationary partner remains idle; caller makes a natural native phone call.
 // The original authored stationary anchor/yaw stays fixed.
 stand.prop='sourceNativePhoneV70';for(const a of L.actors)if(a.loop>=0&&totes.models.some(m=>m.model===a.model))a.prop='sourceNativeToteV70';return L;
}
export function attachNativePhoneV70(model,{sourceModel,clipName,sourceSHA256}={}){
 if(sourceModel!==phone.model||clipName!==phone.clip||sourceSHA256!==phone.sourceSHA256||sourcePins.webp[sourceModel]?.sha256!==phone.sourceSHA256)throw Error('Native phone prop source rig/clip mismatch');
 let hand=null;model.traverse(o=>{if(o.isBone&&o.name.replace(/[:_]/g,'').endsWith(phone.anchor))hand=o;});if(!hand)throw Error('Missing native phone hand anchor');
 const p=phone.geometry,geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p.positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(p.colors,3));geo.setIndex(p.indices);geo.computeVertexNormals();geo.computeBoundingSphere();geo.computeBoundingBox();
 const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:.08,roughness:.36,side:T.DoubleSide});
 const mesh=new T.Mesh(geo,mat);mesh.name='original unbranded phone / native hand fit V70';mesh.matrix.fromArray(phone.localFrame);mesh.matrixAutoUpdate=false;mesh.castShadow=false;mesh.receiveShadow=true;hand.add(mesh);return {kind:'phone',mesh,dispose(){mesh.removeFromParent();geo.dispose();mat.dispose();}};
}

export function attachNativeToteV70(model,{sourceModel,clipName,sourceSHA256}={}){
 const config=totes.models.find(m=>m.model===sourceModel);
 if(!config||clipName!==config.clip||sourceSHA256!==config.sourceSHA256||sourcePins.webp[sourceModel]?.sha256!==config.sourceSHA256)throw Error('Native tote prop source rig/clip mismatch');
 let hand=null,middle=null;model.traverse(o=>{if(o.isBone){const name=o.name.replace(/[:_]/g,'');if(name.endsWith(config.side+'Hand'))hand=o;if(name.endsWith(config.side+'HandMiddle1'))middle=o;}});if(!hand||!middle)throw Error('Missing native wrist/palm source anchor');
 const p=config.geometry,geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p.positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(p.colors,3));geo.setIndex(p.indices);geo.computeVertexNormals();geo.computeBoundingSphere();geo.computeBoundingBox();
 const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:0,roughness:.88,side:T.DoubleSide});
 const mesh=new T.Mesh(geo,mat);mesh.name='original cloth shopping tote / native palm fit V70';mesh.castShadow=false;mesh.receiveShadow=true;model.add(mesh);
 const wrist=new T.Vector3(),knuckle=new T.Vector3();
 function update(){hand.getWorldPosition(wrist);middle.getWorldPosition(knuckle);wrist.lerp(knuckle,.56);model.worldToLocal(wrist);mesh.position.copy(wrist);mesh.updateMatrixWorld(true);}
 model.updateMatrixWorld(true);update();
 return {kind:'tote',mesh,update,dispose(){mesh.removeFromParent();geo.dispose();mat.dispose();}};
}
export function attachNativeHumanPropV70(model,opts){if(opts.prop==='sourceNativePhoneV70')return attachNativePhoneV70(model,opts);if(opts.prop==='sourceNativeToteV70')return attachNativeToteV70(model,opts);throw Error('Unsupported source activity accessory');}
