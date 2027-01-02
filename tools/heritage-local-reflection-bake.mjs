/** Bake bounded low-frequency reflected radiance proxy from exact native V46
 * façade triangles, never photograph pixels. CPU orthographic nearest-surface
 * rasterization with actual geometry positions and native source materials.
 * Preserve source scene; analytic mood radiance is authored, not calibrated.
 */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import * as T from 'three';
import {createHeritage,worldEN} from '../.slice-hn1/heritage-geometry-hn1.js';
import {createPeaceHotelV42} from '../peace-hotel-reflection-v42.js';
import {preparePalaceV37} from '../palace-surface-v39.js';
import {customs13} from '../.slice-c13/customs13.js';
import {createStreetProfile} from '../.slice-components-v6/heritage-street.js';
import {boundedProfile} from '../joined-terrain.js';
import src from '../reference/nanjing-hotel-approach-hn1.json' with {type:'json'};
import roadV6 from '../.slice-components-v6/reference/bund-heritage-road-v3.json' with {type:'json'};
const out=process.argv[2];if(!out)throw Error('usage output folder');fs.mkdirSync(out,{recursive:true});
const controls=JSON.parse(fs.readFileSync('private-assets/heritage-v6/v4-sources/street-controls.json','utf8')),v6Rows=roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)),profile=boundedProfile(createStreetProfile(controls,true,true),v6Rows);
const scene=new T.Scene(),sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1),ctrl=preparePalaceV37({textures:{cream:sample(),clay:sample(),normal:sample(),roughness:sample()}}),controller=createPeaceHotelV42({scene,useLocalProbe:false,palaceControl:ctrl,upperHR3:true,palaceRetailV41:true,cornerPC1:true,cleanTextures:{color:sample(),normal:sample(),roughness:sample()}}),group=createHeritage(scene,{bankRelief:true,customsStudy:customs13,detail:true,block3:true,frontage10:true,groundElevation:s=>profile.grade(s),nanjingHotelStudy:controller.factory});scene.updateMatrixWorld(true);
const W=512,H=256,pad=4,atlasH=(H+pad*2)*3,up=new T.Vector3(0,1,0),mats=[],matMap=new Map(),modeColors={};let hash=crypto.createHash('sha256');for(const o of group.children){if(!o.isMesh)continue;const p=o.geometry.attributes.position.array;hash.update(Buffer.from(p.buffer,p.byteOffset,p.byteLength));for(const m of [].concat(o.material)){if(!matMap.has(m)){matMap.set(m,mats.length);mats.push(m)}}}
for(const mode of ['day','dusk','night']){group.userData.setNanjingHotelMode(mode);modeColors[mode]=mats.map(m=>({color:m.color?.toArray()??[.3,.3,.3],emissive:m.emissive?.toArray()??[0,0,0],emissiveIntensity:m.emissiveIntensity??0,metalness:m.metalness??0,tag:m.userData.heritageMaterial??m.type}));}
function frame(kind){const e=src[kind],A=worldEN(...e.fromEN),B=worldEN(...e.toEN),U=B.clone().sub(A).normalize(),N=U.clone().cross(up),L=A.distanceTo(B),grade=group.userData.nanjingHotelAudit.targetFaces.find(t=>t.kind===kind).grade;return {kind,A,U,N,L,grade,yMin:grade-.20,yMax:grade+e.heightM+.50};}
function bake(f){const size=W*H,z=new Float32Array(size).fill(-Infinity),shade=new Float32Array(size),targetMat=new Int32Array(size).fill(-1),coverage=new Uint8Array(size);let projectedTriangles=0,rasterSamples=0;const local=(x,y,q)=>[(x-f.A.x)*f.U.x+(q-f.A.z)*f.U.z,y,(x-f.A.x)*f.N.x+(q-f.A.z)*f.N.z];const sx=x=>x/f.L*W,sy=y=>(y-f.yMin)/(f.yMax-f.yMin)*H;const cross=(ax,ay,bx,by,cx,cy)=>(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
for(const o of group.children){if(!o.isMesh)continue;const a=o.geometry.attributes.position.array,n=o.geometry.attributes.normal?.array,m=o.material;if(Array.isArray(m)||!m||m.transparent||m.opacity<.95||m.userData.heritageMaterial==='shadow')continue;const mat=matMap.get(m);
 // createHeritage merged native world geometry is non-indexed (assert).
 if(o.geometry.index)throw Error('Unexpected indexed source; baker requires exact native non-indexed source');
 for(let i=0;i<a.length;i+=9){const av=local(a[i],a[i+1],a[i+2]),bv=local(a[i+3],a[i+4],a[i+5]),cv=local(a[i+6],a[i+7],a[i+8]);const qz=[av[2],bv[2],cv[2]];if(Math.max(...qz)<-1.6||Math.min(...qz)>3.0||Math.max(av[0],bv[0],cv[0])<0||Math.min(av[0],bv[0],cv[0])>f.L||Math.max(av[1],bv[1],cv[1])<f.yMin||Math.min(av[1],bv[1],cv[1])>f.yMax)continue;
 const ax=sx(av[0]),ay=sy(av[1]),bx=sx(bv[0]),by=sy(bv[1]),cx=sx(cv[0]),cy=sy(cv[1]),det=cross(ax,ay,bx,by,cx,cy);if(Math.abs(det)<1e-8)continue;if(m.side===T.FrontSide&&det<0)continue;if(m.side===T.BackSide&&det>0)continue;projectedTriangles++;
 const nx=n?(n[i]+n[i+3]+n[i+6])/3:0,ny=n?(n[i+1]+n[i+4]+n[i+7])/3:0,nz=n?(n[i+2]+n[i+5]+n[i+8])/3:0,front=Math.abs(nx*f.N.x+nz*f.N.z),vertical=Math.max(0,ny),light=.64+.29*front+.07*vertical;
 for(let y=Math.max(0,Math.floor(Math.min(ay,by,cy)));y<=Math.min(H-1,Math.floor(Math.max(ay,by,cy)));y++)for(let x=Math.max(0,Math.floor(Math.min(ax,bx,cx)));x<=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)));x++){let q=cross(bx,by,cx,cy,x+.5,y+.5)/det,w=cross(cx,cy,ax,ay,x+.5,y+.5)/det,e=1-q-w;if(Math.min(q,w,e)<-1e-7)continue;const d=av[2]*q+bv[2]*w+cv[2]*e;if(d< -1.6||d>3.0)continue;const i=y*W+x;rasterSamples++;if(d<=z[i])continue;z[i]=d;shade[i]=light;targetMat[i]=mat;coverage[i]=1;}}
}
const data=new Uint8Array(W*atlasH*4);const modes=['day','dusk','night'];let covered=0,low=0,lowerCovered=0;for(let i=0;i<size;i++){const y=f.yMin+(Math.floor(i/W)+.5)/H*(f.yMax-f.yMin);if(y>=f.grade&&y<=f.grade+8)low++;if(!coverage[i])continue;covered++;if(y>=f.grade&&y<=f.grade+8)lowerCovered++;const mat=targetMat[i];for(let j=0;j<3;j++){const c=modeColors[modes[j]][mat],h=y-f.grade;
 // Mode-dependent broad stone wash from the actual source lighting grammar,
 // deliberately capped approximate local radiance. Dusk N13/14 source:
 // muted gray neutral low storefronts; warm amber upper stone. No source pixels.
 const base=j===0?.73:j===1?.22:.12, warm=h>5.1&&j>0?(f.kind==='peace'?Math.max(0,.15+.04*Math.cos(h*.77)):Math.max(0,.09+.13*Math.exp(-Math.abs(((h-5.3)%4.58+4.58)%4.58-0)*1.6))):0;
 const r=(Math.floor(i/W)+pad+j*(H+2*pad))*W+i%W;const out=4*r;
 for(let k=0;k<3;k++){const tone=[1,.72,.44][k];const radiance=c.color[k]*shade[i]*(base+warm*tone)+(j===0?0:Math.min(.62,c.emissive[k]*c.emissiveIntensity*.25));data[out+k]=Math.round(255*Math.min(1,Math.max(0,radiance)));}data[out+3]=1+Math.round(254*Math.min(1,Math.max(0,(z[i]+1.6)/4.6)));
 }}
 // Duplicate four borders inside each mode row, to avoid bilinear bleed.
 for(let j=0;j<3;j++)for(let k=0;k<pad;k++){const start=j*(H+2*pad),bytes=W*4;data.copyWithin((start+k)*bytes,(start+pad)*bytes,(start+pad+1)*bytes);data.copyWithin((start+pad+H+k)*bytes,(start+pad+H-1)*bytes,(start+pad+H)*bytes);}
 const file=path.join(out,f.kind+'.rgba');fs.writeFileSync(file,data);fs.writeFileSync(path.join(out,f.kind+'-depth.f32'),Buffer.from(z.buffer));return {kind:f.kind,origin:f.A.toArray(),u:f.U.toArray(),n:f.N.toArray(),length:f.L,grade:f.grade,yMin:f.yMin,yMax:f.yMax,width:W,height:H,atlasHeight:atlasH,padding:pad,depthAlpha:{minM:-1.6,maxM:3,invalidByte:0,levels:255},projectedTriangles,rasterSamples,coveredPixels:covered,coverageFraction:covered/size,lowerCovered,lowerPixels:low,lowerCoverage:lowerCovered/low,rawRGBAHash:crypto.createHash('sha256').update(data).digest('hex')};}
const rows=[bake(frame('peace')),bake(frame('palace'))];const report={schema:1,rootV46:'b6bed0521bf5c1bd2d662c67da7180b3652d135d',nativeGeometrySHA256:hash.digest('hex'),modeOrder:['day','dusk','night'],rows,limits:'Exact existing native source geometry projected perpendicular into low-frequency reflective proxy. No copied source imagery; native base/emissive material factors only, not full source textured/albedo survey. Frontbound raster excludes glass and shadow proxies, no claim of raytraced true dynamic reflection. Cannot select before actual translated material/visual comparisons; distant HDR stays fallback.'};fs.writeFileSync(path.join(out,'bake-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
