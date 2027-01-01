// CPU native geometry projected silhouette/depth/UV/normal comparison, not
// actual WebGL pixels. Source is immutable glTF decoded typed attributes.
// Train vs withheld camera stations independent; never select from reserve.
import * as T from 'three';import fs from 'node:fs/promises';import crypto from 'node:crypto';
import {bundFrame as b,toWorld} from '../bund-frame.js';
const [dir,out]=process.argv.slice(2);const S=JSON.parse(await fs.readFile(dir+'/lod-sweep.json','utf8')),W=1280,H=720,FOV=51,MIN_DISTANCE=650,N=W*H;
const read=async(name,C)=>{const a=await fs.readFile(dir+'/'+name);return new C(a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength));};
const quant=(array,p)=>{if(!array.length)return null;array.sort((a,b)=>a-b);return array[Math.floor((array.length-1)*p)];};
const V=s=>new T.Vector3(...s),stations=b.stations,cameraDefinitions=[{id:'reveal',en:stations.reveal,y:1.65,role:'train'},{id:'ferry_midpoint',en:stations.ferry_midpoint,y:1.65,role:'train'},{id:'south_walk',en:stations.south_walk,y:1.65,role:'withheld'},{id:'jinling_terminal',en:stations.jinling_terminal,y:1.65,role:'withheld'},{id:'reveal-translated-12m',en:[stations.reveal[0],stations.reveal[1]+12],y:1.65,role:'withheld'},{id:'dongchang_terminal',en:stations.dongchang_terminal,y:1.65,role:'withheld'}];
for(const t of [.25,.75])cameraDefinitions.push({id:'ferry-'+t,en:stations.jinling_terminal.map((x,i)=>x+(stations.dongchang_terminal[i]-x)*t),y:1.65,role:'withheld'});
cameraDefinitions.push({id:'reveal-water-reflection',en:stations.reveal,y:-8.91,role:'withheld'});
const gates={minReduction:.15,minIoU:.998,maxChangedInteriorPixels:0,depthP95M:.18,depthP99M:.40,uvP95:.00035,normalOneMinusDotP95:.001,minimumCameraDistanceM:MIN_DISTANCE};
function project(pos,cam){const n=pos.length/3,px=new Float64Array(n*3),E=cam.matrixWorldInverse.elements,f=H/(2*Math.tan(FOV*Math.PI/360));for(let i=0;i<n;i++){const x=pos[3*i],y=pos[3*i+1],z=pos[3*i+2];const cx=E[0]*x+E[4]*y+E[8]*z+E[12],cy=E[1]*x+E[5]*y+E[9]*z+E[13],cz=-(E[2]*x+E[6]*y+E[10]*z+E[14]);px[3*i]=W/2+cx*f/cz;px[3*i+1]=H/2-cy*f/cz;px[3*i+2]=cz;}return px;}
function raster(idx,px,atts){
 const depth=new Float32Array(N);depth.fill(Infinity);const uv=new Float32Array(N*2),norm=new Float32Array(N*3);
 for(let i=0;i<idx.length;i+=3){const ia=idx[i],ib=idx[i+1],ic=idx[i+2],a=ia*3,b=ib*3,c=ic*3,x0=px[a],y0=px[a+1],z0=px[a+2],x1=px[b],y1=px[b+1],z1=px[b+2],x2=px[c],y2=px[c+1],z2=px[c+2];if(Math.min(z0,z1,z2)<=.08)throw Error('Near clipping unsupported: all eligible towers must be distant');
  const den=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2);if(Math.abs(den)<1e-10)continue;const minX=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5)),maxX=Math.min(W-1,Math.floor(Math.max(x0,x1,x2)-.5)),minY=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)),maxY=Math.min(H-1,Math.floor(Math.max(y0,y1,y2)-.5));
  const aa=ia*7,bb=ib*7,cc=ic*7;
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){const q=(y1-y2)*(x+.5-x2)+(x2-x1)*(y+.5-y2),r=(y2-y0)*(x+.5-x2)+(x0-x2)*(y+.5-y2),u=q/den,v=r/den,w=1-u-v;if(Math.min(u,v,w)<-1e-8)continue;const iu=u/z0,iv=v/z1,iw=w/z2,d=1/(iu+iv+iw),k=y*W+x;if(d>=depth[k])continue;depth[k]=d;
   const pu=iu*d,pv=iv*d,pw=iw*d;uv[k*2]=pu*atts[aa+3]+pv*atts[bb+3]+pw*atts[cc+3];uv[k*2+1]=pu*atts[aa+4]+pv*atts[bb+4]+pw*atts[cc+4];
   const nx=pu*atts[aa]+pv*atts[bb]+pw*atts[cc],ny=pu*atts[aa+1]+pv*atts[bb+1]+pw*atts[cc+1],nz=pu*atts[aa+2]+pv*atts[bb+2]+pw*atts[cc+2],nn=Math.hypot(nx,ny,nz)||1;norm[k*3]=nx/nn;norm[k*3+1]=ny/nn;norm[k*3+2]=nz/nn;}
 }return {depth,uv,norm};
}
function atEdge(mask,x,y){for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H||!Number.isFinite(mask[Y*W+X]))return true;}return false;}
function adjacent(mask,x,y){for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=x+i,Y=y+j;if(X>=0&&X<W&&Y>=0&&Y<H&&Number.isFinite(mask[Y*W+X]))return true;}return false;}
function compare(a,c){let base=0,cand=0,both=0,interiorChanged=0,depth=[],uv=[],norm=[];for(let i=0;i<N;i++){const A=Number.isFinite(a.depth[i]),C=Number.isFinite(c.depth[i]);base+=A;cand+=C;const x=i%W,y=(i-x)/W;if(A!==C){if(A?!atEdge(a.depth,x,y):!adjacent(a.depth,x,y))interiorChanged++;}if(A&&C){both++;if(atEdge(a.depth,x,y)||atEdge(c.depth,x,y))continue;depth.push(Math.abs(a.depth[i]-c.depth[i]));uv.push(Math.hypot(a.uv[2*i]-c.uv[2*i],a.uv[2*i+1]-c.uv[2*i+1]));norm.push(Math.max(0,1-(a.norm[3*i]*c.norm[3*i]+a.norm[3*i+1]*c.norm[3*i+1]+a.norm[3*i+2]*c.norm[3*i+2])));}}
 const r={nativePixels:base,candidatePixels:cand,overlapPixels:both,unionPixels:base+cand-both,changedPixels:base+cand-2*both,iou:both/(base+cand-both),interiorChanged,metricSamples:depth.length,depthP95M:quant(depth,.95),depthP99M:quant(depth,.99),uvP95:quant(uv,.95),normalOneMinusDotP95:quant(norm,.95)};
 r.pass=r.iou>=gates.minIoU&&r.interiorChanged<=gates.maxChangedInteriorPixels&&r.metricSamples>100&&r.depthP95M<=gates.depthP95M&&r.depthP99M<=gates.depthP99M&&r.uvP95<=gates.uvP95&&r.normalOneMinusDotP95<=gates.normalOneMinusDotP95;return r;
}
async function proof(a,c,path){const rgb=Buffer.alloc(N*3);for(let i=0;i<N;i++){const A=Number.isFinite(a.depth[i]),C=Number.isFinite(c.depth[i]);if(A&&C){rgb[3*i]=100;rgb[3*i+1]=130;rgb[3*i+2]=150;}else if(A){rgb[3*i]=255;rgb[3*i+1]=60;rgb[3*i+2]=60;}else if(C){rgb[3*i]=60;rgb[3*i+1]=255;rgb[3*i+2]=100;}}await fs.writeFile(path,Buffer.concat([Buffer.from('P6\n'+W+' '+H+'\n255\n'),rgb]));}
await fs.mkdir(out,{recursive:true});const report={sourceSHA256:S.sourceSHA256,scope:'actual native CPU geometric raster masks/depth/UV/normal, not WebGL/shaded screenshots; no runtime promotion',resolution:[W,H],fov:FOV,gates,cameraDefinitions,meshes:[]};
for(const m of S.meshes){const starts=m.variants.filter(v=>v.reduction>=gates.minReduction);if(!starts.length){report.meshes.push({slug:m.slug,status:'no substantial reduction',sourceTriangles:m.sourceTriangles,variants:m.variants});continue;}
 const pos=await read(m.slug+'-world.float32',Float32Array),atts=await read(m.slug+'-attributes.float32',Float32Array),base=await read(m.slug+'-native.uint32',Uint32Array),box=new T.Box3(V(m.boundsWorld[0]),V(m.boundsWorld[1])),center=box.getCenter(new T.Vector3()),baseViews=[];let rr={slug:m.slug,sourceTriangles:m.sourceTriangles,status:'unselected',variants:[]};
 for(const d of cameraDefinitions){const cam=new T.PerspectiveCamera(FOV,W/H,.08,18000);cam.position.copy(V(toWorld(...d.en,d.y)));const dist=box.distanceToPoint(cam.position);if(dist<MIN_DISTANCE){baseViews.push({d,dist,near:true});continue;}cam.lookAt(center);cam.updateMatrixWorld(true);const px=project(pos,cam);baseViews.push({d,dist,px,r:raster(base,px,atts)});}
 for(const q of starts){const ix=await read(q.filename,Uint32Array);const variants=[];for(const v of baseViews.filter(v=>v.d.role==='train')){if(v.near){variants.push({view:v.d.id,dist:v.dist,fallbackExact:true,pass:true});continue;}variants.push({view:v.d.id,dist:v.dist,...compare(v.r,raster(ix,v.px,atts))});}
  rr.variants.push({...q,train:variants,trainPass:variants.every(v=>v.pass)&&variants.filter(v=>!v.fallbackExact).length>=1});
 }
 const selected=rr.variants.filter(v=>v.trainPass).sort((a,b)=>a.triangles-b.triangles)[0];
 if(selected){const ix=await read(selected.filename,Uint32Array);selected.withheld=[];for(const v of baseViews.filter(v=>v.d.role==='withheld')){if(v.near){selected.withheld.push({view:v.d.id,dist:v.dist,fallbackExact:true,pass:true});continue;}const c=raster(ix,v.px,atts),r=compare(v.r,c);selected.withheld.push({view:v.d.id,dist:v.dist,...r});if(v.d.id==='south_walk'||!r.pass)await proof(v.r,c,out+'/'+m.slug+'-'+v.d.id+'.ppm');}
  rr.status=selected.withheld.every(v=>v.pass)?'qualified CPU candidate; actual visual gate pending':'rejected on withheld views';
  rr.predeclaredTrainSelection=selected.filename;rr.optInIndexCandidate=rr.status.startsWith('qualified')?selected.filename:null;
 }else rr.status='rejected on train native projection';
 console.log(m.slug,rr.status,rr.variants.map(v=>[v.errorLimitM,v.triangles,v.trainPass,v.train.map(q=>[q.view,q.iou,q.interiorChanged,q.depthP95M,q.uvP95])]));
 report.meshes.push(rr);
}
await fs.writeFile(out+'/projection-report.json',JSON.stringify(report,null,2)+'\n');
