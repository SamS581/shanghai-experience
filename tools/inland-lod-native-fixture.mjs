import * as T from 'three';import {toWorld} from '../bund-frame.js';import native from '../reference/nanjing-east-approach-v1.json' with {type:'json'};
export function nativeFloor(){
 const pos=[],uv=[];for(const r of native.rows){const lo=Math.max(-11.5,r.limits[0]+.85),hi=Math.min(8.7,r.limits[1]-.85);for(let i=0;i<19;i++){const l=lo+(hi-lo)*i/18;pos.push(...toWorld(r.center[0]+l*r.normal[0],r.center[1]+l*r.normal[1],.018));uv.push(l/2.8,r.arc/2.8);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeBoundingSphere();return {floor:new T.Mesh(g,new T.MeshStandardMaterial()),path:[1,2],allowed:()=>false};
}
