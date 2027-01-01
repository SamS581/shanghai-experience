import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {streetCircuit} from './nanjing-walkers-path.js';

// Existing private V11 conversion, with MIT notices distributed alongside.
const models=['mei_casual','ethan_casual','emma_casual','kenji_formal'];
const bounds=new T.Box3(),temp=new T.Box3();
function body(root){
 root.updateMatrixWorld(true);bounds.makeEmpty();
 root.traverseVisible(o=>{
  if(!o.isMesh)return;
  if(o.isSkinnedMesh){o.skeleton.update();o.computeBoundingBox()}
  else o.geometry.computeBoundingBox();
  temp.copy(o.isSkinnedMesh?o.boundingBox:o.geometry.boundingBox);
  bounds.union(temp.applyMatrix4(o.matrixWorld));
 });
 return bounds;
}
function contactMap(){
 const data=new Uint8Array(64*64*4);
 for(let i=0;i<4096;i++){
  const r=((i%64-31.5)/32)**2+((Math.floor(i/64)-31.5)/32)**2;
  data[4*i+3]=Math.round(165*Math.max(0,1-r)**3);
 }
 const map=new T.DataTexture(data,64,64);map.magFilter=T.LinearFilter;map.needsUpdate=true;
 return map;
}
function actor(asset,i,circuit,shadow,grade){
 const model=asset.scene,root=new T.Group(),mixer=new T.AnimationMixer(model);
 const walk=asset.animations.find(c=>c.name==='Walk'),sourceSpeed=asset.parser.json.asset.extras.rootMotion.Walk.sourceSpeedMps;
 if(!(sourceSpeed>.7&&sourceSpeed<1.8))throw Error('Missing metric walk calibration');
 mixer.clipAction(walk).play();
 const floor=[],count=40;
 let height=0;
 for(let j=0;j<count;j++){
  mixer.setTime(walk.duration*j/count);
  const b=body(model);
  floor.push(b.min.y);height=Math.max(height,b.max.y-b.min.y);
 }
 if(!(height>1.45&&height<2))throw Error('Unexpected avatar height');
 model.traverse(o=>{
  if(!o.isMesh)return;
  // Conservative whole-body sphere in the root frame avoids bind-pose culling.
  if(o.isSkinnedMesh){
   const inv=o.matrixWorld.clone().invert();
   o.boundingSphere=new T.Sphere(new T.Vector3(0,.95,0),1.45).applyMatrix4(inv);
  }
  if(o.name==='Hair'){o.material.alphaTest=.42;o.material.transparent=false;o.material.depthWrite=true}
 });
 const ellipse=new T.Mesh(new T.PlaneGeometry(1.05,1.44),shadow);
 ellipse.rotation.x=-Math.PI/2;ellipse.position.y=.006;ellipse.renderOrder=12;
 root.add(model,ellipse);
 const offset=[9,117,107,14][i],speed=i<2?1.13:1.04;
 function update(t){
  const pose=circuit.pose(offset+speed*t,grade);
  root.position.fromArray(pose.position);root.rotation.y=pose.yaw;
  const phase=(t*speed/sourceSpeed+.31*i)%walk.duration;
  mixer.setTime(phase);
  const x=phase*count/walk.duration,j=Math.floor(x);
  model.position.y=.004-T.MathUtils.lerp(floor[j],floor[(j+1)%count],x-j);
  root.updateMatrixWorld(true);
 }
 return {root,update,audit:()=>({name:models[i],height,speed,footError:body(model).min.y-grade,position:root.position.toArray()})};
}
export async function streetWalkers(scene,grade){
 const loader=new GLTFLoader(),paths=[streetCircuit(1),streetCircuit(-1)];
 const assets=await Promise.all(models.map(m=>loader.loadAsync('./heritage-v11-assets/'+m+'.glb')));
 const mat=new T.MeshBasicMaterial({map:contactMap(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const group=new T.Group();group.name='East extension pedestrians';
 const actors=assets.map((a,i)=>actor(a,i,paths[i>>1],mat,grade));
 for(const a of actors){a.update(0);group.add(a.root)}
 scene.add(group);
 let last=0;
 return {update(t){if(t!==last&&Number.isFinite(t)&&t>=0){for(const a of actors)a.update(t);last=t}},
  show(value){group.visible=value},audit:()=>actors.map(a=>a.audit())};
}
