/** Two independently captured native CubeCamera faces. This is not a
 * CubeTexture or PMREM: absent world directions explicitly return null.
 * Raw native framebuffer orientation; do not rotate the storage bytes. */
export const PARTIAL_FACE_IDS=Object.freeze([0,4]);
const N=512;
export function nativePartialUV(direction,size=N){
 if(![256,512].includes(size)||!Array.isArray(direction)||direction.length!==3||!direction.every(Number.isFinite))return null;
 const [x,y,z]=direction;
 const ax=Math.abs(x),ay=Math.abs(y),az=Math.abs(z);
 // Major-axis ties are intentionally rejected, avoiding incomplete-face edges.
 if(!(Math.max(ax,ay,az)>0)||Math.abs(ax-Math.max(ay,az))<1e-10||Math.abs(az-Math.max(ax,ay))<1e-10)return null;
 let face,u,v;
 if(x>0&&ax>ay&&ax>az){face=0;u=(-z/x+1)*.5;v=(-y/x+1)*.5;}
 else if(z>0&&az>ax&&az>ay){face=4;u=(x/z+1)*.5;v=(-y/z+1)*.5;}
 else return null;
 if(u<0||u>=1||v<0||v>=1)return null;
 return {face,u,v,x:Math.floor(u*size),y:Math.floor(v*size)};
}
export function unpackDepth(bytes,index){
 if(bytes[index+3]!==255)return null;
 const metres=(bytes[index]*65536+bytes[index+1]*256+bytes[index+2])*.001;
 return metres>0&&metres<=160?metres:null;
}
export function unpackRadiance(bytes,index){
 const e=bytes[index+3];if(!e)return [0,0,0];const s=2**(e-128)/256;
 return [bytes[index]*s,bytes[index+1]*s,bytes[index+2]*s];
}
/** Nearest raw depth witness must agree with the corrected target. The
 * original renderer's global source reflection is retained if unsupported.
 * Bilinear HDR filtering is limited to four same-face valid witnesses
 * with a depth range below .18m; no edge borrowing or missing-face fill. */
export function samplePartialNativeProbe(direction,distance,faces,size=N){
 const hit=nativePartialUV(direction,size);if(!hit||!Number.isFinite(distance)||distance<.5||distance>160)return null;
 const source=faces?.[hit.face];const len=size*size*4;
 if(!source||source.color?.length!==len||source.depth?.length!==len)return null;
 const at=(x,y)=>(y*size+x)*4,i=at(hit.x,hit.y),dep=unpackDepth(source.depth,i);
 if(dep===null||Math.abs(dep-distance)>.35)return null;
 const px=hit.u*size-.5,py=hit.v*size-.5,x=Math.floor(px),y=Math.floor(py),fx=px-x,fy=py-y;
 let color=unpackRadiance(source.color,i),filtered=false;
 if(x>=0&&y>=0&&x+1<size&&y+1<size){
  const indices=[at(x,y),at(x+1,y),at(x,y+1),at(x+1,y+1)],depth=indices.map(k=>unpackDepth(source.depth,k));
  if(depth.every(v=>v!==null&&Math.abs(v-distance)<=.35)&&Math.max(...depth)-Math.min(...depth)<=.18){
   const weights=[(1-fx)*(1-fy),fx*(1-fy),(1-fx)*fy,fx*fy];
   color=[0,0,0];indices.forEach((k,j)=>unpackRadiance(source.color,k).forEach((v,c)=>color[c]+=v*weights[j]));filtered=true;
  }
 }
 return {...hit,distance,depthMismatch:Math.abs(dep-distance),depth:dep,color,filtered};
}
