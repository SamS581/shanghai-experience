// Conservative horizontal actor group cull. Actor radius includes the source
// standing/walking footprint and enlarged contact quad; vertical frustum is
// deliberately not used so a same-yaw horizontal planar reflection remains
// eligible. At steep pitch, camera metadata absent, or shadow casting active,
// retain actor (exact safe fallback). No asset streaming or quality LOD yet.
const rad=Math.PI/180;
export function crowdHorizontalVisible(dx,dz,{bearing,elevation,verticalFOV,aspect,shadowCastActive=false,radius=1.5}={}){
 if(shadowCastActive||![dx,dz,bearing,elevation,verticalFOV,aspect,radius].every(Number.isFinite)||aspect<=0||verticalFOV<=0||verticalFOV>=170)return true;
 const d=Math.hypot(dx,dz);if(d<=radius)return true;
 const p=Math.abs(elevation*rad),ty=Math.tan(verticalFOV*rad/2),tx=ty*aspect,den=Math.cos(p)-ty*Math.sin(p);if(den<=.03)return true;
 const half=Math.atan2(tx,den),margin=Math.asin(Math.min(1,radius/d));const a=Math.atan2(-dx,dz),diff=Math.abs(Math.atan2(Math.sin(a-bearing*rad),Math.cos(a-bearing*rad)));
 // Extra small 0.02rad safety margin for source transform/numerical and camera
 // pose variation; exact actual same-view parity still required before use.
 return diff<=half+margin+.02;
}
