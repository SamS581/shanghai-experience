// Cached convex XY enclosure of the exact native planar receiver. Does not add
// geometry to the scene or submit any triangles. z thickness and hull edge
// roundoff are propagated as positional uncertainty in the clip bounds.
import * as T from 'three';import {boundedReceiverV89} from './reflection-receiver-bound-v89.js';
const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
export function buildPlanarReceiverHullV89(receiver){
 const g=receiver?.geometry,p=g?.attributes?.position;if(!receiver?.isMesh||!p||p.normalized||p.itemSize!==3||!(p.array instanceof Float32Array)||Object.keys(g.morphAttributes??{}).length)return null;
 const pts=[];let zMin=Infinity,zMax=-Infinity;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(!Number.isFinite(x+y+z))return null;pts.push({x,y});zMin=Math.min(zMin,z);zMax=Math.max(zMax,z);}
 if(zMax-zMin>.001)return null;pts.sort((a,b)=>a.x-b.x||a.y-b.y);const unique=pts.filter((x,i)=>!i||x.x!==pts[i-1].x||x.y!==pts[i-1].y);if(unique.length<3)return null;
 const chain=(ps)=>{const a=[];for(const x of ps){while(a.length>=2&&cross(a.at(-2),a.at(-1),x)<=0)a.pop();a.push(x);}return a};const lo=chain(unique),hi=chain([...unique].reverse()),hull=[...lo.slice(0,-1),...hi.slice(0,-1)];if(hull.length<3||hull.length>96)return null;
 const xyPad=.001,edges=hull.map((a,i)=>{const b=hull[(i+1)%hull.length],dx=b.x-a.x,dy=b.y-a.y;return {a,b,dx,dy,l2:dx*dx+dy*dy};});if(edges.some(e=>e.l2<=1e-18))return null;
 // Check every source point, not just the sorted extrema. If double cross
 // arithmetic says a point is outside, require a true nearest hull segment
 // point < .5mm away; acute vertices cannot silently amplify edge slack.
 for(const x of unique){if(edges.every(({a,b})=>cross(a,b,x)>=0))continue;let d2=Infinity;for(const {a,dx,dy,l2} of edges){const t=Math.max(0,Math.min(1,((x.x-a.x)*dx+(x.y-a.y)*dy)/l2)),ex=x.x-(a.x+t*dx),ey=x.y-(a.y+t*dy);d2=Math.min(d2,ex*ex+ey*ey);}if(d2>(xyPad*.5)**2)return null;}
 const z=Math.fround((zMin+zMax)/2),zPad=Math.max(Math.abs(z-zMin),Math.abs(zMax-z))+1e-6,pos=[];for(let i=1;i<hull.length-1;i++)for(const p of [hull[0],hull[i],hull[i+1]])pos.push(p.x,p.y,z);const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 return {source:g,attribute:p,version:p.version,hull,geometry:geom,uncertainty:[xyPad,xyPad,zPad,0],sourceTriangles:(g.index?.count??p.count)/3,hullTriangles:pos.length/9};
}
export function boundPlanarReceiverHullV89(receiver,camera,textureMatrix,space,cache){const g=receiver.geometry,p=g?.attributes?.position;let rec=cache.get(g);if(!rec||rec.attribute!==p||rec.version!==p?.version){rec=buildPlanarReceiverHullV89(receiver);if(!rec)return null;cache.set(g,rec);}
 const proxy={isMesh:true,matrixWorld:receiver.matrixWorld,geometry:rec.geometry};const b=boundedReceiverV89(proxy,camera,textureMatrix,{space,positionUncertainty:rec.uncertainty});return {...b,enclosure:true,sourceTriangles:rec.sourceTriangles,hullTriangles:rec.hullTriangles,hullVertices:rec.hull.length,positionUncertainty:rec.uncertainty};}
