// Optional standalone Blender/Cycles production pilot; no selected-city
// replacement or duplicate facade insertion. Requires verified private GLB.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import survey from './reference/pudong-mirae-bay-blender-source.json' with {type:'json'};
import {toWorld} from './bund-frame.js';
export async function loadMiraeBayPilot(url='./private-assets/mirae-edge36-two-tier-meshopt.glb'){
 const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url);
 const root=gltf.scene;root.updateMatrixWorld(true);let tris=0,calls=0,aoCount=0;const mats=[];root.traverse(o=>{if(!o.isMesh)return;calls++;const g=o.geometry,m=o.material;if(!g.attributes.uv||!g.attributes.uv1||!g.attributes.normal)throw Error('Mirae pilot requires metric UV0 and unique UV1');if(!g.index)throw Error('Mirae pilot indexed mesh missing');tris+=g.index.count/3;if(!m.aoMap||m.aoMap.channel!==1||m.aoMap.colorSpace!==T.NoColorSpace)throw Error('Mirae AO map not on non-color UV1');aoCount++;if(m.map&&(m.map.channel!==0||m.map.colorSpace!==T.SRGBColorSpace))throw Error('Mirae source authored base color not sRGB UV0');if(m.roughnessMap&&(m.roughnessMap.channel!==0||m.roughnessMap.colorSpace!==T.NoColorSpace))throw Error('Mirae roughness not non-color UV0');mats.push({name:m.name,aoChannel:m.aoMap.channel,aoColorSpace:m.aoMap.colorSpace,mapChannel:m.map?.channel??null,mapColorSpace:m.map?.colorSpace??null,roughnessChannel:m.roughnessMap?.channel??null,roughnessColorSpace:m.roughnessMap?.colorSpace??null});});
 const box=new T.Box3().setFromObject(root),size=box.getSize(new T.Vector3());if(Math.abs(size.x-survey.edgeLengthM)>.004||Math.abs(size.y-survey.twoTierHeightM)>.004||size.z>.210||size.z<.19||tris!==9936||calls!==5)throw Error('Mirae pilot geometry/extent mismatch '+JSON.stringify({size,tris,calls}));
 return {root,metrics:{triangles:tris,drawCalls:calls,aoMaterials:aoCount,boundsMin:box.min.toArray(),boundsMax:box.max.toArray(),materials:mats,sourceEdge:survey.edge}};
}
// Metric reference transform only, never inserts or suppresses an existing
// structure. Caller must independently authorize/verify replacement scope.
export function miraeBayWorldMatrix(){const a=new T.Vector3(...toWorld(...survey.edgeEndpointsEN[0],survey.physicalBottomY)),b=new T.Vector3(...toWorld(...survey.edgeEndpointsEN[1],survey.physicalBottomY)),u=b.sub(a).normalize(),v=new T.Vector3(0,1,0),n=u.clone().cross(v);return new T.Matrix4().makeBasis(u,v,n).setPosition(a);}
