import * as T from 'three'
import {bundFrame,toWorld} from './bund-frame.js'
import river from './reference/metric-river.json' with {type:'json'}
import source from './reference/metric-context.json' with {type:'json'}
export const METRIC_WATER_Y=-2.4
export const metricSource={river,context:source}
// All polygons use actual mapped east/south coordinates. Triangulate with
// holes in the local XY plane, then rotate the vertices into the shared EN frame.
// This helper produces upward-facing land/water, not the old rectangular river.
export function surfaceGeometry(polygons){
 const positions=[],indices=[]
 for(const rings of polygons){
  const points=rings.map(r=>r.map(([e,s])=>new T.Vector2(e,s))),vertices=points.flat(),base=positions.length/3
  for(const p of vertices)positions.push(p.x,p.y,0)
  for(const tri of T.ShapeUtils.triangulateShape(points[0],points.slice(1))){
   const [a,b,c]=tri.map(i=>vertices[i]);const cross=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)
   indices.push(...(cross<0?[tri[0],tri[2],tri[1]]:tri).map(i=>base+i))
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);const normals=new Float32Array(positions.length);for(let i=2;i<normals.length;i+=3)normals[i]=1;g.setAttribute('normal',new T.BufferAttribute(normals,3))
 // Water's reflection helper uses a local +Z normal. Map easting/southing
 // into actual scene west/north, and put the surface at its authored y.
 // Local plane x=easting, y=southing maps after rotation to world (-E,y,-S).
 return g
}
export function buildMappedPlane(polygons){
 // local x=E, y=-S, local normal +Z; after Y180 then X90 => world -E,+Y,-S.
 return surfaceGeometry(polygons.map(poly=>poly.map(ring=>ring.map(([e,s])=>[e,-s]))))
}
export function positionMappedPlane(mesh,y){
 const [ae,as]=bundFrame.frame.anchorEN
 const basis=new T.Matrix4().makeBasis(new T.Vector3(-1,0,0),new T.Vector3(0,0,1),new T.Vector3(0,1,0))
 mesh.quaternion.setFromRotationMatrix(basis);mesh.position.set(ae,y,as-320);return mesh
}
export function triangleArea(g){
 const p=g.attributes.position,i=g.index.array;let area=0
 for(let k=0;k<i.length;k+=3){const a=i[k],b=i[k+1],c=i[k+2];area+=Math.abs((p.getX(b)-p.getX(a))*(p.getY(c)-p.getY(a))-(p.getY(b)-p.getY(a))*(p.getX(c)-p.getX(a)))/2}
 return area
}
export function metricCameraPose(station,height=1.65){
 const en=bundFrame.stations[station];if(!en)throw Error('Unknown geographic station '+station)
 return toWorld(...en,height)
}
