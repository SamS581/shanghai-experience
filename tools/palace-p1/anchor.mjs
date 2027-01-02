// Pure rigid transform in the V52 local Three frame using only public HN1 inputs.
import {Vector3,Matrix4} from 'three'
export function palaceAnchor(worldEN,grade){
 if(!Number.isFinite(grade))throw Error('Pass actual facade grade in metres')
 const start=worldEN(-85.93,-119.46,grade),end=worldEN(-154.2,-104.14,grade)
 const origin=start.clone().lerp(end,240/1500)
 const x=end.clone().sub(start).normalize(),y=new Vector3(0,1,0),z=x.clone().cross(y)
 return new Matrix4().makeBasis(x,y,z).setPosition(origin)
}
