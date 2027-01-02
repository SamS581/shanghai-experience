import * as T from 'three';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const wrap=(x,mode)=>mode===33071?clamp(x,0,1):mode===33648?(1-Math.abs(((x%2)+2)%2-1)):x-Math.floor(x);
const sample=(tex,u,v,out)=>{
 const x=wrap(u,tex.wrapS)*(tex.width-1),y=wrap(v,tex.wrapT)*(tex.height-1),i=Math.floor(x),j=Math.floor(y),k=Math.min(tex.width-1,i+1),l=Math.min(tex.height-1,j+1),fx=x-i,fy=y-j;
 const a=tex.offset+4*(j*tex.width+i),b=tex.offset+4*(j*tex.width+k),c=tex.offset+4*(l*tex.width+i),d=tex.offset+4*(l*tex.width+k);
 for(let q=0;q<4;q++)out[q]=(tex.data[a+q]*(1-fx)+tex.data[b+q]*fx)*(1-fy)+(tex.data[c+q]*(1-fx)+tex.data[d+q]*fx)*fy;
};
export function posedSource(records){
 let minY=Infinity,maxY=-Infinity;
 const v=new T.Vector3(),normal=new T.Vector4(),n3=new T.Vector3(),m3=new T.Matrix3(),src=[];
 for(const r of records){const m=r.mesh,g=m.geometry,p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,c=g.attributes.color,xyz=new Float64Array(p.count*3),norm=new Float64Array(p.count*3),coords=new Float64Array(p.count*2),colors=new Float64Array(p.count*3);m3.getNormalMatrix(m.matrixWorld);
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);m.applyBoneTransform(i,v);v.applyMatrix4(m.matrixWorld);xyz.set(v.toArray(),i*3);minY=Math.min(minY,v.y);maxY=Math.max(maxY,v.y);
   normal.set(n.getX(i),n.getY(i),n.getZ(i),0);m.applyBoneTransform(i,normal);n3.set(normal.x,normal.y,normal.z).applyMatrix3(m3).normalize();norm.set(n3.toArray(),i*3);coords.set([uv.getX(i),uv.getY(i)],i*2);
   for(let j=0;j<3;j++)colors[i*3+j]=c?c.getComponent(i,j):1;
  }
  src.push({...r,xyz,norm,coords,colors});
 }
 return {src,minY,maxY,height:maxY-minY};
}
function project(poses,yaw,pitch,size,S,W,H){
 const th=yaw*Math.PI/180,ph=pitch*Math.PI/180,ctr=[0,(poses.minY+poses.maxY)*.5,0],focal=1080/(2*Math.tan(51*Math.PI/360)),d=focal*poses.height/size,n=[Math.sin(th)*Math.cos(ph),Math.sin(ph),Math.cos(th)*Math.cos(ph)],right=[Math.cos(th),0,-Math.sin(th)],up=[-n[0]*Math.tan(ph),Math.cos(ph),-n[2]*Math.tan(ph)];
 return poses.src.map(r=>{const out=new Float64Array(r.xyz.length),N=r.xyz.length/3;for(let i=0;i<N;i++){const x=r.xyz[3*i]-ctr[0],y=r.xyz[3*i+1]-ctr[1],z=r.xyz[3*i+2]-ctr[2],depth=d-(x*n[0]+y*n[1]+z*n[2]);out[3*i]=W*.5+S*focal*(x*right[0]+z*right[2])/depth;out[3*i+1]=H*.5-S*focal*(x*up[0]+y*up[1]+z*up[2])/depth;out[3*i+2]=depth;}return out;});
}
function buffers(W,H){const n=W*H,d=new Float32Array(n);d.fill(Infinity);return {depth:d,material:new Uint8Array(n),u:new Float32Array(n),v:new Float32Array(n),rgb:new Uint8Array(n*3)};}
export function rasterPair(poses,yaw,pitch,size,{S=3,logical=88}={}){
 const W=logical*S,H=W,pr=project(poses,yaw,pitch,size,S,W,H),src=poses.src;const outA=buffers(W,H),outB=buffers(W,H),rgba=new Float64Array(4); 
 function draw(output,lod){
  for(let mi=0;mi<src.length;mi++){const r=src[mi],p=pr[mi],uv=r.coords,c=r.colors,norm=r.norm,tex=r.tex,indices=lod?r.lod:r.base,alpha=r.alpha;
   for(let k=0;k<indices.length;k+=3){const ia=indices[k],ib=indices[k+1],ic=indices[k+2],x0=p[ia*3],y0=p[ia*3+1],z0=p[ia*3+2],x1=p[ib*3],y1=p[ib*3+1],z1=p[ib*3+2],x2=p[ic*3],y2=p[ic*3+1],z2=p[ic*3+2],den=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2);
    if(Math.abs(den)<1e-9)continue;
    const minX=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5)),maxX=Math.min(W-1,Math.floor(Math.max(x0,x1,x2)-.5)),minY=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)),maxY=Math.min(H-1,Math.floor(Math.max(y0,y1,y2)-.5));if(minX>maxX||minY>maxY)continue;
    for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){const q=x+.5,r0=y+.5,a=((y1-y2)*(q-x2)+(x2-x1)*(r0-y2))/den,b=((y2-y0)*(q-x2)+(x0-x2)*(r0-y2))/den,d=1-a-b;if(a<-1e-8||b<-1e-8||d<-1e-8)continue;
     const inv=a/z0+b/z1+d/z2,z=1/inv,i=y*W+x;if(z>=output.depth[i])continue;
     const wa=a/z0*z,wb=b/z1*z,wc=d/z2*z,u=uv[ia*2]*wa+uv[ib*2]*wb+uv[ic*2]*wc,v=uv[ia*2+1]*wa+uv[ib*2+1]*wb+uv[ic*2+1]*wc;
     sample(tex,u,v,rgba);if(alpha>0&&rgba[3]*tex.factor[3]<alpha*255)continue;
     output.depth[i]=z;output.material[i]=mi+1;output.u[i]=u;output.v[i]=v;
     // Identical authored low-frequency shading; source texture and native
     // posed vertex-color/normal interpolation compared, not renderer PBR.
     const nx=norm[ia*3]*wa+norm[ib*3]*wb+norm[ic*3]*wc,ny=norm[ia*3+1]*wa+norm[ib*3+1]*wb+norm[ic*3+1]*wc,nz=norm[ia*3+2]*wa+norm[ib*3+2]*wb+norm[ic*3+2]*wc;
     const shade=.78+.22*Math.max(0,(nx*.4+ny*.85+nz*.34)/Math.max(1e-6,Math.hypot(nx,ny,nz)));
     for(let q=0;q<3;q++){const vc=c[ia*3+q]*wa+c[ib*3+q]*wb+c[ic*3+q]*wc;output.rgb[i*3+q]=Math.round(clamp(rgba[q]*Math.pow(Math.max(0,vc*tex.factor[q]),1/2.2)*shade,0,255));}
    }
   }
  }
 }
 draw(outA,false);draw(outB,true);
 return compare(outA,outB,W,H,S);
}
function percentile(v,f){if(!v.length)return 0;v.sort((a,b)=>a-b);return v[Math.min(v.length-1,Math.floor(f*v.length))];}
function compare(a,b,W,H,S){
 let areaA=0,areaB=0,common=0,different=0,materialMismatch=0,maxSil=0,sum=0,cols=[],uv=[],depth=[],depthStrong=0,sourceStable=0;
 function dist(mask,x,y){const R=3*S;let best=(R+1)**2;for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){const d=dx*dx+dy*dy;if(d>=best)continue;const X=x+dx,Y=y+dy;if(X>=0&&X<W&&Y>=0&&Y<H&&mask[Y*W+X])best=d;}return Math.sqrt(best)/S;}
 for(let i=0;i<a.material.length;i++){const A=a.material[i],B=b.material[i];if(A)areaA++;if(B)areaB++;if(!!A!==!!B){different++;maxSil=Math.max(maxSil,dist(A?b.material:a.material,i%W,Math.floor(i/W)));}if(!A||!B)continue;common++;
  if(A!==B){materialMismatch++;continue;}
  let C=0;for(let q=0;q<3;q++)C+=Math.abs(a.rgb[i*3+q]-b.rgb[i*3+q]);C/=3;sum+=C;cols.push(C);
  const d=Math.abs(a.depth[i]-b.depth[i]);depth.push(d);
  const x=i%W,y=Math.floor(i/W);
  function uvDist(A,B,j,k){const u=Math.abs(A.u[j]-B.u[k]),v=Math.abs(A.v[j]-B.v[k]);return Math.hypot(Math.min(u,Math.abs(1-u)),Math.min(v,Math.abs(1-v)));}
  // UV IDs can be entirely different on self-occluding surfaces/texture seam
  // wedges. Test stable interior where both depths and local material/UV are
  // continuous; preserve explicit color/depth/silhouette checks on *all*
  // common pixels so this filter cannot hide a visible boundary change.
  const neighbors=[i-1,i+1,i-W,i+W],stable=x>0&&x<W-1&&y>0&&y<H-1&&neighbors.every(j=>a.material[j]===A&&Math.abs(a.depth[j]-a.depth[i])<.025&&uvDist(a,a,i,j)<.11);
  if(stable){sourceStable++;if(d<.018&&neighbors.every(j=>b.material[j]===B&&Math.abs(b.depth[j]-b.depth[i])<.025&&uvDist(b,b,i,j)<.11))uv.push(uvDist(a,b,i,i));}
if(d>.05)depthStrong++;
 }
 return {areaA:areaA/(S*S),areaB:areaB/(S*S),silhouetteDifference:different/Math.max(1,areaA+areaB-common),maxSilhouettePx:maxSil,materialMismatch:materialMismatch/Math.max(1,common),RGBMean:sum/Math.max(1,cols.length),RGBp95:percentile(cols,.95),UVp95:percentile(uv,.95),UVp99:percentile(uv,.99),stableUVFraction:uv.length/Math.max(1,sourceStable),stableUVSamples:uv.length,sourceStableUVSamples:sourceStable,depthP95M:percentile(depth,.95),depthP99M:percentile(depth,.99),depthStrong:depthStrong/Math.max(1,depth.length)};
}
